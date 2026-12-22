import type { APIRoute } from 'astro';
import home from '../landing/home.md?raw';

/** The landing page as Markdown. Every docs page gets its own `.md` twin from the theme. */
export const GET: APIRoute = () => new Response(home, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
