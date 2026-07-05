const { prisma } = require('../lib/prisma');

const StoreController = {
  async setupStore(req, res) {
    try {
      const { 
        name, description, category, phone, address, 
        existingLogoUrl, existingBannerUrl, instagram, productionTime, businessHours 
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
          logoUrl, bannerUrl, instagram, productionTime, businessHours
        },
        create: {
          name, description, category, phone, address,
          logoUrl, bannerUrl, instagram, productionTime, businessHours,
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
      const store = await prisma.store.findUnique({ where: { merchantId: merchantId } });
      return res.status(200).json(store || {});
    } catch (error) {
      console.error('Erro ao buscar loja:', error);
      return res.status(500).json({ error: 'Erro interno ao buscar dados da loja. Tente novamente mais tarde!' });
    }
  }
};

module.exports = StoreController;