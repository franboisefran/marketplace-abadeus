const { prisma } = require('../lib/prisma');

const MerchantController = {

  async getDashboard(req, res) {
    try {
      const merchantId = req.userId; 

      // Busca a loja do lojista primeiro para sabermos o ID dela e o número de visitas
      const store = await prisma.store.findUnique({
        where: { merchantId }
      });

      // Se o lojista ainda não configurou a loja, definimos valores padrão
      const storeId = store ? store.id : 0;
      const storeVisits = store ? store.visits : 0;

      // ==========================================
      // 1. MÉTRICAS PRINCIPAIS (Cards Superiores)
      // ==========================================
      const activeProducts = await prisma.product.count({ 
        where: { merchantId, status: 'ACTIVE' } 
      });

      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      
      const todayOrders = await prisma.order.count({
        where: { 
          items: { some: { product: { merchantId } } },
          createdAt: { gte: startOfDay } 
        }
      });

      // CALCULA A MÉDIA REAL DE ESTRELAS DO BANCO
      const reviewStats = await prisma.storeReview.aggregate({
        where: { storeId: storeId },
        _avg: { rating: true }
      });
      // Se não houver avaliações, define como 0.0
      const averageRating = reviewStats._avg.rating 
        ? Number(reviewStats._avg.rating.toFixed(1)) 
        : 0.0;

      // ==========================================
      // 2. ÚLTIMOS PEDIDOS (Tabela)
      // ==========================================
      const recentOrdersRaw = await prisma.order.findMany({
        where: { items: { some: { product: { merchantId } } } },
        orderBy: { createdAt: 'desc' },
        take: 5
      });

      const recentOrders = recentOrdersRaw.map(order => ({
        id: `#${order.id}`,
        customerName: order.customerName || 'Cliente',
        totalAmount: `R$ ${Number(order.totalAmount || 0).toFixed(2).replace('.', ',')}`,
        status: order.status,
        createdAt: new Intl.DateTimeFormat('pt-BR', { 
          day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' 
        }).format(order.createdAt)
      }));

      // ==========================================
      // 3. AVISOS E ATENÇÃO (Cards de Estoque/Pendentes)
      // ==========================================
      const lowStock = await prisma.product.findMany({
        where: { merchantId, stock: { lt: 5 } },
        select: { id: true, name: true, stock: true }
      });

      const pendingOrdersCount = await prisma.order.count({
        where: { 
          status: 'PENDING',
          items: { some: { product: { merchantId } } }
        }
      });

      // ==========================================
      // 4. TIMELINE DE ATIVIDADES
      // ==========================================
      const recentProducts = await prisma.product.findMany({
        where: { merchantId },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        select: { id: true, name: true, createdAt: true, updatedAt: true }
      });

      const timelineData = [
        ...recentOrdersRaw.map(order => ({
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

      // ==========================================
      // 5. GRÁFICO DE VENDAS (Últimos 7 dias)
      // ==========================================
      const salesChart = [];
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const weeklyItems = await prisma.orderItem.findMany({
        where: {
          product: { merchantId },
          order: { createdAt: { gte: sevenDaysAgo } }
        },
        select: { price: true, quantity: true, order: { select: { createdAt: true } } }
      });

      for (let i = 0; i < 7; i++) {
        const date = new Date(sevenDaysAgo);
        date.setDate(date.getDate() + i);
        const dateString = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        
        const dailyTotal = weeklyItems
          .filter(item => new Date(item.order.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) === dateString)
          .reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);

        salesChart.push({ name: dateString, vendas: dailyTotal });
      }

      // RETORNO COM DADOS REAIS
      return res.status(200).json({
        metrics: {
          activeProducts,
          todayOrders,
          averageRating, // Nota real calculada!
          storeVisits     // Visitas reais vindas do banco!
        },
        orders: recentOrders,
        lowStock,
        pendingOrdersCount,
        recentActivities,
        salesChart
      });

    } catch (error) {
      console.error('Erro no dashboard do lojista:', error);
      return res.status(500).json({ error: 'Erro interno ao carregar métricas' });
    }
  },

  // Suas outras funções continuam intocadas aqui embaixo:
  async getSalesStats(req, res) {
    try {
      const merchantId = req.userId;
      
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const orders = await prisma.order.findMany({
        where: { 
          items: { some: { product: { merchantId } } },
          createdAt: { gte: sevenDaysAgo } 
        },
        select: { createdAt: true, totalAmount: true }
      });

      const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
      const salesMap = {};
      
      orders.forEach(order => {
        const dayName = days[new Date(order.createdAt).getDay()];
        salesMap[dayName] = (salesMap[dayName] || 0) + Number(order.totalAmount);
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
      const merchantId = req.userId;

      // Primeiro verifica se o pedido tem itens dessa loja
      const order = await prisma.order.findFirst({
        where: { id: parseInt(id, 10), items: { some: { product: { merchantId } } } }
      });

      if (!order) return res.status(404).json({ error: 'Pedido não encontrado ou sem permissão' });

      await prisma.order.update({
        where: { id: parseInt(id, 10) },
        data: { status }
      });

      return res.status(200).json({ message: 'Status atualizado' });
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      return res.status(500).json({ error: 'Erro ao atualizar pedido' });
    }
  }
};

module.exports = MerchantController;