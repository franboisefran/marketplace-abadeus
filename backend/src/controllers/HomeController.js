const { prisma } = require('../lib/prisma'); // Verifique se o caminho para o seu arquivo prisma está correto

class HomeController {
  async index(req, res) {
    try {
      // 1. Busca os últimos 8 produtos ativos
      const latestProducts = await prisma.product.findMany({
        where: { status: 'ACTIVE', stock: { gt: 0 } },
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          merchant: {
            include: { store: true }
          }
        }
      });

      // 2. Busca 4 lojas em destaque
      const featuredStores = await prisma.store.findMany({
        take: 4,
        orderBy: { createdAt: 'desc' }
      });

      return res.json({ products: latestProducts, stores: featuredStores });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao carregar a home' });
    }
  }

  async listStores(req, res) {
    try {
      const stores = await prisma.store.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          merchant: {
            select: { name: true } // Traz o nome do lojista junto, por segurança
          }
        }
      });
      return res.json(stores);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao buscar as lojas' });
    }
  }

  async getProductDetails(req, res) {
    try {
      const { id } = req.params;
      
      const product = await prisma.product.findUnique({
        where: { id: Number(id) },
        include: {
          merchant: {
            include: { store: true } // Trazemos a loja para mostrar quem vende
          }
        }
      });

      if (!product) {
        return res.status(404).json({ error: 'Produto não encontrado' });
      }

      return res.json(product);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao buscar detalhes do produto' });
    }
  }

  async getStoreDetails(req, res) {
    try {
      const { id } = req.params;

      // ---> ADICIONE ESTE BLOCO AQUI PARA CONTAR A VISITA MÁGICA <---
      await prisma.store.update({
        where: { id: parseInt(id, 10) },
        data: { 
          visits: { increment: 1 } 
        }
      });

      // O resto do seu código que busca os dados da loja continua normal abaixo...
      const store = await prisma.store.findUnique({
        where: { id: parseInt(id, 10) },
        include: {
          merchant: {
            select: {
              products: {
                where: { status: 'ACTIVE' }
              }
            }
          }
        }
      });

      if (!store) return res.status(404).json({ error: 'Loja não encontrada' });
      return res.status(200).json(store);

    } catch (error) {
      console.error('Erro ao buscar detalhes da loja:', error);
      return res.status(500).json({ error: 'Erro interno ao carregar dados da loja' });
    }
  }
}

module.exports = new HomeController();