import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Quando a URL for apenas "/", carrega o Login */}
        <Route path="/" element={<Login />} />
        
        {/* Quando a URL for "/cadastro", carrega o Cadastro */}
        <Route path="/cadastro" element={<Cadastro />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App