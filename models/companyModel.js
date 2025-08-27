import masterDb from "../config/masterDB.js";

export const createCompanyRecord = (userId, companyName, dbName, callback) => {
    masterDb.run(
        `INSERT INTO companies (user_id, name, db_name) VALUES (?, ?, ?)`,
        [userId, companyName, dbName],
        function (err) {
            callback(err, this?.lastID);
        }
    );
};

export const getCompanyById = (companyId, callback) => {
    masterDb.get(`SELECT * FROM companies WHERE id = ?`, [companyId], callback);
};


export const getAllCompanies = (callback) => {
    const sql = `SELECT id, name, db_name FROM companies`;
    masterDb.all(sql, [], (err, rows) => {
        if (err) {
            return callback(err);
        }
        callback(null, rows);
    });
};

