### Pré-requisitos

- Node.js (v20 ou superior recomendado)
  
- PostgreSQL instalado e rodando
  
- Git

### Backend

*Node.js & Express*
  
*Prisma ORM (v7)*
  
*PostgreSQL*
  
*Zod*
  
*Helmet*
  
*JWT (JSON Web Token)*
  
*Bcryptjs*

### Frontend

*React*
  
*Axios*
  
*React Router*


### 1. Clonar o repositório

git clone https://github.com/seu-usuario/marketplace-abadeus.git

cd marketplace-abadeus

### 2. Config backend

cd backend

npm install

  Crie um arquivo .env na pasta backend com:

  DATABASE_URL="postgresql://usuario:senha@localhost:5432/nome_do_banco"

  JWT_SECRET="sua_chave_secreta_aqui"

npx prisma generate

npx prisma db push

npx nodemon server.js

### 3. Config frontend

cd ../frontend

npm install

npm run dev

-------------------------------------------------------------------------------------

Validação de Entradas: Utilização de Zod para validar todos os dados que chegam à API

Headers de Segurança: Integração com Helmet para proteção contra XSS e Clickjacking

Autenticação: Proteção de rotas via JWT com interceptores no Axios

Proteção de Dados: Uso de variáveis de ambiente (.env) para gerenciar segredos
