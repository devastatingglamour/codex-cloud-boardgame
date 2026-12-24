import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {statements,unpack,forCreate,forUpdate} from './store.mjs';
export function openRooms(file) {
  if(file!==':memory:') mkdirSync(dirname(resolve(file)),{recursive:true});
  const db=new DatabaseSync(file);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
  db.exec(readFileSync(new URL('../drizzle/0000_rooms.sql',import.meta.url),'utf8'));
  const s=Object.fromEntries(Object.entries(statements).map(([key,sql])=>[key,db.prepare(sql)]));
  return {
    get: async code=>unpack(s.get.get(code)),
    create: async(code,room)=>s.create.run(...forCreate(code,room)).changes===1,
    cas: async(code,version,room)=>s.cas.run(...forUpdate(code,version,room)).changes===1,
    close: ()=>db.close()
  };
}
