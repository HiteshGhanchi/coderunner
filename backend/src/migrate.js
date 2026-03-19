import pool from './config/db.js'
import { readFile, readdir } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { connectDB } from './config/db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const migrationsDir = path.join(__dirname, 'migrations')

export const runMigrations = async () => {
    // create migrations table if it doesn't exist
    try{
        await pool.query(`
            CREATE TABLE IF NOT EXISTS migrations (
                filename VARCHAR(255) PRIMARY KEY,
                run_at TIMESTAMP DEFAULT NOW()
            )
        `)
    }
    catch (err) {
        if (err.code !== '42P07') throw err
    }

    // get all migration files, sorted by filename
    const files = (await readdir(migrationsDir)).filter(file => file.endsWith('.sql'))
    const sortedFiles = files.sort()

    for(const file of sortedFiles) {
        const result = await pool.query(`SELECT * FROM migrations WHERE filename=$1`, [file])

        if(result.rows.length > 0) {
            console.log(`Migration ${file} has already been run`)
            continue
        }

        const sql = await readFile(path.join(migrationsDir, file), 'utf8')
        await pool.query(sql)
        await pool.query(`INSERT INTO migrations (filename) VALUES ($1)`, [file])
        console.log(`Migration ${file} has been run`)
    }

    console.log('All migrations have been run')

}

if (process.argv[1].includes('migrate.js')) {
  const run = async () => {
    await connectDB()
    await runMigrations()
    await pool.end()
    console.log('All migrations complete')
  }
  run().catch(console.error)
}