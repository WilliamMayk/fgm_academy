import prisma from '../config/database.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

export const getAllMessages = async (filters = {}, pagination = {}) => {
  const {
    sender_email,
    recipient_email,
    is_read,
    message_type,
    search,
  } = filters;

  const { page = 1, limit = 10, sortBy = 'created_date', sortOrder = 'desc' } = pagination;

  const where = {};

  if (sender_email) where.sender_email = sender_email;
  if (recipient_email) where.recipient_email = recipient_email;
  if (is_read !== undefined) where.is_read = is_read === 'true' || is_read === true;
  if (message_type) where.message_type = message_type;
  if (search) {
    where.OR = [
      { subject: { contains: search, mode: 'insensitive' } },
      { content: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (page - 1) * limit;
  const orderBy = { [sortBy]: sortOrder };

  const [messages, total] = await Promise.all([
    prisma.message.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        parent_message: {
          select: {
            id: true,
            subject: true,
            sender_name: true,
          },
        },
      },
    }),
    prisma.message.count({ where }),
  ]);

  return {
    messages,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getMessageById = async (messageId) => {
  const message = await prisma.message.findUnique({
    where: { id: messageId },
    include: {
      parent_message: {
        select: {
          id: true,
          subject: true,
          content: true,
          sender_name: true,
          sender_email: true,
          created_date: true,
        },
      },
      replies: {
        select: {
          id: true,
          subject: true,
          sender_name: true,
          created_date: true,
        },
        orderBy: { created_date: 'asc' },
      },
    },
  });

  if (!message) {
    throw new NotFoundError('Message');
  }

  return message;
};

export const getInboxMessages = async (recipientEmail, filters = {}, pagination = {}) => {
  return getAllMessages(
    { ...filters, recipient_email: recipientEmail, message_type: 'inbox' },
    pagination
  );
};

export const getSentMessages = async (senderEmail, filters = {}, pagination = {}) => {
  return getAllMessages(
    { ...filters, sender_email: senderEmail, message_type: 'sent' },
    pagination
  );
};

export const getUnreadCount = async (recipientEmail) => {
  const count = await prisma.message.count({
    where: {
      recipient_email: recipientEmail,
      is_read: false,
      message_type: 'inbox',
    },
  });

  return count;
};

export const sendMessage = async (data, senderEmail, senderName) => {
  const messages = [];

  // Handle different recipient types
  if (data.recipient_type === 'admin_all') {
    // Get all admins
    const admins = await prisma.user.findMany({
      where: { role: 'admin' },
      select: { email: true, full_name: true },
    });

    for (const admin of admins) {
      // Create inbox message for recipient
      const inboxMsg = await prisma.message.create({
        data: {
          sender_name: senderName,
          sender_email: senderEmail,
          recipient_name: admin.full_name,
          recipient_email: admin.email,
          recipient_type: 'admin_all',
          subject: data.subject,
          content: data.content,
          message_type: 'inbox',
          parent_message_id: data.parent_message_id,
          created_by_id: data.user_id,
        },
      });
      messages.push(inboxMsg);

      // Create sent message for sender
      await prisma.message.create({
        data: {
          sender_name: senderName,
          sender_email: senderEmail,
          recipient_name: admin.full_name,
          recipient_email: admin.email,
          recipient_type: 'admin_all',
          subject: data.subject,
          content: data.content,
          message_type: 'sent',
          parent_message_id: data.parent_message_id,
          created_by_id: data.user_id,
        },
      });
    }
  } else {
    // Individual recipient
    const recipient = await prisma.user.findUnique({
      where: { email: data.recipient_email },
      select: { email: true, full_name: true },
    });

    if (!recipient) {
      throw new NotFoundError('Recipient');
    }

    // Create inbox message for recipient
    const inboxMsg = await prisma.message.create({
      data: {
        sender_name: senderName,
        sender_email: senderEmail,
        recipient_name: recipient.full_name,
        recipient_email: recipient.email,
        recipient_type: 'individual',
        subject: data.subject,
        content: data.content,
        message_type: 'inbox',
        parent_message_id: data.parent_message_id,
        created_by_id: data.user_id,
      },
    });
    messages.push(inboxMsg);

    // Create sent message for sender
    await prisma.message.create({
      data: {
        sender_name: senderName,
        sender_email: senderEmail,
        recipient_name: recipient.full_name,
        recipient_email: recipient.email,
        recipient_type: 'individual',
        subject: data.subject,
        content: data.content,
        message_type: 'sent',
        parent_message_id: data.parent_message_id,
        created_by_id: data.user_id,
      },
    });
  }

  return messages;
};

export const markAsRead = async (messageId, recipientEmail) => {
  const message = await prisma.message.findUnique({
    where: { id: messageId },
  });

  if (!message) {
    throw new NotFoundError('Message');
  }

  if (message.recipient_email !== recipientEmail) {
    throw new ValidationError('You can only mark your own messages as read');
  }

  const updatedMessage = await prisma.message.update({
    where: { id: messageId },
    data: { is_read: true },
  });

  return updatedMessage;
};

export const deleteMessage = async (messageId, userEmail) => {
  const message = await prisma.message.findUnique({
    where: { id: messageId },
  });

  if (!message) {
    throw new NotFoundError('Message');
  }

  // Users can only delete their own messages
  if (message.sender_email !== userEmail && message.recipient_email !== userEmail) {
    throw new ValidationError('You can only delete your own messages');
  }

  await prisma.message.delete({
    where: { id: messageId },
  });

  return { message: 'Message deleted successfully' };
};

