"""Unit tests for the mobile harnesses. They need Node, but no device or packages:

	python3 -m unittest discover scripts/mobile
"""
from __future__ import annotations

import asyncio
import json
import subprocess
import sys
import unittest
from types import SimpleNamespace
from unittest import mock

for name in (
	"websockets",
	"pymobiledevice3",
	"pymobiledevice3.lockdown",
	"pymobiledevice3.services",
	"pymobiledevice3.services.house_arrest",
	"pymobiledevice3.services.webinspector",
):
	sys.modules[name] = mock.MagicMock()

import metaedit_android as android  # noqa: E402
import metaedit_ios as ios  # noqa: E402


def run_js(expression: str, setup: str = "") -> str:
	"""Evaluate an expression in Node, as the WebView would, and return the awaited string."""
	script = f"{setup}\n(async()=>process.stdout.write(await ({expression})))()"
	return subprocess.run(["node", "-"], input=script, check=True, capture_output=True, text=True).stdout


class FakeInspector:
	is_connected = True
	on_connection_lost = None

	def __init__(self) -> None:
		self.connected_application: dict = {}
		self.application_pages: dict = {}
		self.listings: asyncio.Queue = asyncio.Queue()

	def subscribe_listings(self) -> asyncio.Queue:
		return self.listings

	def unsubscribe_listings(self, _queue: asyncio.Queue) -> None:
		pass

	async def get_open_application_pages(self, timeout: float) -> list:
		return []

	def disconnect(self) -> None:
		self.is_connected = False
		self.on_connection_lost()


class FakeSession:
	target_id = "page-1"

	def __init__(self, *, hang: bool = False) -> None:
		self.protocol = SimpleNamespace(inspector=FakeInspector())
		self.hang = hang
		self.messages: list[dict] = []

	async def send_and_receive(self, message: dict) -> dict:
		self.messages.append(message)
		if message["method"] == "Runtime.evaluate":
			result = {"type": "object", "objectId": "promise-1"}
		else:
			assert message["params"]["promiseObjectId"] == "promise-1"
			if self.hang:
				await asyncio.Event().wait()
			result = {"type": "string", "value": run_js(self.messages[0]["params"]["expression"])}
		return {"params": {"message": json.dumps({"id": 1, "result": {"result": result}})}}


class IosTest(unittest.IsolatedAsyncioTestCase):
	async def test_sends_a_large_expression_whole(self) -> None:
		text = "Grüße 🎉 \"quoted\"\n" * 1000
		session = FakeSession()
		self.assertEqual(await ios.ev(session, f"Promise.resolve({json.dumps(text)})"), text)
		self.assertEqual([m["method"] for m in session.messages], ["Runtime.evaluate", "Runtime.awaitPromise"])

	async def test_returns_none_for_undefined_and_raises_js_errors(self) -> None:
		self.assertIsNone(await ios.ev(FakeSession(), "undefined"))
		for expression, message in (("Promise.reject(new Error('nope'))", "nope"), ("1 +", "Unexpected token")):
			with self.assertRaisesRegex(RuntimeError, message):
				await ios.ev(FakeSession(), expression)

	async def test_a_pending_evaluation_ends_on_disconnect_or_cancellation(self) -> None:
		session = FakeSession(hang=True)
		pending = asyncio.ensure_future(ios.ev(session, "1"))
		await asyncio.sleep(0.01)
		self.assertFalse(pending.done())
		session.protocol.inspector.disconnect()
		with self.assertRaises(ConnectionError):
			await pending

		with self.assertRaises(asyncio.TimeoutError):
			await asyncio.wait_for(ios.ev(FakeSession(hang=True), "1"), 0.01)

	async def test_waits_for_the_obsidian_page_to_be_listed(self) -> None:
		inspector = FakeInspector()
		inspector.connected_application = {
			"a": SimpleNamespace(bundle="com.apple.mobilesafari", name="Safari"),
			"b": SimpleNamespace(bundle=ios.OBSIDIAN_BUNDLE, name="Obsidian"),
		}
		page = lambda application, page: SimpleNamespace(application=application, page=page)
		with mock.patch.object(ios, "ApplicationPage", page), mock.patch.object(sys, "stderr"):
			pending = asyncio.ensure_future(ios.find_obsidian_page(inspector))
			inspector.application_pages["a"] = {"1": "safari-page"}
			inspector.listings.put_nowait("a")
			await asyncio.sleep(0.01)
			self.assertFalse(pending.done())
			inspector.application_pages["b"] = {"1": "obsidian-page"}
			inspector.listings.put_nowait("b")
			self.assertEqual((await pending).page, "obsidian-page")


class AndroidTest(unittest.IsolatedAsyncioTestCase):
	async def test_keeps_the_whole_body_text(self) -> None:
		body = "x" * 5000
		with mock.patch.object(android, "cdp_eval", mock.AsyncMock()) as cdp_eval:
			await android.runtime_state()
		state = json.loads(run_js(
			f"JSON.stringify({cdp_eval.await_args.args[0]})",
			f"var window = {{}}, app = {{}}, document = {{title: '', body: {{innerText: {json.dumps(body)}}}}};",
		))
		self.assertEqual(state["body"], body)

	async def test_only_an_explicit_timeout_limits_an_evaluation(self) -> None:
		async def recv() -> str:
			await asyncio.sleep(0.05)
			return json.dumps({"id": 1, "result": {"result": {"value": "done"}}})

		connection = mock.MagicMock()
		connection.__aenter__.return_value = SimpleNamespace(send=mock.AsyncMock(), recv=recv)
		targets = mock.AsyncMock(return_value=("ws://page", ""))
		with (
			mock.patch.object(android.websockets, "connect", return_value=connection) as connect,
			mock.patch.object(android, "discover_page_ws", targets),
		):
			self.assertEqual(await android.cdp_eval("1"), "done")
			self.assertIsNone(connect.call_args.kwargs["open_timeout"])
			with self.assertRaises(TimeoutError):
				await android.cdp_eval("1", timeout=0.01)

	async def test_discovers_the_page_and_can_be_cancelled_while_the_listing_stalls(self) -> None:
		body = json.dumps([{"type": "page", "webSocketDebuggerUrl": "ws://page", "url": "app://é"}]).encode()
		stalled = True

		async def serve(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
			await reader.readuntil(b"\r\n\r\n")
			writer.write(b"HTTP/1.1 200 OK\r\nContent-Length:%d\r\n\r\n" % len(body) + body[:5])
			if stalled:
				await reader.read()
			else:
				writer.write(body[5:])
			writer.close()

		async with await asyncio.start_server(serve, "127.0.0.1", 0) as server:
			port = server.sockets[0].getsockname()[1]
			with self.assertRaises(TimeoutError):
				await asyncio.wait_for(android.discover_page_ws(port), 0.05)
			stalled = False
			self.assertEqual(await android.discover_page_ws(port), ("ws://page", "app://é"))


if __name__ == "__main__":
	unittest.main()
