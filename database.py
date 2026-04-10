import aiosqlite

DB_FILE = "animal_sim.db"

async def init_db():
    async with aiosqlite.connect(DB_FILE) as db:
        # Table for warnings
        await db.execute('''
            CREATE TABLE IF NOT EXISTS warnings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                reason TEXT NOT NULL,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')

        # Table for playtime tracking
        # We store the total playtime in seconds, and the current session's join time if they are online.
        await db.execute('''
            CREATE TABLE IF NOT EXISTS playtime (
                roblox_user_id INTEGER PRIMARY KEY,
                total_playtime INTEGER DEFAULT 0,
                last_join_time INTEGER
            )
        ''')
        await db.commit()

async def add_warning(user_id: int, reason: str):
    async with aiosqlite.connect(DB_FILE) as db:
        await db.execute("INSERT INTO warnings (user_id, reason) VALUES (?, ?)", (user_id, reason))
        await db.commit()

        # Get total warnings
        async with db.execute("SELECT COUNT(*) FROM warnings WHERE user_id = ?", (user_id,)) as cursor:
            row = await cursor.fetchone()
            return row[0]

async def update_playtime_join(roblox_user_id: int, timestamp: int):
    async with aiosqlite.connect(DB_FILE) as db:
        await db.execute('''
            INSERT INTO playtime (roblox_user_id, last_join_time)
            VALUES (?, ?)
            ON CONFLICT(roblox_user_id) DO UPDATE SET last_join_time = ?
        ''', (roblox_user_id, timestamp, timestamp))
        await db.commit()

async def update_playtime_leave(roblox_user_id: int, timestamp: int):
    async with aiosqlite.connect(DB_FILE) as db:
        # Get the last join time
        async with db.execute("SELECT last_join_time, total_playtime FROM playtime WHERE roblox_user_id = ?", (roblox_user_id,)) as cursor:
            row = await cursor.fetchone()
            if row and row[0] is not None:
                last_join_time = row[0]
                total_playtime = row[1]

                # Calculate session length (ensure it's not negative)
                session_length = max(0, timestamp - last_join_time)
                new_total = total_playtime + session_length

                await db.execute('''
                    UPDATE playtime
                    SET total_playtime = ?, last_join_time = NULL
                    WHERE roblox_user_id = ?
                ''', (new_total, roblox_user_id))
                await db.commit()
                return True
        return False

async def get_total_playtime(roblox_user_id: int) -> int:
    async with aiosqlite.connect(DB_FILE) as db:
        async with db.execute("SELECT total_playtime FROM playtime WHERE roblox_user_id = ?", (roblox_user_id,)) as cursor:
            row = await cursor.fetchone()
            if row:
                return row[0]
            return 0
