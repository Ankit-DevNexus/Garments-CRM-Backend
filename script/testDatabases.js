import { getCompanyDatabase, listAllDatabases, listTablesInDatabase } from '../config/db.js';

// Create a new database for company 1
const db1 = getCompanyDatabase(1);
db1.exec(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT);`);

// Create another for company 2
const db2 = getCompanyDatabase(2);
db2.exec(`CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, title TEXT);`);

// List all databases
console.log("Databases:", listAllDatabases());

// List tables in each database
listAllDatabases().forEach(dbName => {
  console.log(`\nTables in ${dbName}:`, listTablesInDatabase(dbName));
});
