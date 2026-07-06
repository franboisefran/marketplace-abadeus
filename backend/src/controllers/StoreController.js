const { prisma } = require('../lib/prisma');

const StoreController = {

  // LOJISTA

  async setupStore(req, res) {
    try {
      const { 
        name, description, category, phone, address, 
        existingLogoUrl, existingBannerUrl, socialMedia, productionTime, businessHours, taxId,
      } = req.body;
      const merchantId = parseInt(req.userId, 10); 

      if (!name || !category || !phone || !address) {
        return res.status(400).json({ error: 'Todos os campos obrigatórios devem ser preenchidos!' });
      }

      const logoUrl = req.files && req.files['logo'] && req.files['logo'].length > 0
        ? `/uploads/${req.files['logo'][0].filename}` 
        : existingLogoUrl;
        
      const bannerUrl = req.files && req.files['banner'] && req.files['banner'].length > 0
        ? `/uploads/${req.files['banner'][0].filename}` 
        : existingBannerUrl;

      const store = await prisma.store.upsert({
        where: { merchantId: merchantId },
        update: {
          name, description, category, phone, address,
          logoUrl, bannerUrl, socialMedia, productionTime, businessHours, taxId,
        },
        create: {
          name, description, category, phone, address,
          logoUrl, bannerUrl, socialMedia, productionTime, businessHours, taxId,
          merchantId
        }
      });

      return res.status(200).json({ message: 'Loja configurada com sucesso!', store });
    } catch (error) {
      console.error('Erro ao configurar loja:', error);
      return res.status(500).json({ error: 'Erro interno ao salvar configurações da loja. Tente novamente mais tarde!' });
    }
  },

  async getStore(req, res) {
    try {
      const merchantId = parseInt(req.userId, 10);
      const role = req.userRole; 

      let store = await prisma.store.findUnique({ where: { merchantId: merchantId } });

      if (!store) return res.status(200).json({});

      if (role !== 'ADMIN' && store.merchantId !== req.userId) {
         delete store.taxId; 
      }

      return res.status(200).json(store);

    } catch (error) {
      console.error('Erro ao buscar loja:', error);
      return res.status(500).json({ error: 'Erro interno ao buscar dados da loja.' });
    }
  },

  // CLIENTE

  async addReview(req, res) {
    try {
      const { id } = req.params;
      const { rating, comment } = req.body;
      const userId = req.userId;

      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'A nota deve ser entre 1 e 5 estrelas' });
      }

      const existingReview = await prisma.storeReview.findFirst({
        where: { storeId: parseInt(id), userId: userId }
      });

      if (existingReview) {
        return res.status(400).json({ error: 'Você já avaliou esta loja!' });
      }

      const review = await prisma.storeReview.create({
        data: {
          rating: parseInt(rating),
          comment,
          storeId: parseInt(id),
          userId: userId
        },
        include: {
          user: {
            select: { name: true, avatarUrl: true }
          }
        }
      });

      return res.status(201).json({ message: 'Avaliação enviada com sucesso!', review });
    } catch (error) {
      console.error('Erro ao adicionar avaliação:', error);
      return res.status(500).json({ error: 'Erro ao enviar a sua avaliação. Tente novamente!' });
    }
  },

  async getStoreReviews(req, res) {
    try {
      const { id } = req.params;

      const reviews = await prisma.storeReview.findMany({
        where: { storeId: parseInt(id) },
        include: {
          user: {
            select: { name: true, avatarUrl: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      const totalReviews = reviews.length;
      const averageRating = totalReviews > 0 
        ? reviews.reduce((soma, review) => soma + review.rating, 0) / totalReviews 
        : 0;

      return res.status(200).json({
        reviews,
        totalReviews,
        averageRating: Number(averageRating.toFixed(1))
      });
    } catch (error) {
      console.error('Erro ao buscar avaliações da loja:', error);
      return res.status(500).json({ error: 'Erro ao carregar as avaliações. Tente novamente mais tarde!' });
    }
  }
};

module.exports = StoreController;