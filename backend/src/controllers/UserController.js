const { prisma } = require('../lib/prisma');

const UserController = {

  async getProfile(req, res) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        include: {
          addresses: {
            orderBy: { isDefault: 'desc' }
          }
        }
      });

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      const { password, ...userWithoutPassword } = user;
      return res.json(userWithoutPassword);
    } catch (error) {
      console.error('Erro ao buscar perfil:', error);
      return res.status(500).json({ error: 'Erro interno ao buscar perfil. Tente novamente mais tarde!' });
    }
  },

  async updateProfile(req, res) {
    try {
      const userId = req.userId;
      const { name, phone } = req.body;
      
      let updateData = { name, phone };

      if (req.file) {
        updateData.avatarUrl = `/uploads/${req.file.filename}`;
      }

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: updateData,
        include: { addresses: true }
      });

      const { password, ...userWithoutPassword } = updatedUser;
      return res.json(userWithoutPassword);
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      return res.status(500).json({ error: 'Erro interno ao atualizar perfil. Tente novamente mais tarde!' });
    }
  },

  async addAddress(req, res) {
    try {
      const userId = req.userId;

      const { title, street, number, neighborhood, city, state, zipCode, isDefault } = req.body;

      if (isDefault) {
        await prisma.address.updateMany({
          where: { userId: userId },
          data: { isDefault: false }
        });
      }

      const newAddress = await prisma.address.create({
        data: {
          title: title || 'Meu endereço',
          street,
          number,
          neighborhood,
          city,
          state,
          zipCode,
          isDefault: isDefault || false,
          userId
        }
      });

      return res.status(201).json(newAddress);
    } catch (error) {
      console.error('Erro ao adicionar endereço:', error);
      return res.status(500).json({ error: 'Erro ao salvar o novo endereço. Tente novamente!' });
    }
  },

  async updateAddress(req, res) {
    try {
      const { id } = req.params;

      const { title, street, number, neighborhood, city, state, zipCode, isDefault } = req.body;

      if (isDefault) {
        await prisma.address.updateMany({
          where: { userId: req.userId },
          data: { isDefault: false }
        });
      }

      const updatedAddress = await prisma.address.update({
        where: { id: parseInt(id) },
        data: { title, street, number, neighborhood, city, state, zipCode, isDefault }
      });

      return res.json(updatedAddress);
    } catch (error) {
      console.error('Erro ao atualizar endereço:', error);
      return res.status(500).json({ error: 'Erro ao atualizar o endereço. Tente novamente!' });
    }
  },

  async deleteAddress(req, res) {
    try {
      const { id } = req.params;
      await prisma.address.delete({
        where: { id: parseInt(id) }
      });
      return res.status(204).send();
    } catch (error) {
      console.error('Erro ao excluir endereço:', error);
      return res.status(500).json({ error: 'Erro ao excluir o endereço. Tente novamente!' });
    }
  }
};

module.exports = UserController;