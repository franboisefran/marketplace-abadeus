const { prisma } = require('../lib/prisma');

// Mapa global para gerenciar conexões ativas de SSE por ID do usuário
// Permite que um usuário tenha múltiplas abas abertas
const clients = new Map();

/**
 * Envia um evento SSE para todas as conexões ativas de um usuário
 */
function sendEventToUser(userId, eventName, data) {
  const userConnections = clients.get(userId);
  if (userConnections && userConnections.length > 0) {
    userConnections.forEach(res => {
      try {
        res.write(`event: ${eventName}\n`);
        res.write(`data: ${JSON.stringify(data)}\n\n`);
      } catch (err) {
        console.error(`Erro ao enviar evento SSE para o usuário ${userId}:`, err);
      }
    });
  }
}

const ChatController = {
  /**
   * Estabelece fluxo Server-Sent Events (SSE) para comunicação em tempo real
   */
  async stream(req, res) {
    const userId = req.userId;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    // Registra a nova conexão do usuário
    if (!clients.has(userId)) {
      clients.set(userId, []);
    }
    clients.get(userId).push(res);

    // Envia keep-alive inicial para evitar timeouts
    res.write(':keep-alive\n\n');

    // Intervalo de keep-alive a cada 30 segundos
    const keepAliveInterval = setInterval(() => {
      try {
        res.write(':keep-alive\n\n');
      } catch (err) {
        clearInterval(keepAliveInterval);
      }
    }, 30000);

    // Limpa recursos quando o cliente desconectar
    req.on('close', () => {
      clearInterval(keepAliveInterval);
      const userConnections = clients.get(userId) || [];
      const index = userConnections.indexOf(res);
      if (index !== -1) {
        userConnections.splice(index, 1);
      }
      if (userConnections.length === 0) {
        clients.delete(userId);
      }
      res.end();
    });
  },

  /**
   * Localiza uma conversa existente ou cria uma nova
   */
  async createConversation(req, res) {
    try {
      const clientId = req.userId;
      const { merchantId, productId, storeId } = req.body;

      if (!merchantId) {
        return res.status(400).json({ error: 'merchantId é obrigatório!' });
      }

      if (clientId === parseInt(merchantId)) {
        return res.status(400).json({ error: 'Você não pode iniciar uma conversa consigo mesmo!' });
      }

      const pId = productId ? parseInt(productId) : null;
      const sId = storeId ? parseInt(storeId) : null;
      const mId = parseInt(merchantId);

      // Procura conversa existente
      let conversation = await prisma.conversation.findFirst({
        where: {
          clientId,
          merchantId: mId,
          productId: pId,
          storeId: sId
        },
        include: {
          product: true,
          store: true,
          client: { select: { id: true, name: true, email: true, avatarUrl: true } },
          merchant: { select: { id: true, name: true, email: true, avatarUrl: true } }
        }
      });

      // Se não existir, cria uma nova
      if (!conversation) {
        conversation = await prisma.conversation.create({
          data: {
            clientId,
            merchantId: mId,
            productId: pId,
            storeId: sId,
            status: 'ACTIVE'
          },
          include: {
            product: true,
            store: true,
            client: { select: { id: true, name: true, email: true, avatarUrl: true } },
            merchant: { select: { id: true, name: true, email: true, avatarUrl: true } }
          }
        });
      }

      return res.status(200).json(conversation);
    } catch (error) {
      console.error('Erro ao iniciar conversa:', error);
      return res.status(500).json({ error: 'Erro ao iniciar conversa. Tente novamente mais tarde!' });
    }
  },

  /**
   * Obtém todas as conversas do usuário logado
   */
  async getConversations(req, res) {
    try {
      const userId = req.userId;
      const role = req.userRole;

      let conversations = [];

      if (role === 'CLIENT') {
        conversations = await prisma.conversation.findMany({
          where: { clientId: userId },
          include: {
            product: true,
            store: true,
            merchant: {
              select: { id: true, name: true, email: true, avatarUrl: true }
            }
          },
          orderBy: { updatedAt: 'desc' }
        });
      } else if (role === 'MERCHANT') {
        conversations = await prisma.conversation.findMany({
          where: { merchantId: userId },
          include: {
            product: true,
            store: true,
            client: {
              select: { id: true, name: true, email: true, avatarUrl: true }
            }
          },
          orderBy: { updatedAt: 'desc' }
        });
      }

      return res.status(200).json(conversations);
    } catch (error) {
      console.error('Erro ao buscar conversas:', error);
      return res.status(500).json({ error: 'Erro ao listar conversas. Tente novamente mais tarde!' });
    }
  },

  /**
   * Obtém as mensagens de uma conversa específica e marca as pendentes como lidas
   */
  async getMessages(req, res) {
    try {
      const userId = req.userId;
      const conversationId = parseInt(req.params.id);

      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId }
      });

      if (!conversation) {
        return res.status(404).json({ error: 'Conversa não encontrada!' });
      }

      // Garante que o usuário logado pertence à conversa
      if (conversation.clientId !== userId && conversation.merchantId !== userId) {
        return res.status(403).json({ error: 'Você não tem permissão para acessar esta conversa!' });
      }

      // Busca mensagens
      const messages = await prisma.message.findMany({
        where: { conversationId },
        include: {
          attachments: true,
          sender: { select: { id: true, name: true } }
        },
        orderBy: { createdAt: 'asc' }
      });

      // Marca mensagens do outro remetente nesta conversa como lidas
      await prisma.message.updateMany({
        where: {
          conversationId,
          senderId: { not: userId },
          isRead: false
        },
        data: {
          isRead: true,
          readAt: new Date()
        }
      });

      return res.status(200).json(messages);
    } catch (error) {
      console.error('Erro ao buscar mensagens da conversa:', error);
      return res.status(500).json({ error: 'Erro ao carregar mensagens. Tente novamente mais tarde!' });
    }
  },

  /**
   * Envia uma mensagem em uma conversa ativa e notifica o outro usuário em tempo real
   */
  async sendMessage(req, res) {
    try {
      const userId = req.userId;
      const conversationId = parseInt(req.params.id);
      const { text, type, offerAmount } = req.body;

      if (!text || text.trim() === '') {
        return res.status(400).json({ error: 'O conteúdo da mensagem não pode ser vazio!' });
      }

      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
        include: {
          client: { select: { id: true, name: true } },
          merchant: { select: { id: true, name: true } }
        }
      });

      if (!conversation) {
        return res.status(404).json({ error: 'Conversa não encontrada!' });
      }

      // Garante que o usuário pertence à conversa
      if (conversation.clientId !== userId && conversation.merchantId !== userId) {
        return res.status(403).json({ error: 'Você não tem permissão para enviar mensagens nesta conversa!' });
      }

      const messageType = type || 'TEXT';
      const mAmount = offerAmount ? parseFloat(offerAmount) : null;
      const mStatus = offerAmount ? 'PENDING' : null;

      // Cria a nova mensagem
      const message = await prisma.message.create({
        data: {
          conversationId,
          senderId: userId,
          type: messageType,
          text,
          offerAmount: mAmount,
          offerStatus: mStatus
        },
        include: {
          sender: { select: { id: true, name: true } }
        }
      });

      // Atualiza os metadados da conversa
      const now = new Date();
      await prisma.conversation.update({
        where: { id: conversationId },
        data: {
          lastMessageText: text,
          lastMessageAt: now
        }
      });

      // Determina o destinatário
      const recipientId = (userId === conversation.clientId) ? conversation.merchantId : conversation.clientId;
      const senderName = (userId === conversation.clientId) ? conversation.client.name : conversation.merchant.name;

      // Envia notificação em tempo real via SSE para o destinatário
      sendEventToUser(recipientId, 'message', {
        message,
        conversationId
      });

      // Envia uma notificação Toast no evento 'notification'
      sendEventToUser(recipientId, 'notification', {
        type: 'NEW_MESSAGE',
        text,
        senderName,
        conversationId
      });

      return res.status(201).json(message);
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      return res.status(500).json({ error: 'Erro ao enviar mensagem. Tente novamente mais tarde!' });
    }
  },

  /**
   * Processa a aceitação ou rejeição de uma oferta/contra-oferta
   */
  async handleOfferAction(req, res) {
    try {
      const userId = req.userId;
      const messageId = parseInt(req.params.id);
      const { action } = req.body; // 'ACCEPT' ou 'REJECT'

      if (!action || !['ACCEPT', 'REJECT'].includes(action)) {
        return res.status(400).json({ error: 'Ação inválida!' });
      }

      const message = await prisma.message.findUnique({
        where: { id: messageId },
        include: {
          conversation: {
            include: {
              client: { select: { id: true, name: true } },
              merchant: { select: { id: true, name: true } }
            }
          }
        }
      });

      if (!message || (message.type !== 'OFFER' && message.type !== 'COUNTER_OFFER')) {
        return res.status(404).json({ error: 'Oferta não encontrada!' });
      }

      const conversation = message.conversation;

      // Segurança: Apenas quem RECEBEU a oferta pode responder
      if (message.senderId === userId) {
        return res.status(403).json({ error: 'Você não pode responder à sua própria oferta!' });
      }

      if (conversation.clientId !== userId && conversation.merchantId !== userId) {
        return res.status(403).json({ error: 'Você não faz parte desta conversa!' });
      }

      const newStatus = action === 'ACCEPT' ? 'ACCEPTED' : 'REJECTED';

      // Atualiza o status da oferta original
      const updatedMessage = await prisma.message.update({
        where: { id: messageId },
        data: { offerStatus: newStatus },
        include: { sender: { select: { id: true, name: true } } }
      });

      // Cria mensagem de sistema informando a resposta
      const respondentName = userId === conversation.clientId ? conversation.client.name : conversation.merchant.name;
      const actionText = action === 'ACCEPT' ? 'aceitou' : 'recusou';
      const formattedAmount = message.offerAmount.toFixed(2).replace('.', ',');
      const systemText = `[SISTEMA] ${respondentName} ${actionText} a oferta de R$ ${formattedAmount}.`;

      const systemMessage = await prisma.message.create({
        data: {
          conversationId: conversation.id,
          senderId: userId,
          type: 'SYSTEM',
          text: systemText
        },
        include: { sender: { select: { id: true, name: true } } }
      });

      // Atualiza metadados da conversa
      const now = new Date();
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: {
          lastMessageText: systemText,
          lastMessageAt: now
        }
      });

      // Notifica o outro usuário via SSE
      const recipientId = (userId === conversation.clientId) ? conversation.merchantId : conversation.clientId;

      // Envia atualização da oferta original (para atualizar o card)
      sendEventToUser(recipientId, 'message', {
        message: updatedMessage,
        conversationId: conversation.id
      });

      // Envia a mensagem do sistema
      sendEventToUser(recipientId, 'message', {
        message: systemMessage,
        conversationId: conversation.id
      });

      // Envia notificação toast
      sendEventToUser(recipientId, 'notification', {
        type: 'OFFER_STATUS',
        text: systemText,
        senderName: respondentName,
        conversationId: conversation.id
      });

      return res.status(200).json({ updatedMessage, systemMessage });
    } catch (error) {
      console.error('Erro ao processar ação de oferta:', error);
      return res.status(500).json({ error: 'Erro ao processar oferta. Tente novamente mais tarde!' });
    }
  },

  /**
   * Envia uma contra-proposta
   */
  async sendCounterOffer(req, res) {
    try {
      const userId = req.userId;
      const conversationId = parseInt(req.params.id);
      const { amount, originalMessageId } = req.body;

      if (!amount || isNaN(parseFloat(amount))) {
        return res.status(400).json({ error: 'Valor da contra-proposta é inválido!' });
      }

      if (!originalMessageId) {
        return res.status(400).json({ error: 'ID da oferta original é obrigatório!' });
      }

      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
        include: {
          client: { select: { id: true, name: true } },
          merchant: { select: { id: true, name: true } }
        }
      });

      if (!conversation) {
        return res.status(404).json({ error: 'Conversa não encontrada!' });
      }

      if (conversation.clientId !== userId && conversation.merchantId !== userId) {
        return res.status(403).json({ error: 'Você não faz parte desta conversa!' });
      }

      const originalMessage = await prisma.message.findUnique({
        where: { id: parseInt(originalMessageId) }
      });

      if (!originalMessage || (originalMessage.type !== 'OFFER' && originalMessage.type !== 'COUNTER_OFFER')) {
        return res.status(404).json({ error: 'Oferta original não encontrada!' });
      }

      // Atualiza a oferta original para COUNTERED (Contra-ofertada)
      const updatedOriginalMessage = await prisma.message.update({
        where: { id: originalMessage.id },
        data: { offerStatus: 'COUNTERED' },
        include: { sender: { select: { id: true, name: true } } }
      });

      const formattedAmount = parseFloat(amount).toFixed(2).replace('.', ',');
      const counterText = `Contra-proposta enviada: R$ ${formattedAmount}`;

      // Cria a mensagem de COUNTER_OFFER
      const counterMessage = await prisma.message.create({
        data: {
          conversationId,
          senderId: userId,
          type: 'COUNTER_OFFER',
          text: counterText,
          offerAmount: parseFloat(amount),
          offerStatus: 'PENDING'
        },
        include: { sender: { select: { id: true, name: true } } }
      });

      // Atualiza metadados da conversa
      const now = new Date();
      await prisma.conversation.update({
        where: { id: conversationId },
        data: {
          lastMessageText: counterText,
          lastMessageAt: now
        }
      });

      // Determina destinatário
      const recipientId = (userId === conversation.clientId) ? conversation.merchantId : conversation.clientId;
      const senderName = (userId === conversation.clientId) ? conversation.client.name : conversation.merchant.name;

      // Notifica o destinatário via SSE
      // 1. Atualização da proposta original
      sendEventToUser(recipientId, 'message', {
        message: updatedOriginalMessage,
        conversationId
      });

      // 2. Nova contra-proposta
      sendEventToUser(recipientId, 'message', {
        message: counterMessage,
        conversationId
      });

      // 3. Notificação Toast
      sendEventToUser(recipientId, 'notification', {
        type: 'NEW_MESSAGE',
        text: counterText,
        senderName,
        conversationId
      });

      return res.status(201).json(counterMessage);
    } catch (error) {
      console.error('Erro ao enviar contra-oferta:', error);
      return res.status(500).json({ error: 'Erro ao enviar contra-oferta. Tente novamente mais tarde!' });
    }
  }
};

module.exports = ChatController;
