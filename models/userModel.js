import masterDb from '../config/masterDB.js';

export const getUserByEmail = (email, callback) => {
    const sql = `SELECT * FROM users WHERE LOWER(email) = LOWER(?)`;
    masterDb.get(sql, [email], (err, row) => {
        if (err) return callback(err);
        callback(null, row);
    });
};

export const createUser = (name, email, phone, password, callback) => {
    masterDb.get(
        `SELECT id FROM users WHERE email = ? OR phone = ?`,
        [email, phone],
        (err, row) => {
            if (err) return callback(err);

            if (row) {
                // Determine which field is duplicated
                return masterDb.get(
                    `SELECT id FROM users WHERE email = ?`,
                    [email],
                    (errEmail, rowEmail) => {
                        if (errEmail) return callback(errEmail);
                        if (rowEmail) return callback(new Error("Email already exists"));

                        return callback(new Error("Phone number already exists"));
                    }
                );
            }

            masterDb.run(
                `INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)`,
                [name, email, phone, password],
                function (err) {
                    callback(err, this?.lastID);
                }
            );
        }
    );
};

export const SignInUser = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }

    const sql = `
        SELECT id, name, email, phone
        FROM users 
        WHERE LOWER(email) = LOWER(?) AND password = ?
    `;

    masterDb.get(sql, [email, password], (err, row) => {
        if (err) {
            console.error("Database error:", err.message);
            return res.status(500).json({ error: "Internal server error" });
        }

        if (!row) {
            return res.status(400).json({ error: "Invalid email or password" });
        }

        res.json({
            message: "Login successful",
            user: row
        });
    });
};

export const getAllUsers = (callback) => {
    const sql = `SELECT id, name, email, phone, password FROM users`; // Don't return password
    masterDb.all(sql, [], (err, rows) => {
        if (err) {
            return callback(err);
        }
        callback(null, rows);
    });
};

// export const deleteUser = (id, callback) => {
//     masterDb.serialize(() => {
//         // Step 1: Delete the user
//         const deleteSql = `DELETE FROM users WHERE id = ?`;
//         masterDb.run(deleteSql, [id], function (err) {
//             if (err) {
//                 return callback(err);
//             }

//             if (this.changes === 0) {
//                 return callback(null, { deletedRows: 0 });
//             }

//             // Step 2: Reorder IDs to remove gaps
//             const reorderSql = `
//                 WITH Ordered AS (
//                     SELECT id, ROW_NUMBER() OVER (ORDER BY id) AS new_id
//                     FROM users
//                 )
//                 UPDATE users
//                 SET id = (SELECT new_id FROM Ordered WHERE Ordered.id = users.id)
//             `;
//             masterDb.run(reorderSql, function (err) {
//                 if (err) {
//                     return callback(err);
//                 }

//                 // Step 3: If no rows left, reset autoincrement counter
//                 masterDb.get(`SELECT COUNT(*) AS count FROM users`, (err, row) => {
//                     if (err) {
//                         return callback(err);
//                     }

//                     if (row.count === 0) {
//                         // Reset auto increment counter
//                         masterDb.run(`DELETE FROM sqlite_sequence WHERE name = 'users'`, function (err) {
//                             if (err) {
//                                 return callback(err);
//                             }
//                             callback(null, { deletedRows: 1, reset: true });
//                         });
//                     } else {
//                         callback(null, { deletedRows: 1, reset: false });
//                     }
//                 });
//             });
//         });
//     });
// };

export const deleteUser = (id, callback) => {
    masterDb.serialize(() => {
        // 1. Delete the user
        masterDb.run(`DELETE FROM users WHERE id = ?`, [id], function (err) {
            if (err) return callback(err);
            if (this.changes === 0) return callback(null, { deletedRows: 0 });

            // 2. Reorder IDs
            masterDb.run(`UPDATE users SET id = id - 1 WHERE id > ?`, [id], function (err) {
                if (err) return callback(err);

                // 3. Reset AUTOINCREMENT to match current max id
                masterDb.get(`SELECT MAX(id) AS maxId FROM users`, (err, row) => {
                    if (err) return callback(err);

                    const maxId = row.maxId || 0;
                    masterDb.run(`UPDATE sqlite_sequence SET seq = ? WHERE name = 'users'`, [maxId], function (err) {
                        if (err) return callback(err);
                        callback(null, { deletedRows: 1, resetTo: maxId });
                    });
                });
            });
        });
    });
};


export const deleteAllUsersFromDB = (callback) => {
    masterDb.serialize(() => {
        masterDb.run(`DELETE FROM users`, function (err) {
            if (err) return callback(err);

            masterDb.run(`DELETE FROM sqlite_sequence WHERE name='users'`, function (seqErr) {
                if (seqErr) return callback(seqErr);
                callback(null, { message: "All users deleted and ID reset" });
            });
        });
    });
}

// // models/userModel.js
// import { getCompanyDatabase } from '../config/db.js';

// // Create table if not exists
// function initUserTable(companyId) {
//   const db = getCompanyDatabase(companyId);
//   db.exec(`
//     CREATE TABLE IF NOT EXISTS users (
//       id INTEGER PRIMARY KEY AUTOINCREMENT,
//       name TEXT,
//       email TEXT,
//       phone TEXT,
//       password TEXT
//     );
//   `);
// }

// // Insert user
// export function createUser(companyId, name, email, phone, password) {
//   initUserTable(companyId); // Ensure table exists
//   const db = getCompanyDatabase(companyId);
//   const stmt = db.prepare(
//     'INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)'
//   );
//   return stmt.run(name, email, phone, password);
// }

// Get all users
// export function getAllUsers(companyId) {
//   initUserTable(companyId);
//   const db = getCompanyDatabase(companyId);
//   return db.prepare('SELECT * FROM users').all();
// }

// // Get single user
// export function getUserById(companyId, id) {
//   initUserTable(companyId);
//   const db = getCompanyDatabase(companyId);
//   return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
// }



// import db from '../config/db.js';

// export const createUser = (name, email, phone, password) => {
//   const stmt = db.prepare('INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)');
//   return stmt.run(name, email, phone, password);
// };

// export const getAllUsers = () => {
//   const stmt = db.prepare('SELECT * FROM users');
//   return stmt.all();
// };

// export const getUserById = (id) => {
//   const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
//   return stmt.get(id);
// };
