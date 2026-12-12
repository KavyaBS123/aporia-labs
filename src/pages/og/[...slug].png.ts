// Generated covers: a dithered landscape seeded by the post id, so every post
// without a `cover` still gets its own image. /og/default.png is the site-wide one.
import type { APIRoute } from 'astro';
import { landscape, seedFrom } from '../../lib/landscape';
import { quantize } from '../../lib/quantize';
import { encodePng } from '../../lib/png';
import { getPosts } from '../../lib/posts';

const W = 240; // cells; x5 = 1200 x 630, the standard OpenGraph size
const H = 126;

export async function getStaticPaths() {
  const posts = await getPosts();
  return ['default', ...posts.map((post) => post.id)].map((slug) => ({ params: { slug } }));
}

export const GET: APIRoute = ({ params }) => {
  const pixels = quantize(landscape(W, H, { seed: seedFrom(params.slug!) }), W, H, 8);
  return new Response(new Uint8Array(encodePng(pixels, W, H, 5)), {
    headers: { 'Content-Type': 'image/png' },
  });
};
