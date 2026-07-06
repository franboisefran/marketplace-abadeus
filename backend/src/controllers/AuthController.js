const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { prisma } = require('../lib/prisma');

async function generateRefreshToken(userId) {
  const token = crypto.randomBytes(40).toString('hex');
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 dias

  await prisma.refreshToken.create({
    data: {
      token,
      userId,
      expiresAt
    }
  });

  return token;
}

const AuthController = {
  async register(req, res) {
    try {
      const { name, email, password, role } = req.body;
      
      const cleanEmail = email.trim().toLowerCase();

      const userExists = await prisma.user.findUnique({ where: { email: cleanEmail } });
      if (userExists) {
        return res.status(400).json({ error: 'Este e-mail já está cadastrado!' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = await prisma.user.create({
        data: {
          name,
          email: cleanEmail,
          password: hashedPassword,
          role: role || 'CLIENT' 
        }
      });

      return res.status(201).json({ message: 'Usuário criado com sucesso!' });
    } catch (error) {
      console.error('Erro no cadastro:', error);
      return res.status(500).json({ error: 'Erro interno ao cadastrar!' });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'E-mail e senha são obrigatórios' });
      }

      const cleanEmail = email.trim().toLowerCase();
      const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
      
      if (!user) {
        return res.status(401).json({ error: 'E-mail ou senha incorretos!' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      
      if (!isValidPassword) {
        return res.status(401).json({ error: 'E-mail ou senha incorretos!' });
      }

      const token = jwt.sign(
        { id: user.id, name: user.name, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      const refreshToken = await generateRefreshToken(user.id);

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 dias
      });

      return res.status(200).json({
        token: token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Erro no login:', error);
      return res.status(500).json({ error: 'Erro interno ao fazer login. Tente novamente mais tarde!' });
    }
  },

  async refresh(req, res) {
    try {
      const refreshToken = req.cookies.refreshToken;

      if (!refreshToken) {
        return res.status(401).json({ error: 'Refresh token não fornecido' });
      }

      const tokenDb = await prisma.refreshToken.findUnique({
        where: { token: refreshToken },
        include: { user: true }
      });

      if (!tokenDb || tokenDb.expiresAt < new Date()) {
        if (tokenDb) {
          await prisma.refreshToken.delete({ where: { id: tokenDb.id } }).catch(() => {});
        }
        res.clearCookie('refreshToken');
        return res.status(401).json({ error: 'Refresh token inválido ou expirado' });
      }

      await prisma.refreshToken.delete({ where: { id: tokenDb.id } }).catch(() => {});
      const newRefreshToken = await generateRefreshToken(tokenDb.userId);

      const newAccessToken = jwt.sign(
        { id: tokenDb.user.id, name: tokenDb.user.name, role: tokenDb.user.role },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });

      return res.status(200).json({ token: newAccessToken });
    } catch (error) {
      console.error('Erro no refresh:', error);
      return res.status(500).json({ error: 'Erro interno ao atualizar token' });
    }
  },

  async logout(req, res) {
    try {
      const refreshToken = req.cookies.refreshToken;
      if (refreshToken) {
        await prisma.refreshToken.delete({ where: { token: refreshToken } }).catch(() => {});
      }
      res.clearCookie('refreshToken');
      return res.status(200).json({ message: 'Logout realizado com sucesso!' });
    } catch (error) {
      console.error('Erro no logout:', error);
      return res.status(500).json({ error: 'Erro interno ao fazer logout' });
    }
  }
};

module.exports = AuthController;