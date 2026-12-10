import Message from '../models/Message.js';
import Property from '../models/Property.js';

export const sendMessage = async (req, res, next) => {
  try {
    const { propertyId, receiverId, content } = req.body;
    if (!propertyId || !content || !content.trim()) {
      res.status(400);
      return next(new Error('Property ID and message content are required'));
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      res.status(404);
      return next(new Error('Property not found'));
    }

    const targetReceiver = receiverId || property.ownerId;
    if (String(targetReceiver) === String(req.user._id)) {
      res.status(400);
      return next(new Error('Cannot send a message to yourself'));
    }

    const message = await Message.create({
      propertyId: property._id,
      senderId: req.user._id,
      receiverId: targetReceiver,
      senderName: req.user.name,
      senderRole: req.user.role,
      content: content.trim(),
    });

    const populated = await Message.findById(message._id)
      .populate('propertyId', 'title locality city images rentAmount')
      .populate('senderId', 'name role email')
      .populate('receiverId', 'name role email');

    res.status(201).json({ success: true, message: populated });
  } catch (err) {
    next(err);
  }
};

export const getMyMessages = async (req, res, next) => {
  try {
    const { propertyId } = req.query;
    const filter = {
      $or: [{ senderId: req.user._id }, { receiverId: req.user._id }],
    };
    if (propertyId) filter.propertyId = propertyId;

    const messages = await Message.find(filter)
      .populate('propertyId', 'title locality city images rentAmount ownerId')
      .populate('senderId', 'name role email phone')
      .populate('receiverId', 'name role email phone')
      .sort({ createdAt: 1 });

    res.json({ success: true, count: messages.length, messages });
  } catch (err) {
    next(err);
  }
};

export const markThreadRead = async (req, res, next) => {
  try {
    const { propertyId } = req.params;
    await Message.updateMany(
      { propertyId, receiverId: req.user._id, read: false },
      { $set: { read: true } }
    );
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
