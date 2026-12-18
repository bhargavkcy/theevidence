// Serves the device wall at http://localhost:3100. It must be a localhost page (not file://)
// so the phones count as the same site as the app and stay signed in.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const PORT = 3100;
const page = new URL('./index.html', import.meta.url);

createServer(async (_req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(await readFile(page));
}).listen(PORT, '127.0.0.1', () => {
  console.warn(`Device wall: http://localhost:${PORT}  (start the web app on :3000 too)`);
});
