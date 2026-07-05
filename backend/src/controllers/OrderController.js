const { prisma } = require('../lib/prisma');

const OrderController = {

  async index(req, res) {
    try {
      const merchantId = req.userId;

      const orders = await prisma.order.findMany({
        where: {
          items: {
            some: {
              product: {
                merchantId: merchantId
              }
            }
          }
        },
        include: {
          user: true,
          items: {
            where: {
              product: {
                merchantId: merchantId
              }
            },
            include: {
              product: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      const formattedOrders = orders.map(order => {

        const merchantTotal = order.items.reduce((sum, item) => {
          return sum + (item.price * item.quantity);
        }, 0);

        return {
          id: order.id,
          customerName: order.user?.name || 'Cliente anônimo',
          customerEmail: order.user?.email || 'Sem e-mail',
          total: merchantTotal,
          status: order.status,
          createdAt: order.createdAt,
          address: order.address,
          items: order.items.map(item => ({
            id: item.id,
            name: item.product.name,
            quantity: item.quantity,
            price: item.price,
            imageUrl: item.product.imageUrl
          }))
       };
      });

      return res.status(200).json({ orders: formattedOrders });
    } catch (error) {
      console.error('Erro ao listar encomendas no controlador:', error);
      return res.status(500).json({ error: 'Erro interno ao procurar encomendas. Tente novamente mais tarde!' });
    }
  },

  async create(req, res) {
    try {
      const userId = req.userId;
      const { items, address } = req.body;

      if (!items || items.length === 0) {
        return res.status(400).json({ error: 'O carrinho está vazio' });
      }

      const order = await prisma.$transaction(async (tx) => {
        let total = 0;
        const orderItemsData = [];

        for (const item of items) {
          const product = await tx.product.findUnique({
            where: { id: item.productId }
          });

          if (!product) {
            throw new Error(`Produto ID ${item.productId} não encontrado`);
          }
          if (product.status !== 'ACTIVE') {
            throw new Error(`O produto ${product.name} não está mais disponível`);
          }
          if (product.stock < item.quantity) {
            throw new Error(`Estoque insuficiente para o produto: ${product.name}`);
          }

          await tx.product.update({
            where: { id: product.id },
            data: { stock: product.stock - item.quantity }
          });

          // Verificar se há uma proposta aceita para este produto e este cliente
          const acceptedOfferMessage = await tx.message.findFirst({
            where: {
              type: { in: ['OFFER', 'COUNTER_OFFER'] },
              offerStatus: 'ACCEPTED',
              conversation: {
                clientId: userId,
                productId: product.id
              }
            },
            orderBy: { createdAt: 'desc' }
          });

          const finalPrice = (acceptedOfferMessage && acceptedOfferMessage.offerAmount !== null)
            ? acceptedOfferMessage.offerAmount
            : (product.discountPrice || product.price);

          total += finalPrice * item.quantity;
          
          orderItemsData.push({
            productId: product.id,
            quantity: item.quantity,
            price: finalPrice
          });
        }

        const newOrder = await tx.order.create({
          data: {
            userId,
            total,
            status: 'PENDING',
            address,
            items: {
              create: orderItemsData
            }
          }
        });

        return newOrder;
      });

      return res.status(201).json({ message: 'Pedido realizado com sucesso!', order });
    } catch (error) {
      console.error('Erro no checkout:', error);
      
      if (error.message.includes('Estoque') || error.message.includes('não encontrado') || error.message.includes('disponível')) {
        return res.status(400).json({ error: error.message });
      }
      
      return res.status(500).json({ error: 'Erro interno ao processar a compra' });
    }
  },

  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const merchantId = req.userId;

      const orderExists = await prisma.order.findFirst({
        where: {
          id: parseInt(id),
          items: {
            some: {
              product: {
                merchantId: merchantId
              }
            }
          }
        }
      });

      if (!orderExists) {
        return res.status(404).json({ error: 'Encomenda não encontrada ou não pertence a esta loja' });
      }

      const updatedOrder = await prisma.order.update({
        where: { id: parseInt(id) },
        data: { status }
      });

      return res.status(200).json(updatedOrder);
    } catch (error) {
      console.error('Erro ao atualizar estado da encomenda:', error);
      return res.status(500).json({ error: 'Erro interno ao atualizar estado. Tente novamente mais tarde!' });
    }
  },

  async listMyOrders(req, res) {
    try {
      const userId = req.userId;

      const orders = await prisma.order.findMany({
        where: { userId: userId },
        include: {
          items: {
            include: {
              product: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json(orders);
    } catch (error) {
      console.error('Erro ao listar meus pedidos:', error);
      return res.status(500).json({ error: 'Erro ao buscar seu histórico' });
    }
  },

  async getOrderDetails(req, res) {
    try {
      const userId = req.userId;
      const { id } = req.params;

      const order = await prisma.order.findFirst({
        where: {
          id: parseInt(id),
          userId: userId
        },
        include: {
          items: {
            include: {
              product: true
            }
          }
        }
      });

      if (!order) {
        return res.status(404).json({ error: 'Pedido não encontrado' });
      }

      return res.status(200).json(order);
    } catch (error) {
      console.error('Erro ao buscar detalhes do pedido:', error);
      return res.status(500).json({ error: 'Erro interno ao buscar detalhes do pedido' });
    }
  },

  async processPayment(req, res) {
    try {
      const userId = req.userId;
      const { id } = req.params;
      const { paymentMethod, paymentStatus } = req.body;

      if (!['PIX', 'BOLETO', 'CREDIT_CARD'].includes(paymentMethod)) {
        return res.status(400).json({ error: 'Método de pagamento inválido' });
      }

      if (!['SUCCESS', 'FAILED'].includes(paymentStatus)) {
        return res.status(400).json({ error: 'Status de pagamento inválido' });
      }

      const order = await prisma.order.findFirst({
        where: {
          id: parseInt(id),
          userId: userId
        }
      });

      if (!order) {
        return res.status(404).json({ error: 'Pedido não encontrado' });
      }

      const updatedOrder = await prisma.order.update({
        where: { id: order.id },
        data: {
          status: paymentStatus === 'SUCCESS' ? 'PAID' : 'PENDING',
          paymentMethod,
          paymentStatus,
        }
      });

      return res.status(200).json({
        message: paymentStatus === 'SUCCESS' ? 'Pagamento processado com sucesso!' : 'Pagamento falhou',
        order: updatedOrder
      });
    } catch (error) {
      console.error('Erro ao processar pagamento:', error);
      return res.status(500).json({ error: 'Erro interno ao processar pagamento' });
    }
  },
};

module.exports = OrderController;