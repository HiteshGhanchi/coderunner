export const executeCode = async (request, reply) => {
  const { language, code, input = '' } = request.body

  const runnerUrl = process.env.RUNNER_URL || 'http://localhost:3001'

  try {
    const response = await fetch(`${runnerUrl}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language, code, input })
    })

    const result = await response.json()
    return reply.send(result)

  } catch (err) {
    return reply.status(503).send({
      error: 'Runner service unavailable',
      message: err.message
    })
  }
}   