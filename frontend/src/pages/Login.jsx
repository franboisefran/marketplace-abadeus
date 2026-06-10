import { useState } from 'react'
import { Link } from 'react-router-dom'

function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')

  const fazerLogin = (evento) => {
    evento.preventDefault()
    alert(`Tentando fazer login com: ${email}`)
  }

  return (
    <div className="container">
      <h1>Marketplace ABADEUS</h1>
      <div className="form-cadastro">
        <h2>Acessar o painel</h2>
        <form onSubmit={fazerLogin}>
          <div>
            <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <input type="password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} required />
          </div>
          <button type="submit">Entrar</button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem' }}>
          Novo por aqui? <Link to="/cadastro" style={{ color: '#f59e0b', textDecoration: 'none', fontWeight: '600' }}>Crie sua conta</Link>
        </p>
      </div>
    </div>
  )
}

export default Login