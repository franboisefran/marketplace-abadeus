const { prisma } = require('../lib/prisma');

const DashboardController = {
  async getDashboardData(req, res) {
    try {
      const merchantId = req.userId; // Ou req.merchantId, dependendo da sua autenticação

      if (!merchantId) {
        return res.status(401).json({ error: 'Usuário não autenticado.' });
      }

      // 1. Alerta de Estoque Baixo
      const lowStock = await prisma.product.findMany({
        where: { 
          merchantId,
          stock: { lt: 5 } 
        },
        select: { id: true, name: true, stock: true }
      });

      // 2. Pedidos Pendentes (Filtra pedidos que têm pelo menos 1 produto desta loja)
      const pendingOrdersCount = await prisma.order.count({
        where: { 
          status: 'PENDING',
          items: {
            some: { product: { merchantId } }
          }
        }
      });

      // 3. Timeline de Atividades
      const recentOrders = await prisma.order.findMany({
        where: { 
          items: { some: { product: { merchantId } } }
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, createdAt: true }
      });

      const recentProducts = await prisma.product.findMany({
        where: { merchantId },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        select: { id: true, name: true, createdAt: true, updatedAt: true }
      });

      const timelineData = [
        ...recentOrders.map(order => ({
          id: `order-${order.id}`,
          type: 'sale',
          text: `Novo pedido recebido (#${order.id})`,
          date: order.createdAt
        })),
        ...recentProducts.map(product => {
          const isNew = product.createdAt.getTime() === product.updatedAt.getTime();
          return {
            id: `prod-${product.id}`,
            type: isNew ? 'create' : 'edit',
            text: isNew ? `Produto "${product.name}" criado` : `Produto "${product.name}" atualizado`,
            date: product.updatedAt
          };
        })
      ];

      timelineData.sort((a, b) => new Date(b.date) - new Date(a.date));
      const recentActivities = timelineData.slice(0, 5);

      // 4. GRÁFICO: Vendas dos últimos 7 dias (Cálculo preciso por item)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      // Busca os itens vendidos desta loja nos últimos 7 dias
      const weeklyItems = await prisma.orderItem.findMany({
        where: {
          product: { merchantId },
          order: { createdAt: { gte: sevenDaysAgo } }
        },
        select: {
          price: true,
          quantity: true,
          order: { select: { createdAt: true } }
        }
      });

      const salesChart = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date(sevenDaysAgo);
        date.setDate(date.getDate() + i);
        const dateString = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        
        // Soma (preço * quantidade) apenas dos itens vendidos naquele dia
        const dailyTotal = weeklyItems
          .filter(item => new Date(item.order.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) === dateString)
          .reduce((sum, item) => sum + (item.price * item.quantity), 0);

        salesChart.push({ name: dateString, vendas: dailyTotal });
      }

      return res.status(200).json({
        lowStock,
        pendingOrdersCount,
        recentActivities,
        salesChart
      });

    } catch (error) {
      console.error('Erro ao buscar dados do Dashboard:', error);
      return res.status(500).json({ error: 'Erro ao carregar os dados do painel.' });
    }
  }
};

module.exports = DashboardController;