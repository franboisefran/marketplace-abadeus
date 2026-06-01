const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');

const app = express();
const prisma = new PrismaClient();
const porta = 3000;

app.use(cors());
app.use(express.json());

app.post('/usuarios', async (req, res) => {
    try {

        const { name, email, password, role } = req.body;

        const novoUsuario = await prisma.user.create({
            data: {
                name,
                email,
                password,
                role
            }
        });

        return res.status(201).json(novoUsuario);
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ erro: "Erro ao criar usuário" });
    }
});

app.get('/usuarios', async (req, res) => {
    try {
        const usuarios = await prisma.user.findMany();
        
        return res.status(200).json(usuarios);
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ erro: "Erro ao buscar usuários" });
    }
});

app.listen(porta, () => {
    console.log(`Servidor rodando na porta ${porta} 🚀`);
});