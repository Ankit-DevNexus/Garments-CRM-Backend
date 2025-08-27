import dotenv from "dotenv";
dotenv.config();

import sqlite3 from "sqlite3";
import path from "path";

sqlite3.verbose();

const masterDbPath = path.resolve(process.env.MASTER_DB_PATH);

const masterDb = new sqlite3.Database(masterDbPath, (err) => {
    if (err) console.error("Error opening master DB:", err.message);
    else console.log("Connected to Master DB");
});

export default masterDb;
