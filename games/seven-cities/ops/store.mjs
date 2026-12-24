// One representation, two SQL adapters. Room data is private, never returned by this layer.
export const statements = Object.freeze({
  get: 'SELECT version,body FROM rooms WHERE code=?',
  create: 'INSERT INTO rooms(code,version,body) VALUES(?,?,?) ON CONFLICT(code) DO NOTHING',
  cas: 'UPDATE rooms SET version=?,body=? WHERE code=? AND version=?'
});
export function unpack(row) {
  if (!row) return null;
  const room=JSON.parse(row.body);
  if(room.version!==row.version) throw new Error('Inconsistent room record');
  return {version:row.version, room};
}
export function forCreate(code,room) {
  if(room.version!==1) throw new RangeError('Invalid initial room revision');
  return [code,1,JSON.stringify(room)];
}
export function forUpdate(code,expected,room) {
  if(!Number.isSafeInteger(expected)||room.version!==expected+1) throw new RangeError('Invalid next room revision');
  return [room.version,JSON.stringify(room),code,expected];
}
export function d1Store(database) {
  const db=database.withSession ? database.withSession('first-primary') : database;
  return {
    get: async code=>unpack(await db.prepare(statements.get).bind(code).first()),
    create: async(code,room)=>(await db.prepare(statements.create).bind(...forCreate(code,room)).run()).meta.changes===1,
    cas: async(code,version,room)=>(await db.prepare(statements.cas).bind(...forUpdate(code,version,room)).run()).meta.changes===1
  };
}
