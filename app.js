import dotenv from 'dotenv';
dotenv.config();

import express from "express";
import fs from "fs";
import path from "path";
import masterDb from "./config/masterDB.js";
import userRoutes from "./Routes/userRoutes.js";
import companyRoutes from "./Routes/companyRoutes.js";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3003;


// Initialize master DB schema
const masterSchema = fs.readFileSync(path.resolve("schema/masterSchema.sql"), "utf8");
masterDb.exec(masterSchema);

app.use(cors()); // Enables CORS for all routes

// Add this line to parse JSON bodies
app.use(express.json()); 

// If you expect form-urlencoded bodies too:
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res)=>{
    res.send("API is runnig")
})

// Routes
app.use("/api", userRoutes);
app.use("/api", companyRoutes);

app.listen(PORT, () =>{
    console.log(`Server is listening on http://localhost:${PORT}`);
})



