const express = require('express');
const app = express();
const porta = 3000;

app.use(express.json());

app.get('/', (req, res) => {
    res.json({ mensagem: "Olá, Fran! O backend está vivo!" });
});

app.listen(porta, () => {
    console.log(`Servidor rodando na porta ${porta}`);
});