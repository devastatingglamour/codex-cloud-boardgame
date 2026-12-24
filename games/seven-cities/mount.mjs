import { openRooms } from './ops/node-store.mjs';
import { guardApi } from './ops/web.mjs';
import { handleApi } from './server/api.mjs';

export function openGame(file) {
  const store = openRooms(file);
  return {handle: req => guardApi(req, handleApi, store), close: () => store.close()};
}
