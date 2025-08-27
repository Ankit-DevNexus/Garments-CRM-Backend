
import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import path from "path";
import { createCompanyRecord, getCompanyById } from "../models/companyModel.js";
import { getCompanyDb } from "../config/companyDB.js";
import { getAllCompanies } from "../models/companyModel.js";


export const createCompany = (req, res) => {
    const { userId, companyName } = req.body;
    const dbName = companyName.replace(/\s+/g, "_").toLowerCase();

    // Create company DB file
    const db = getCompanyDb(dbName);

    // Load schema
    const schemaSQL = fs.readFileSync(path.resolve("schema/companySchema.sql"), "utf8");
    db.exec(schemaSQL, (err) => {
        if (err) return res.status(500).json({ error: "Error creating company schema" });

        // Store in master DB
        createCompanyRecord(userId, companyName, dbName, (err, companyId) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Company created", companyId, dbName });
        });
    });
};


export const listAllCompanies = (req, res) => {
    getAllCompanies((err, companies) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ companies });
    });
};

export const useExistingCompany = (req, res) => {
    const { companyId } = req.params;
    getCompanyById(companyId, (err, company) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!company) return res.status(404).json({ error: "Company not found" });

        const db = getCompanyDb(company.db_name);
        res.json({ message: `Connected to ${company.name} database` });
    });
};


export const deleteTable = (req, res) => {
    const { companyId, tableName } = req.params;

    // Get company DB details
    getCompanyById(companyId, (err, company) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!company) return res.status(404).json({ error: "Company not found" });

        const db = getCompanyDb(company.db_name);

        db.run(`DROP TABLE IF EXISTS ${tableName}`, (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: `Table '${tableName}' deleted successfully` });
        });
    });
};



export const listCompanyDatabases = (req, res) => {
    const companyDir = path.resolve(process.env.COMPANY_DB_PATH);

    if (!fs.existsSync(companyDir)) {
        return res.json({ databases: [] });
    }

    const files = fs.readdirSync(companyDir).filter(file => file.endsWith(".db"));
    res.json({ databases: files });
};

export const listTablesInCompany = (req, res) => {
    const { companyId } = req.params;

    getCompanyById(companyId, (err, company) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!company) return res.status(404).json({ error: "Company not found" });

        const db = getCompanyDb(company.db_name);

        db.all(
            `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';`,
            (err, rows) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ tables: rows.map(r => r.name) });
            }
        );
    });
};