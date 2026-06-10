const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const Usuario = require('../models/Usuario'); 

const AuthController = {
  async cadastrar(req, res) {
    try {
      const { name, email, password, role } = req.body;

      const usuarioExiste = await Usuario.findOne({ where: { email: email } });
      if (usuarioExiste) {
        return res.status(400).json({ erro: 'Este e-mail já está cadastrado!' });
      }

      const saltRounds = 10;
      const senhaCriptografada = await bcrypt.hash(password, saltRounds);

      const novoUsuario = await Usuario.create({
        nome: name,
        email: email,
        senha: senhaCriptografada,
        role: role || 'lojista'
      });

      return res.status(201).json({ mensagem: 'Usuário criado com sucesso!' });
    } catch (erro) {
      console.error('Erro no cadastro:', erro);
      return res.status(500).json({ erro: 'Erro interno ao cadastrar!' });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;

      const usuario = await Usuario.findOne({ where: { email: email } });
      
      if (!usuario) {
        return res.status(401).json({ erro: 'E-mail ou senha incorretos!' });
      }

      const senhaValida = await bcrypt.compare(password, usuario.senha);
      
      if (!senhaValida) {
        return res.status(401).json({ erro: 'E-mail ou senha incorretos!' });
      }

      const token = jwt.sign(
        { id: usuario.id, nome: usuario.nome, role: usuario.role },
        'CHAVE_SECRETA_DO_SISTEMA_TROQUE_DEPOIS',
        { expiresIn: '2h' }
      );

      return res.json({
        token: token,
        usuario: {
          id: usuario.id,
          name: usuario.nome,
          email: usuario.email
        }
      });
    } catch (erro) {
      console.error('Erro no login:', erro);
      return res.status(500).json({ erro: 'Erro interno ao fazer login' });
    }
  }
};

module.exports = AuthController;