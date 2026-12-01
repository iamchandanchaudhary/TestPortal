const ContactMessage = require("../models/ContactMessage");

const pageSize = 20;
const invalidFieldMessages = {
  name: "Use up to 100 characters for your name.",
  email: "Enter a valid email address of up to 254 characters.",
  subject: "Select a topic from the list.",
  message: "Use up to 5,000 characters for your message.",
};

const createContactMessage = async (req, res) => {
  const { name, email, subject, message } = req.body ?? {};
  if ([name, email, subject, message].some((value) => typeof value !== "string" || !value.trim())) {
    return res.status(400).json({ success: false, message: "Complete all contact form fields." });
  }

  try {
    await ContactMessage.create({ name, email, subject, message });
    res.status(201).json({ success: true });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: invalidFieldMessages[Object.keys(error.errors)[0]] ?? "Check your contact form details.",
      });
    }
    console.error("Save contact message error:", error.name);
    res.status(500).json({ success: false, message: "Unable to send your message. Please try again." });
  }
};

const listContactMessages = async (req, res) => {
  res.set("Cache-Control", "no-store");
  const page = Number(req.query.page ?? 1);
  const offset = (page - 1) * pageSize;
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(offset)) {
    return res.status(400).json({ success: false, message: "Invalid message page." });
  }

  try {
    const messages = await ContactMessage.find()
      .select("name email subject message createdAt")
      .sort({ createdAt: -1, _id: -1 })
      .skip(offset)
      .limit(pageSize + 1)
      .lean();
    res.json({ success: true, messages: messages.slice(0, pageSize), hasNext: messages.length > pageSize });
  } catch (error) {
    console.error("List contact messages error:", error.name);
    res.status(500).json({ success: false, message: "Unable to load messages." });
  }
};

module.exports = { createContactMessage, listContactMessages };
