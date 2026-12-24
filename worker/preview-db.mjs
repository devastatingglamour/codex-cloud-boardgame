// Test/development only: use actual SQLite queries behind the minimal D1 API.
// Production uses Sites-managed env.DB instead; no files are written in preview.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function openPreviewDb(file=':memory:') {
 const db=new DatabaseSync(file);
 for(const n of ['0000_skull_rooms.sql','0001_seven_rooms.sql','0002_expansion_rooms.sql'])db.exec(readFileSync(new URL('../drizzle/'+n,import.meta.url),'utf8'));
 const binding={prepare(sql){const statement=db.prepare(sql);return {bind(...args){return {first:async()=>statement.get(...args)??null,run:async()=>({meta:{changes:Number(statement.run(...args).changes)}})}}}}};
 return {binding,db,close:()=>db.close()};
}
