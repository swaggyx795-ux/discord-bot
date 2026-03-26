const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Initialize the database connection
const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to the database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

// Initialize the schema
const initDB = () => {
    db.serialize(() => {
        // Table for tracking user warnings
        db.run(`
            CREATE TABLE IF NOT EXISTS warnings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId TEXT NOT NULL,
                guildId TEXT NOT NULL,
                reason TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Table for tracking user playtime (Roblox integration)
        db.run(`
            CREATE TABLE IF NOT EXISTS playtime (
                robloxUsername TEXT PRIMARY KEY,
                totalMinutes INTEGER DEFAULT 0,
                lastJoinTime DATETIME
            )
        `);
    });
};

// Database helper functions for Warnings
const addWarning = (userId, guildId, reason) => {
    return new Promise((resolve, reject) => {
        const stmt = db.prepare('INSERT INTO warnings (userId, guildId, reason) VALUES (?, ?, ?)');
        stmt.run([userId, guildId, reason], function (err) {
            if (err) return reject(err);
            resolve(this.lastID);
        });
        stmt.finalize();
    });
};

const getWarningCount = (userId, guildId) => {
    return new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM warnings WHERE userId = ? AND guildId = ?', [userId, guildId], (err, row) => {
            if (err) return reject(err);
            resolve(row ? row.count : 0);
        });
    });
};

// Database helper functions for Playtime
const updatePlaytimeJoin = (robloxUsername) => {
    return new Promise((resolve, reject) => {
        const stmt = db.prepare(`
            INSERT INTO playtime (robloxUsername, lastJoinTime)
            VALUES (?, CURRENT_TIMESTAMP)
            ON CONFLICT(robloxUsername)
            DO UPDATE SET lastJoinTime = CURRENT_TIMESTAMP
        `);
        stmt.run([robloxUsername], function (err) {
            if (err) return reject(err);
            resolve(true);
        });
        stmt.finalize();
    });
};

const updatePlaytimeLeave = (robloxUsername) => {
    return new Promise((resolve, reject) => {
        // First get the last join time
        db.get('SELECT lastJoinTime FROM playtime WHERE robloxUsername = ?', [robloxUsername], (err, row) => {
            if (err) return reject(err);
            if (!row || !row.lastJoinTime) return resolve(false);

            const joinTime = new Date(row.lastJoinTime);
            const leaveTime = new Date();
            const sessionMinutes = Math.floor((leaveTime - joinTime) / 60000);

            if (sessionMinutes > 0) {
                const stmt = db.prepare(`
                    UPDATE playtime
                    SET totalMinutes = totalMinutes + ?, lastJoinTime = NULL
                    WHERE robloxUsername = ?
                `);
                stmt.run([sessionMinutes, robloxUsername], function (updateErr) {
                    if (updateErr) return reject(updateErr);
                    resolve(true);
                });
                stmt.finalize();
            } else {
                resolve(true);
            }
        });
    });
};

const getPlaytime = (robloxUsername) => {
    return new Promise((resolve, reject) => {
        db.get('SELECT totalMinutes FROM playtime WHERE robloxUsername = ?', [robloxUsername], (err, row) => {
            if (err) return reject(err);
            resolve(row ? row.totalMinutes : 0);
        });
    });
};

module.exports = {
    initDB,
    addWarning,
    getWarningCount,
    updatePlaytimeJoin,
    updatePlaytimeLeave,
    getPlaytime
};
