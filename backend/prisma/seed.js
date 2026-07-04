const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const connectionString = "postgresql://root:root@localhost:5432/marketplace?schema=public";
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function seed() {
  try {
    const adminEmail = 'admin@abadeus.com';

    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminEmail }
    });

    if (existingAdmin) {
      console.log('Usuario admin ja existe no banco!');
      console.log(`Email: ${adminEmail}`);
      console.log(`Role: ${existingAdmin.role}`);
    } else {
      const hashedPassword = await bcrypt.hash('admin123', 10);

      const admin = await prisma.user.create({
        data: {
          name: 'Administrador',
          email: adminEmail,
          password: hashedPassword,
          role: 'ADMIN'
        }
      });

      console.log('Usuario admin criado com sucesso!');
      console.log(`Email: ${admin.email}`);
      console.log(`Senha: admin123`);
      console.log(`Role: ${admin.role}`);
    }
  } catch (error) {
    console.error('Erro ao criar admin:', error);
  } finally {
    await prisma.$disconnect();
    await pool.end();
    process.exit(0);
  }
}

seed();
