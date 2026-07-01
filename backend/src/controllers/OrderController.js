const prisma = require('../models/User');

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
          total: merchantTotal,
          status: order.status,
          createdAt: order.createdAt,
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
      const userId = req.userId; // Pegamos o ID do cliente logado pelo token
      const { items } = req.body; // Esperamos um array: [{ productId: 1, quantity: 2 }]

      if (!items || items.length === 0) {
        return res.status(400).json({ error: 'O carrinho está vazio.' });
      }

      // O $transaction garante que ou tudo salva, ou nada salva. Segurança total!
      const order = await prisma.$transaction(async (tx) => {
        let total = 0;
        const orderItemsData = [];

        for (const item of items) {
          // 1. Busca o produto direto no banco de dados para garantir o preço real
          const product = await tx.product.findUnique({
            where: { id: item.productId }
          });

          if (!product) {
            throw new Error(`Produto ID ${item.productId} não encontrado.`);
          }
          if (product.status !== 'ACTIVE') {
            throw new Error(`O produto ${product.name} não está mais disponível.`);
          }
          if (product.stock < item.quantity) {
            throw new Error(`Estoque insuficiente para o produto: ${product.name}`);
          }

          // 2. Abate o estoque do produto
          await tx.product.update({
            where: { id: product.id },
            data: { stock: product.stock - item.quantity }
          });

          // 3. Calcula o total da compra e prepara os itens do pedido
          total += product.price * item.quantity;
          
          orderItemsData.push({
            productId: product.id,
            quantity: item.quantity,
            price: product.price // Gravamos o preço exato do momento da compra
          });
        }

        // 4. Cria o pedido e insere os itens atrelados a ele de uma vez só
        const newOrder = await tx.order.create({
          data: {
            userId,
            total,
            status: 'PENDING',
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
      // Se for um erro gerado por nós mesmos (ex: sem estoque), mandamos um aviso claro (400)
      if (error.message.includes('Estoque') || error.message.includes('não encontrado') || error.message.includes('disponível')) {
        return res.status(400).json({ error: error.message });
      }
      return res.status(500).json({ error: 'Erro interno ao processar a compra.' });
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
  }
};

module.exports = OrderController;