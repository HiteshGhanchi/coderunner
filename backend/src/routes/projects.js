import { getProjects, createProject, getProject, deleteProject, createFile, updateFile, deleteFile, readFile } from '../controllers/projects.js'

export default async function projectRoutes(app) {
    app.get('/', {preHandler: [app.authenticate]}, getProjects)
    app.post('/', {preHandler: [app.authenticate]}, createProject)
    app.get('/:id', getProject)
    app.delete('/:id', {preHandler: [app.authenticate]}, deleteProject)
    app.get('/:id/files/:fileId', readFile)
    app.post('/:id/files', {preHandler: [app.authenticate]}, createFile)
    app.put('/:id/files/:fileId', {preHandler: [app.authenticate]}, updateFile)
    app.delete('/:id/files/:fileId', {preHandler: [app.authenticate]}, deleteFile)
}