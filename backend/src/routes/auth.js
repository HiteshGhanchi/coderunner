import { register, login, getMe, deleteAccount } from '../controllers/auth.js'

export default async function authRoute(app) {
    app.post('/register', register)
    app.post('/login', login)
    app.delete('/account', {preHandler: [app.authenticate]}, deleteAccount)
    app.get('/me', {preHandler: [app.authenticate]}, getMe)
}