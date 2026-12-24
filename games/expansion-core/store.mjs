// Runtime-independent persistence primitives. SQL is fixed, never request-derived.
export const roomSql = Object.freeze({
  get:'SELECT version, body FROM expansion_rooms WHERE slug=? AND code=?',
  create:'INSERT INTO expansion_rooms(slug,code,version,body,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(slug,code) DO NOTHING',
  cas:'UPDATE expansion_rooms SET version=?,body=?,updated_at=? WHERE slug=? AND code=? AND version=?'
});
export function unpack(row) {
  if(!row)return null;
  const room=JSON.parse(row.body);
  if(room.rev!==row.version)throw new Error('Invalid stored room revision');
  return room;
}
function encodeRoom(room){
  const source=JSON.stringify(room,(_key,value)=>{
    if(typeof value==='number'&&!Number.isFinite(value))throw Error('Non-finite room value');
    if(['bigint','function','symbol'].includes(typeof value))throw Error('Invalid room value');
    return value;
  });
  if(new TextEncoder().encode(source).length>1_000_000)throw Error('Room size limit exceeded');
  return source;
}
export function createArgs(slug,room) {
  if(room.slug!==slug||room.rev!==1)throw new Error('Invalid new room');
  return [slug,room.code,room.rev,encodeRoom(room),room.updatedAt];
}
export function casArgs(slug,room,rev) {
  if(room.slug!==slug||room.rev!==rev+1)throw new Error('Invalid room update');
  return [room.rev,encodeRoom(room),room.updatedAt,slug,room.code,rev];
}
export function d1Store(database,slug) {
  const db=database.withSession?database.withSession('first-primary'):database;
  return {
    get:async code=>unpack(await db.prepare(roomSql.get).bind(slug,code).first()),
    create:async room=>(await db.prepare(roomSql.create).bind(...createArgs(slug,room)).run()).meta.changes===1,
    cas:async(room,rev)=>(await db.prepare(roomSql.cas).bind(...casArgs(slug,room,rev)).run()).meta.changes===1
  };
}
