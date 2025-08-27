import express from "express";
import { createCompany, deleteTable, listAllCompanies, listCompanyDatabases, listTablesInCompany, useExistingCompany } from "../controllers/companyController.js";

const router = express.Router();

router.post("/companies", createCompany);
router.get("/companies/:companyId/connect", useExistingCompany);
router.delete("/companies/:companyId/table/:tableName", deleteTable); // DELETE table

// New routes
router.get("/companies/databases", listCompanyDatabases); // List all DB files
router.get("/companies/:companyId/tables", listTablesInCompany); // List all tables in a specific DB


router.get("/companies", listAllCompanies);

export default router;
