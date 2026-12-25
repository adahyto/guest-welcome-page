/** Robots may come in and read "noindex" (src/hooks.server.ts): kept out here, an address could still be listed */
export const GET = () =>
	new Response('User-agent: *\nAllow: /\n', {
		headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=300' }
	});
