import path from 'path'
import pool from '../config/db.js'
import bcrypt from 'bcrypt'

export const register = async (request, reply) => {
    // I will get the email and password here
    const { email, password } = request.body

    if(!email) {
        return reply.status(400).send({ error: 'Email is required' })
    }

    if(!password) {
        return reply.status(400).send({ error: 'Password is required' })
    }

    // I will now check if the user already exists
    const user = await pool.query('SELECT * FROM users WHERE email = $1', [email])

    if(user.rows.length > 0) {
        return reply.status(400).send({ error: 'User with this email already exists' })
    }

    // I will now hash the password
    const hashedPassword = await bcrypt.hash(password, parseInt(process.env.SALT_ROUNDS) || 10)

    // I will now insert the user into the database
    const result = await pool.query('INSERT INTO users (email, password) VALUES ($1, $2) RETURNING *', [email, hashedPassword])

    // generate the jwt and set it as cookies
    const token = await reply.jwtSign({ id: result.rows[0].id })
    reply.cookie('token', token, { httpOnly: true, path: '/' })
    return reply.send({ message: 'User registered successfully' })
}

export const login = async (request, reply) => {
    // I will get the email and password here
    const { email, password } = request.body

    if(!email) {
        return reply.status(400).send({ error: 'Email is required' })
    }

    if(!password) {
        return reply.status(400).send({ error: 'Password is required' })
    }

    // I will now check if the user exists
    const user = await pool.query('SELECT * FROM users WHERE email = $1', [email])

    if(user.rows.length === 0) {
        return reply.status(401).send({ error: 'Invalid credentials' })
    }

    // I will now check if the password is correct
    const validPassword = await bcrypt.compare(password, user.rows[0].password)

    if(!validPassword) {
        return reply.status(401).send({ error: 'Invalid credentials' })
    }

    // generate the jwt and set it as cookies
    const token = await reply.jwtSign({ id: user.rows[0].id })
    reply.cookie('token', token, { httpOnly: true, path: '/' })
    return reply.send({ message: 'User logged in successfully' })
}

export const getMe = async (request, reply) => {
    const userId = request.user.id
    const user = await pool.query('SELECT id, email, created_at FROM users WHERE id = $1', [userId])
    return reply.send(user.rows[0])
}

export const deleteAccount = async (request, reply) => {
    const userId = request.user.id
    await pool.query('DELETE FROM users WHERE id = $1', [userId])
    reply.clearCookie('token')
    return reply.send({ message: 'User deleted successfully' })
}