const { prisma } = require('../lib/prisma');

const MerchantController = {

  async getDashboard(req, res) {
    try {
      const merchantId = parseInt(req.userId, 10); 

      const activeProducts = await prisma.product.count({ 
        where: { merchantId, status: 'ACTIVE' } 
      });

      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      
      const todayOrders = await prisma.order.count({
        where: { items: { some: { product: { merchantId } } }, createdAt: { gte: startOfDay } }
      });

      const recentOrdersRaw = await prisma.order.findMany({
        where: { items: { some: { product: { merchantId } } } },
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true } } },
        take: 5
      });

      const recentOrders = recentOrdersRaw.map(order => ({
        id: `#${order.id}`,
        customerName: order.user?.name || 'Anônimo',
        totalAmount: `R$ ${order.total.toFixed(2).replace('.', ',')}`,
        status: order.status,
        createdAt: new Intl.DateTimeFormat('pt-BR', { 
          day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' 
        }).format(order.createdAt)
      }));

      return res.status(200).json({
        metrics: {
          activeProducts,
          todayOrders,
          averageRating: 5.0, 
          storeVisits: 0      
        },
        orders: recentOrders
      });

    } catch (error) {
      console.error('Erro no dashboard do lojista:', error);
      return res.status(500).json({ error: 'Erro interno ao carregar métricas' });
    }
  },

  async getSalesStats(req, res) {
    try {
      const merchantId = parseInt(req.userId, 10);
      
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const orders = await prisma.order.findMany({
        where: { 
          items: { some: { product: { merchantId } } }, 
          createdAt: { gte: sevenDaysAgo } 
        },
        select: { createdAt: true, total: true }
      });

      const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
      const salesMap = {};
      
      orders.forEach(order => {
        const dayName = days[new Date(order.createdAt).getDay()];
        salesMap[dayName] = (salesMap[dayName] || 0) + order.total;
      });

      const formattedData = days.map(day => ({
        name: day,
        vendas: salesMap[day] || 0
      }));

      return res.status(200).json(formattedData);
      
    } catch (error) {
      console.error('Erro ao gerar stats do gráfico:', error);
      return res.status(500).json({ error: 'Erro ao gerar dados do gráfico' });
    }
  },

  async updateOrderStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const merchantId = parseInt(req.userId, 10);

      const order = await prisma.order.updateMany({
        where: { 
          id: parseInt(id, 10), 
          items: { some: { product: { merchantId } } } 
        },
        data: { status }
      });

      if (order.count === 0) return res.status(404).json({ error: 'Pedido não encontrado' });

      return res.status(200).json({ message: 'Status atualizado' });
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      return res.status(500).json({ error: 'Erro ao atualizar pedido' });
    }
  }
};

module.exports = MerchantController;