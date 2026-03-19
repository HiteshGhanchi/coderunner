import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Editor from './pages/Editor'
import Login from './pages/Login'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Editor />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
  )
}