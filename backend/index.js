const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const porta = 3000;

const pool = new Pool({ connectionString: "postgresql://root:root@localhost:5432/marketplace?schema=public" });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const JWT_SECRET = 'abadeus_secret_key_2026';

app.use(cors());
app.use(express.json());

app.post('/usuarios', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        const usuarioExistente = await prisma.user.findUnique({ where: { email } });
        if (usuarioExistente) {
            return res.status(400).json({ erro: "E-mail já cadastrado!" });
        }

        const senhaCriptografada = await bcrypt.hash(password, 10);

        const novoUsuario = await prisma.user.create({
            data: {
                name,
                email,
                password: senhaCriptografada,
                role
            }
        });

        return res.status(201).json({ mensagem: "Usuário criado com sucesso!" });
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ erro: "Erro ao criar usuário" });
    }
});

app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const usuario = await prisma.user.findUnique({ where: { email } });
        if (!usuario) {
            return res.status(404).json({ erro: "Usuário não encontrado" });
        }

        const senhaValida = await bcrypt.compare(password, usuario.password);
        if (!senhaValida) {
            return res.status(401).json({ erro: "Senha incorreta" });
        }

        const token = jwt.sign(
            { id: usuario.id, role: usuario.role },
            JWT_SECRET,
            { expiresIn: '8h' }
        );

        return res.status(200).json({
            mensagem: "Login bem-sucedido!",
            token: token,
            usuario: {
                nome: usuario.name,
                email: usuario.email,
                role: usuario.role
            }
        });

    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ erro: "Erro ao fazer login" });
    }
});

app.listen(porta, () => {
    console.log(`Servidor rodando na porta ${porta} 🚀`);
});