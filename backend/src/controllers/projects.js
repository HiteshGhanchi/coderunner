import pool from '../config/db.js'

export const getProjects = async (request, reply) => {
    const userId = request.user.id

    const projects = await pool.query('SELECT * FROM projects WHERE user_id = $1', [userId])
    return reply.send(projects.rows)
}

export const createProject = async (request, reply) => {
    const userId = request.user.id
    const { name } = request.body

    const project = await pool.query('INSERT INTO projects (name, user_id) VALUES ($1, $2) RETURNING *', [name, userId])
    return reply.send(project.rows[0])
}

export const getProject = async (request, reply) => {
    // when sent the link, anyone in the world should be able to read the project 
    const projectId = request.params.id
    const project = await pool.query('SELECT * FROM projects WHERE id = $1', [projectId])
    const files = await pool.query('SELECT * FROM files WHERE project_id = $1', [projectId])
    return reply.send({ ...project.rows[0], files: files.rows })

}

export const deleteProject = async (request, reply) => {
    // Only the person who created the project should be able to delete it
    const userId = request.user.id
    const projectId = request.params.id

    const project = await pool.query('SELECT * FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId])

    if(project.rows.length === 0) {
        return reply.status(401).send({ error: 'Unauthorized' })
    }
    await pool.query('DELETE FROM projects WHERE id = $1', [projectId])
    return reply.send({ message: 'Project deleted successfully' })
}

export const readFile = async (request, reply) => {
    const fileId = request.params.fileId
    const file = await pool.query('SELECT * FROM files WHERE id = $1', [fileId])
    return reply.send(file.rows[0])
}

export const createFile = async (request, reply) => {
    // We will check that the project belongs to the user
    const userId = request.user.id
    const projectId = request.params.id
    if(!projectId) {
        return reply.status(400).send({ error: 'Project id is required' })
    }

    const project = await pool.query('SELECT * FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId])
    if(project.rows.length === 0) {
        return reply.status(401).send({ error: 'Unauthorized' })
    }

    const { name, language, code } = request.body
    const file = await pool.query('INSERT INTO files (name, project_id, language, code) VALUES ($1, $2, $3, $4) RETURNING *', [name, projectId, language, code])
    return reply.send(file.rows[0])
}

export const updateFile = async (request, reply) => {
    // We will check that the project belongs to the user
    const userId = request.user.id
    const projectId = request.params.id
    if(!projectId) {
        return reply.status(400).send({ error: 'Project id is required' })
    }

    const project = await pool.query('SELECT * FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId])
    if(project.rows.length === 0) {
        return reply.status(401).send({ error: 'Unauthorized' })
    }

    const fileId = request.params.fileId
    const {language, code } = request.body
    const file = await pool.query('UPDATE files SET language = $1, code = $2, updated_at = NOW() WHERE id = $3 RETURNING *', [language, code, fileId])
    return reply.send(file.rows[0])
}

export const deleteFile = async (request, reply) => {
    // We will check that the project belongs to the user
    const userId = request.user.id
    const projectId = request.params.id
    if(!projectId) {
        return reply.status(400).send({ error: 'Project id is required' })
    }

    const project = await pool.query('SELECT * FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId])
    if(project.rows.length === 0) {
        return reply.status(401).send({ error: 'Unauthorized' })
    }

    const fileId = request.params.fileId
    await pool.query('DELETE FROM files WHERE id = $1', [fileId])
    return reply.send({ message: 'File deleted successfully' })
}


