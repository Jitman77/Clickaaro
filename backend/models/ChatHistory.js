import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['user', 'bot'],
    },
    text: {
      type: String,
      required: true,
    },
    timestamp: {
      type: String,
    },
  },
  {
    _id: false,
  }
);

const chatHistorySchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
    },
    messages: [messageSchema],
    lastUpdated: {
      type: String,
    },
    lastUpdatedAt: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

const ChatHistory = mongoose.model('ChatHistory', chatHistorySchema);

export default ChatHistory;
