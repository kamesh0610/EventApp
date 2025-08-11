import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';

async function getOrCreateConversation(userAId, userBId) {
  let convo = await Conversation.findOne({ participants: { $all: [userAId, userBId] } });
  if (!convo) {
    convo = await Conversation.create({ participants: [userAId, userBId] });
  }
  return convo;
}

export async function getMessages(req, res) {
  const { peerId } = req.params;
  const me = req.user._id || req.user.id;
  const convo = await getOrCreateConversation(me, peerId);
  const messages = await Message.find({ conversation: convo._id }).sort({ createdAt: 1 }).lean();
  res.json({ conversationId: convo._id, items: messages });
}

export async function sendMessage(req, res) {
  const { peerId } = req.params;
  const { body } = req.body;
  if (!body) return res.status(400).json({ message: 'Message body is required' });
  const me = req.user._id || req.user.id;
  const convo = await getOrCreateConversation(me, peerId);
  const message = await Message.create({ conversation: convo._id, sender: me, receiver: peerId, body });
  convo.lastMessageAt = new Date();
  await convo.save();

  // Emit via Socket.IO if available
  if (req.io) {
    req.io.to(String(peerId)).emit('chat:message', { conversationId: String(convo._id), message });
  }

  res.status(201).json({ message });
}