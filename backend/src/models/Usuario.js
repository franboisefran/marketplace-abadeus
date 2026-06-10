// backend/src/models/Usuario.js

// Por enquanto, vamos usar um banco de dados "em memória" (um array) 
// que simula perfeitamente o comportamento de um banco real como o Postgres/MySQL.
// Isso vai permitir que você teste o cadastro e o login lá no React agora mesmo!

const bancoDeDadosUsuarios = [];
let idCounter = 1;

const Usuario = {
  async findOne({ where }) {
    const usuario = bancoDeDadosUsuarios.find(u => u.email === where.email);
    return usuario || null;
  },

  async create(dados) {
    const novoUsuario = {
      id: idCounter++,
      nome: dados.nome,
      email: dados.email,
      senha: dados.senha,
      role: dados.role
    };
    
    bancoDeDadosUsuarios.push(novoUsuario);
    return novoUsuario;
  }
};

module.exports = Usuario;