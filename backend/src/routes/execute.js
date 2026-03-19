import { executeCode } from '../controllers/execute.js'

export default async function executeRoute(app) {
    app.post('/execute', executeCode)
}