const prisma = require('../models/User');

const ProductController = {
  async create(req, res) {
    try {
      const { name, description, price, stock } = req.body;
      const merchantId = parseInt(req.userId, 10);

      const product = await prisma.product.create({
        data: {
          name,
          description,
          price: parseFloat(price),
          stock: parseInt(stock, 10),
          merchantId
        }
      });

      return res.status(201).json(product);
    } catch (error) {
      console.error('Erro ao cadastrar produto:', error);
      return res.status(500).json({ error: 'Erro interno ao salvar o produto' });
    }
  },

  async index(req, res) {
    try {
      const merchantId = parseInt(req.userId, 10);
      
      const products = await prisma.product.findMany({
        where: { merchantId },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json(products);
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      return res.status(500).json({ error: 'Erro interno ao listar os produtos' });
    }
  }
};

module.exports = ProductController;