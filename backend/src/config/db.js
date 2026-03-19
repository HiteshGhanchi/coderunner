import pg from 'pg'

const pool = new pg.Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 10  // maximum 10 connections in the pool
})

export const connectDB = async () => {
    const client = await pool.connect()
    client.release
    console.log('Database connected')
}

export default pool