const prisma = require('../models/User'); 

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
        where: { merchantId, createdAt: { gte: startOfDay } }
      });

      const recentOrdersRaw = await prisma.order.findMany({
        where: { merchantId },
        orderBy: { createdAt: 'desc' },
        take: 5
      });

      const recentOrders = recentOrdersRaw.map(order => ({
        id: `#${order.orderNumber}`,
        customerName: order.customerName,
        totalAmount: `R$ ${order.totalAmount.toFixed(2).replace('.', ',')}`,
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

  async updateOrderStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const merchantId = parseInt(req.userId, 10);

      const order = await prisma.order.updateMany({
        where: { id: parseInt(id, 10), merchantId },
        data: { status }
      });

      if (order.count === 0) return res.status(404).json({ error: 'Pedido não encontrado' });

      return res.status(200).json({ message: 'Status atualizado' });
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao atualizar pedido' });
    }
  }
};

module.exports = MerchantController;