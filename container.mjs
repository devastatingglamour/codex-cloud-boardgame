// Some managed platforms attach a root-owned volume. The game never needs a root process.
// On standard Compose the image already starts as user node, so no ownership changes run.
import {chownSync,lstatSync} from 'node:fs';
if (process.getuid?.() === 0) {
  const dir='/srv/game/data';
  if (!lstatSync(dir).isDirectory()) throw new Error('Expected data to be a real directory');
  chownSync(dir,1000,1000); // official node image: node = UID/GID 1000
  process.setgroups([]);
  process.setgid(1000);
  process.setuid(1000);
}
await import('./server.mjs');
