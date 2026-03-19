import pool from './config/db.js'
import { readFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const runSeeds = async () => {
    const sql = await readFile(
        path.join(__dirname, 'seeds', 'dev.sql'),
        'utf8'
    )

    await pool.query(sql)
    console.log('Seeds have been run')
    await pool.end()
}

runSeeds().catch(console.error)

