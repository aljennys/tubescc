import { db, resetDatabase } from './db.js'

resetDatabase()
db.close()
console.log('Database Kopi Laju dikembalikan ke data seed.')
