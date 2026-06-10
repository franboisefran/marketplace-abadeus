# Backend
Node.js & Express
Prisma ORM (v7)
PostgreSQL
Zod
Helmet
JWT (JSON Web Token)
Bcryptjs

# Frontend
React
Axios
React Router

# Instalação e configuração:

Node.js (v20 ou superior recomendado)
PostgreSQL instalado e rodando
Git

1. Clonando o repositório
  git clone https://github.com/seu-usuario/marketplace-abadeus.git
  cd marketplace-abadeus

2. Configurando o Backend
  cd backend
  npm install
  # Crie um arquivo .env na pasta backend com:
  # DATABASE_URL="postgresql://usuario:senha@localhost:5432/nome_do_banco"
  # JWT_SECRET="sua_chave_secreta_aqui"
  npx prisma generate
  npx prisma db push
  npx nodemon server.js

3. Configurando o Frontend
  cd ../frontend
  npm install
  npm run dev
  
# Segurança e padrões
Este projeto foi desenvolvido seguindo padrões de mercado:
Validação de Entradas: Utilização de Zod para validar todos os dados que chegam à API;
Headers de Segurança: Integração com Helmet para proteção contra XSS e Clickjacking;
Autenticação: Proteção de rotas via JWT com interceptores no Axios para injeção automática de tokens;
Proteção de Dados: Uso de variáveis de ambiente (.env) para gerenciar segredos e credenciais de banco de dados
