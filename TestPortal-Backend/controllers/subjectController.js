const Subject = require("../models/Subject");

const listSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find().select("name").sort({ _id: 1 }).lean();
    res.json({ success: true, subjects });
  } catch (error) {
    console.error("List subjects error:", error);
    res.status(500).json({ success: false, message: "Failed to load subjects." });
  }
};

const createSubject = async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";

  if (!name || name.length > 100) {
    return res.status(400).json({
      success: false,
      message: "Enter a subject name between 1 and 100 characters.",
    });
  }

  try {
    const { _id } = await Subject.create({ _id: name.toLowerCase(), name });
    res.status(201).json({ success: true, subject: { _id, name } });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "That subject already exists." });
    }

    console.error("Create subject error:", error);
    res.status(500).json({ success: false, message: "Failed to create the subject." });
  }
};

module.exports = { listSubjects, createSubject };
