import express from "express";
import {  deleteAllUsers, deleteUserById, listUsers, registerUser, signInUser } from "../controllers/userController.js";

const router = express.Router();

router.post("/user/users", registerUser);
router.post("/user/login", signInUser);

router.get("/user/users", listUsers);

router.delete("/user/delete/:id", deleteUserById);

router.delete("/user/delete-all", deleteAllUsers);

export default router;
