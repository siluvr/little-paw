// Run once from this folder:  node download-images.mjs   (Node 18 or newer)
import { readFile, writeFile, mkdir } from 'node:fs/promises';

let html = await readFile('index.html', 'utf8');
const links = new Set(html.match(/https:\/\/images\.pexels\.com\/photos\/[^"' )]+/g));

if (links.size === 0) {
  console.log('No Pexels links found. Nothing to do.');
  process.exit();
}

await mkdir('images', { recursive: true });

for (const link of links) {
  const url = new URL(link.replaceAll('&amp;', '&'));
  const id = url.pathname.split('/')[2];
  const file = `images/${id}-${url.searchParams.get('w')}x${url.searchParams.get('h')}.jpg`;

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);

  await writeFile(file, Buffer.from(await response.arrayBuffer()));
  html = html.replaceAll(link, file);
  console.log('Saved', file);
}

// The early connection to Pexels is no longer needed
html = html.replace(/<link rel="preconnect" href="https:\/\/images\.pexels\.com">\n?/, '');

// Only reached if every download worked
await writeFile('index.html', html);
console.log(`Done: ${links.size} images saved and index.html updated.`);
