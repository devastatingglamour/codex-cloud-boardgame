// This file is only loaded by Node, never the Worker bundle.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {roomSql,unpack,createArgs,casArgs} from './store.mjs';
export function openStore(file,slug) {
  const db=new DatabaseSync(file);
  try{
    db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
    db.exec(readFileSync(new URL('../../drizzle/0002_expansion_rooms.sql',import.meta.url),'utf8'));
    const q=Object.fromEntries(Object.entries(roomSql).map(([k,sql])=>[k,db.prepare(sql)]));
    return {
      get:code=>unpack(q.get.get(slug,code)),
      create:room=>q.create.run(...createArgs(slug,room)).changes===1,
      cas:(room,rev)=>q.cas.run(...casArgs(slug,room,rev)).changes===1,
      close:()=>db.close()
    };
  }catch(e){db.close();throw e;}
}
