import Fastify from 'fastify'
import { connectDB } from './config/db.js'
import authRoutes from './routes/auth.js'
import executeRoutes from './routes/execute.js'
import projectRoutes from './routes/projects.js'
import { runMigrations } from './migrate.js'
import cors from '@fastify/cors'

const app = Fastify({ logger: true })

await app.register(cors, {
  origin: 'http://localhost:5173',
  credentials: true,
})

const PORT = process.env.PORT || 3000

// register plugins
await app.register(import('@fastify/jwt'), {
  secret: process.env.JWT_SECRET,
  cookie: {
    cookieName: 'token',
    signed: false
  }
})

app.decorate('authenticate', async (request, reply) => {
  try {
    await request.jwtVerify()
  } catch (err) {
    reply.status(401).send({ error: 'Unauthorized' })
  }
})

await app.register(import('@fastify/cookie'))

// register routes
await app.register(authRoutes, { prefix: '/auth' })
await app.register(executeRoutes)
await app.register(projectRoutes, { prefix: '/projects' })

// health check
app.get('/health', async () => ({ status: 'ok' }))

try {
  await connectDB()
  await runMigrations()
  await app.listen({ port: PORT, host: '0.0.0.0' })
} catch (err) {
  app.log.error(err)
  process.exit(1)
}