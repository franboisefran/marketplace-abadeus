import { useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

function Cadastro() {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')

  const cadastrarUsuario = (evento) => {
    evento.preventDefault()
    axios.post('http://localhost:3000/usuarios', {
      name: nome,
      email: email,
      password: senha,
      role: 'lojista'
    })
    .then(() => {
      alert('Lojista cadastrado com sucesso!')
      setNome('')
      setEmail('')
      setSenha('')
    })
    .catch(erro => console.error("Erro ao cadastrar:", erro))
  }

  return (
    <div className="container">
      <h1>Marketplace ABADEUS</h1>
      <div className="form-cadastro">
        <h2>Criar conta</h2>
        <form onSubmit={cadastrarUsuario}>
          <div>
            <input type="text" placeholder="Empresa/Empreendedor" value={nome} onChange={(e) => setNome(e.target.value)} required />
          </div>
          <div>
            <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <input type="password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} required />
          </div>
          <button type="submit">Cadastrar</button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem' }}>
          Já tem uma conta? <Link to="/" style={{ color: '#f59e0b', textDecoration: 'none', fontWeight: '600' }}>Faça login</Link>
        </p>
      </div>
    </div>
  )
}

export default Cadastro