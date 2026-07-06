const { prisma } = require('../lib/prisma');

class HomeController {
  async index(req, res) {
    try {
      // 1. Busca os últimos 8 produtos ativos (Novidades)
      const latestProducts = await prisma.product.findMany({
        where: { status: 'ACTIVE', stock: { gt: 0 } },
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          merchant: { include: { store: true } }
        }
      });

      // 2. NOVO: Busca até 8 produtos que estejam em oferta (Ofertas do Dia)
      const promotionalProducts = await prisma.product.findMany({
        where: { 
          status: 'ACTIVE', 
          stock: { gt: 0 },
          discountPrice: { gt: 0 }
        },
        take: 8,
        orderBy: { updatedAt: 'desc' },
        include: {
          merchant: { include: { store: true } }
        }
      });

      // 3. Busca 4 lojas em destaque
      const featuredStores = await prisma.store.findMany({
        take: 4,
        orderBy: { visits: 'desc' }
      });

      // Retorna as 3 listas separadas
      return res.json({ 
        products: latestProducts, 
        promotionalProducts: promotionalProducts,
        stores: featuredStores 
      });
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
          merchant: { select: { name: true } }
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
          merchant: { include: { store: true } }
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

      const store = await prisma.store.findUnique({
        where: { id: parseInt(id, 10) },
        include: {
          merchant: {
            select: {
              products: { where: { status: 'ACTIVE' } }
            }
          }
        }
      });

      if (!store) return res.status(404).json({ error: 'Loja não encontrada' });

      await prisma.store.update({
        where: { id: parseInt(id, 10) },
        data: { visits: { increment: 1 } }
      });

      return res.status(200).json(store);
    } catch (error) {
      console.error('Erro ao buscar detalhes da loja:', error);
      return res.status(500).json({ error: 'Erro interno ao carregar dados da loja. Tente novamente mais tarde!' });
    }
  }
}

module.exports = new HomeController();