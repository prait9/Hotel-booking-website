// Deletes the database file and builds it again from server/db/*.sql.
import { createDatabase, dbPath, deleteDatabase } from '../db.js';

deleteDatabase();
const db = createDatabase();
const { hotels } = db.prepare('SELECT COUNT(*) AS hotels FROM Hotell').get();
const { rooms } = db.prepare('SELECT COUNT(*) AS rooms FROM Tuba').get();
db.close();

console.log(`Database rebuilt at ${dbPath}: ${hotels} hotels, ${rooms} rooms.`);
