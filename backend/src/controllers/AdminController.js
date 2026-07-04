const { prisma } = require('../lib/prisma');

const AdminController = {
  // GET /api/admin/dashboard - Estatisticas gerais
  async getDashboardStats(req, res) {
    try {
      const [totalUsers, totalStores, totalProducts, totalOrders] = await Promise.all([
        prisma.user.count(),
        prisma.store.count(),
        prisma.product.count(),
        prisma.order.count()
      ]);

      const recentStores = await prisma.store.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          merchant: { select: { name: true, email: true } }
        }
      });

      return res.status(200).json({
        stats: {
          totalUsers,
          totalStores,
          totalProducts,
          totalOrders
        },
        recentStores
      });
    } catch (error) {
      console.error('Erro ao buscar stats do admin:', error);
      return res.status(500).json({ error: 'Erro interno ao buscar estatisticas' });
    }
  },

  // GET /api/admin/clients - Listar apenas clientes (role CLIENT)
  async listClients(req, res) {
    try {
      const clients = await prisma.user.findMany({
        where: { role: 'CLIENT' },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatarUrl: true,
          createdAt: true,
          _count: {
            select: { orders: true }
          }
        }
      });

      return res.status(200).json({ clients });
    } catch (error) {
      console.error('Erro ao listar clientes:', error);
      return res.status(500).json({ error: 'Erro interno ao listar clientes' });
    }
  },

  // GET /api/admin/clients/:id - Detalhes de um cliente
  async getClientDetails(req, res) {
    try {
      const { id } = req.params;

      const client = await prisma.user.findUnique({
        where: { id: parseInt(id) },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          avatarUrl: true,
          createdAt: true,
          addresses: true,
          orders: {
            orderBy: { createdAt: 'desc' },
            take: 20,
            include: {
              items: {
                include: {
                  product: { select: { name: true } }
                }
              }
            }
          }
        }
      });

      if (!client) {
        return res.status(404).json({ error: 'Cliente nao encontrado' });
      }

      return res.status(200).json({ client });
    } catch (error) {
      console.error('Erro ao buscar detalhes do cliente:', error);
      return res.status(500).json({ error: 'Erro interno ao buscar detalhes do cliente' });
    }
  },

  // GET /api/admin/stores - Listar todas as lojas
  async listStores(req, res) {
    try {
      const stores = await prisma.store.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          merchant: { select: { name: true, email: true } }
        }
      });

      return res.status(200).json({ stores });
    } catch (error) {
      console.error('Erro ao listar lojas:', error);
      return res.status(500).json({ error: 'Erro interno ao listar lojas' });
    }
  },

  // GET /api/admin/stores/:id - Detalhes de uma loja com produtos e pedidos
  async getStoreDetails(req, res) {
    try {
      const { id } = req.params;

      const store = await prisma.store.findUnique({
        where: { id: parseInt(id) },
        include: {
          merchant: { select: { name: true, email: true } }
        }
      });

      if (!store) {
        return res.status(404).json({ error: 'Loja nao encontrada' });
      }

      // Buscar produtos do lojista desta loja
      const products = await prisma.product.findMany({
        where: { merchantId: store.merchantId },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          price: true,
          stock: true,
          status: true,
          imageUrl: true
        }
      });

      // Buscar pedidos que contem produtos deste lojista
      const orders = await prisma.order.findMany({
        where: {
          items: {
            some: {
              product: { merchantId: store.merchantId }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: {
          user: { select: { name: true } }
        }
      });

      return res.status(200).json({
        store: {
          ...store,
          products,
          orders
        }
      });
    } catch (error) {
      console.error('Erro ao buscar detalhes da loja:', error);
      return res.status(500).json({ error: 'Erro interno ao buscar detalhes da loja' });
    }
  },

  // GET /api/admin/orders - Listar todos os pedidos
  async listOrders(req, res) {
    try {
      const orders = await prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } }
        }
      });

      return res.status(200).json({ orders });
    } catch (error) {
      console.error('Erro ao listar pedidos:', error);
      return res.status(500).json({ error: 'Erro interno ao listar pedidos' });
    }
  },

  // GET /api/admin/orders/:id - Detalhes de um pedido
  async getOrderDetails(req, res) {
    try {
      const { id } = req.params;

      const order = await prisma.order.findUnique({
        where: { id: parseInt(id) },
        include: {
          user: { select: { name: true, email: true, phone: true } },
          items: {
            include: {
              product: {
                select: {
                  name: true,
                  merchantId: true,
                  imageUrl: true,
                  merchant: {
                    select: {
                      name: true,
                      store: { select: { name: true } }
                    }
                  }
                }
              }
            }
          }
        }
      });

      if (!order) {
        return res.status(404).json({ error: 'Pedido nao encontrado' });
      }

      return res.status(200).json({ order });
    } catch (error) {
      console.error('Erro ao buscar detalhes do pedido:', error);
      return res.status(500).json({ error: 'Erro interno ao buscar detalhes do pedido' });
    }
  }
};

module.exports = AdminController;
