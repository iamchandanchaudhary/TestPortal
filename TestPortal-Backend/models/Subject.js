const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  _id: String,
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
});

module.exports = mongoose.model("Subject", subjectSchema);
