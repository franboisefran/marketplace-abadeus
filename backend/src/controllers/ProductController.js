const { prisma } = require('../lib/prisma');

const ProductController = {
  async create(req, res) {
    try {
      const { name, description, price, stock, status, discountPrice } = req.body;
      const merchantId = req.userId;

      if (!name || !price || !stock) {
        return res.status(400).json({ error: 'Os campos de nome, preço e estoque são obrigatórios!' });
      }

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

      const allowsOffers = req.body.allowsOffers === 'true' || req.body.allowsOffers === true;

      const product = await prisma.product.create({
        data: {
          name,
          description,
          price: parseFloat(price),
          stock: parseInt(stock, 10),
          status: status || 'ACTIVE',
          discountPrice: discountPrice ? parseFloat(discountPrice) : null,
          imageUrl,
          merchantId,
          allowsOffers,
        },
      });

      return res.status(201).json(product);
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      return res.status(500).json({ error: 'Erro ao criar produto. Tente novamente mais tarde!' });
    }
  },

  async index(req, res) {
    try {
      const merchantId = req.userId;
      const products = await prisma.product.findMany({
        where: { merchantId },
        orderBy: { createdAt: 'desc' },
      });
      return res.status(200).json({ products });
    } catch (error) {
      console.error('Erro ao listar produtos:', error);
      return res.status(500).json({ error: 'Erro ao listar produtos. Tente novamente mais tarde!' });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;

      const { name, description, price, stock, status, discountPrice, existingImageUrl } = req.body;
      const merchantId = req.userId;

      const product = await prisma.product.findFirst({
        where: { id: parseInt(id), merchantId },
      });

      if (!product) return res.status(404).json({ error: 'Produto não encontrado. Tente novamente mais tarde!' });

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : existingImageUrl;

      const allowsOffers = req.body.allowsOffers === 'true' || req.body.allowsOffers === true;

      const updatedProduct = await prisma.product.update({
        where: { id: parseInt(id) },
        data: {
          name,
          description,
          price: parseFloat(price),
          stock: parseInt(stock),
          imageUrl,
          allowsOffers,
          status: status || product.status,
          discountPrice: discountPrice ? parseFloat(discountPrice) : null,
          imageUrl,
        },
      });

      return res.status(200).json(updatedProduct);
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      return res.status(500).json({ error: 'Erro ao atualizar produto. Tente novamente mais tarde!' });
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;
      const merchantId = req.userId;

      const product = await prisma.product.findFirst({
        where: { id: parseInt(id), merchantId },
      });

      if (!product) return res.status(404).json({ error: 'Produto não encontrado. Tente novamente mais tarde!' });

      await prisma.product.delete({
        where: { id: parseInt(id) },
      });

      return res.status(204).send();
    } catch (error) {
      console.error('Erro ao excluir produto:', error);
      return res.status(500).json({ error: 'Erro ao excluir produto. Tente novamente mais tarde!' });
    }
  },
};

module.exports = ProductController;
