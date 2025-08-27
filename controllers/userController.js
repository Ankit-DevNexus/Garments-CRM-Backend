
import { createUser, deleteAllUsersFromDB, deleteUser, getAllUsers } from "../models/userModel.js";
import { getUserByEmail } from "../models/userModel.js";
import bcrypt from 'bcrypt';
import jwt from "jsonwebtoken";

export const registerUser = async (req, res) => {
    const { name, email, phone, password } = req.body;
    
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        createUser(name, email, phone, hashedPassword, (err, userId) => {
            if (err) {
                if (err.message.includes("Email already exists")) {
                    return res.status(400).json({ error: "Email already exists" });
                }
                if (err.message.includes("Phone number already exists")) {
                    return res.status(400).json({ error: "Phone number already exists" });
                }
                return res.status(500).json({ error: err.message });
            }
            res.json({ message: "User created", userId });
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const signInUser = (req, res) => {
    const { email, password } = req.body;

    // Check if email and password are provided
    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }

    // Get user by email
    getUserByEmail(email, (err, user) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (!user) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        // Compare password with stored hashed password
        bcrypt.compare(password, user.password, (err, isMatch) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (!isMatch) {
                return res.status(401).json({ error: "Invalid email or password" });
            }

            // Generate JWT token
            const token = jwt.sign(
                { id: user.id, email: user.email },
                process.env.JWT_SECRET,
                { expiresIn: "1h" }
            );

            res.json({
                message: "Login successful",
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone
                }
            });
        });
    });
};

export const listUsers = (req, res) => {
    getAllUsers((err, users) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(users);
    });
};

export const deleteUserById = (req, res) => {
    const { id } = req.params;
    deleteUser(id, (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (result.deletedRows === 0) {
            return res.status(404).json({ error: "User not found" });
        }
        res.json({
            message: "User deleted successfully",
            autoIncrementReset: result.reset
        });
    });
};

export const deleteAllUsers = (req, res) => {
    deleteAllUsersFromDB((err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(result);
    });
};



// // controllers/userController.js
// import * as UserModel from '../models/userModel.js';

// export const addUser = (req, res) => {
//   const { companyId, name, email, phone, password } = req.body;
//   if (!companyId) return res.status(400).json({ error: 'companyId is required' });

//   try {
//     const result = UserModel.createUser(companyId, name, email, phone, password);
//     res.status(201).json({ id: result.lastInsertRowid });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

// export const getUsers = (req, res) => {
//   const { companyId } = req.params; // now comes from route params
//   if (!companyId) return res.status(400).json({ error: 'companyId is required' });

//   try {
//     const users = UserModel.getAllUsers(companyId);
//     res.status(200).json({ total: users.length, users });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };


// export const getSingleUser = (req, res) => {
//   const user = UserModel.getUserById();
//   res.status(200).json({
//      message: "Fetched user successfully",
//      user: user
//   });
// };

