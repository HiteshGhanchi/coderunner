import Fastify from 'fastify'
import { randomUUID } from 'crypto'
import { mkdir, chmod } from 'fs/promises'
import { exec } from 'child_process'

const app = Fastify({ logger: true })

const PORT = process.env.PORT || 3001
const TIMEOUT_MS = 5000
const TEMP_DIR = '/tmp/runs'

await mkdir(TEMP_DIR, { recursive: true })
await chmod(TEMP_DIR, 0o733)

const language_config = {
  cpp: {
    filename: 'solution.cpp',
    compile: (dir) => `g++ -o ${dir}/solution ${dir}/solution.cpp`,
    run: (dir) => `${dir}/solution`
  },
  python: {
    filename: 'solution.py',
    run: (dir) => `python3 ${dir}/solution.py`
  },
  java: {
    filename: 'Solution.java',
    compile: (dir) => `javac ${dir}/Solution.java`,
    run: (dir) => `java -cp ${dir} Solution`
  }
}

function runCommand(command, input, timeoutMs) {
  const sandboxedCommand = `sudo -u sandbox env -i PATH=/usr/bin:/bin HOME=/tmp PWD=/tmp bash -c "ulimit -f 50000 -v 524288;${command}"`
  return new Promise((resolve) => {
    const child = exec(sandboxedCommand, { timeout: timeoutMs })

    let stdout = ''
    let stderr = ''

    child.stdout.on('data', (data) => stdout += data)
    child.stderr.on('data', (data) => stderr += data)

    if (input) child.stdin.write(input)
    child.stdin.end()

    child.on('close', (exitCode) => {
      resolve({ stdout, stderr, exitCode })
    })

    child.on('error', (err) => {
      resolve({ stdout: '', stderr: err.message, exitCode: 1 })
    })
  })
}

app.post('/execute', async (request, reply) => {
  const { language, code, input = '' } = request.body

  // validate language
  const config = language_config[language]
  if (!config) {
    return reply.status(400).send({ error: `Unsupported language: ${language}` })
  }

  // create unique directory for this submission
  const id = randomUUID()
  const dir = `${TEMP_DIR}/${id}`

  await new Promise((resolve, reject) => {
    exec(`sudo -u sandbox mkdir -p ${dir}`, (err) => err ? reject(err) : resolve())
  })

  try {
    await new Promise((resolve, reject) => {
      const child = exec(`sudo -u sandbox bash -c "cat > ${dir}/${config.filename}"`)
      child.stdin.write(code)
      child.stdin.end()
      child.on('close', resolve)
      child.on('error', reject)
    })

    await new Promise((resolve, reject) => {
      const child = exec(`sudo -u sandbox bash -c "cat > ${dir}/input.txt"`)
      child.stdin.write(input)
      child.stdin.end()
      child.on('close', resolve)
      child.on('error', reject)
    })

    // compile step (only for cpp and java)
    if (config.compile) {
      const { stderr, exitCode } = await runCommand(
        config.compile(dir),
        '',
        TIMEOUT_MS
      )
      if (exitCode !== 0) {
        // compilation failed — return compiler error immediately
        return reply.send({
          stdout: '',
          stderr,
          exitCode,
          time: 0,
          error: 'Compilation failed'
        })
      }
    }

    // run step
    const start = Date.now()
    const result = await runCommand(
      config.run(dir),
      input,
      TIMEOUT_MS
    )
    const time = Date.now() - start

    return reply.send({
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: result.exitCode,
      time
    })

  } finally {
    // always clean up — even if something throws
    await new Promise((resolve) => {
      exec(`sudo -u sandbox rm -rf ${dir}`, () => resolve())
    })
  }
})

app.get('/health', async () => ({ status: 'ok' }))

try {
  await app.listen({ port: PORT, host: '0.0.0.0' })
} catch (err) {
  app.log.error(err)
  process.exit(1)
}