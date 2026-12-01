const mongoose = require("mongoose");

const contactMessageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, maxlength: 254, match: /^[^\s@]+@[^\s@]+$/ },
  subject: {
    type: String,
    required: true,
    enum: [
      "General Inquiry",
      "Technical Support",
      "Feedback & Suggestions",
      "Content / Question Request",
      "Report a Bug",
      "Other",
    ],
  },
  message: { type: String, required: true, trim: true, maxlength: 5000 },
}, { timestamps: { createdAt: true, updatedAt: false } });

contactMessageSchema.index({ createdAt: -1, _id: -1 });

module.exports = mongoose.model("ContactMessage", contactMessageSchema);
