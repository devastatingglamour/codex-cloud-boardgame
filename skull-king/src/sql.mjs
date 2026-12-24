export const roomSql=Object.freeze({
  get:'SELECT code, version, snapshot, seats, updated_at FROM rooms WHERE code = ?',
  insert:'INSERT OR IGNORE INTO rooms (code, version, snapshot, seats, updated_at) VALUES (?,?,?,?,?)',
  replace:'UPDATE rooms SET version = ?, snapshot = ?, seats = ?, updated_at = ? WHERE code = ? AND version = ?',
  sweep:'DELETE FROM rooms WHERE updated_at < ?'
});
export const fromRow=r=>!r?null:({...r,snapshot:JSON.parse(r.snapshot),seats:JSON.parse(r.seats)});
export const toInsert=r=>[r.code,r.version,JSON.stringify(r.snapshot),JSON.stringify(r.seats),r.updated_at];
export const toReplace=(r,v)=>[r.version,JSON.stringify(r.snapshot),JSON.stringify(r.seats),r.updated_at,r.code,v];
