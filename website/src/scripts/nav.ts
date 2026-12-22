/** Keeps the current page in view in the sidebar, and the current section in "On this page". */
const reveal = (scroller: Element | null, item: Element | null) => {
	if (!scroller || !item) return;
	const box = scroller.getBoundingClientRect();
	const at = item.getBoundingClientRect();
	if (at.top >= box.top + 48 && at.bottom <= Math.min(box.bottom, innerHeight) - 48) return;
	scroller.scrollTop += at.top - box.top - (Math.min(box.height, innerHeight) - at.height) / 2;
};

const sidebar = document.querySelector('.sidebar-pane');
reveal(sidebar, sidebar?.querySelector('[aria-current="page"]') ?? null);

const toc = document.querySelector('.right-sidebar starlight-toc');
if (toc) {
	const follow = () => reveal(toc.closest('.right-sidebar'), toc.querySelector('[aria-current="true"]'));
	new MutationObserver(follow).observe(toc, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
}
