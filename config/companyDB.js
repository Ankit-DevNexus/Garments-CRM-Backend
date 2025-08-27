import sqlite3 from "sqlite3";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";

dotenv.config();
sqlite3.verbose();

export const getCompanyDb = (dbName) => {
    const companyDir = path.resolve(process.env.COMPANY_DB_PATH);
    if (!fs.existsSync(companyDir)) fs.mkdirSync(companyDir);

    const dbPath = path.join(companyDir, `${dbName}.db`);

    return new sqlite3.Database(dbPath, (err) => {
        if (err) console.error(`Error connecting to ${dbName} DB:`, err.message);
        else console.log(`Connected to Company DB: ${dbName}`);
    });
};
