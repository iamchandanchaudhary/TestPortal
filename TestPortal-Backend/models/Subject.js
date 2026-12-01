const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  _id: String,
  nameKey: String,
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  about: { type: String, trim: true, maxlength: 500 },
  createdAt: { type: Date, immutable: true },
  logo: {
    type: new mongoose.Schema({ preset: String, url: String, publicId: String }, { _id: false }),
    default: undefined,
  },
}, { optimisticConcurrency: true });

subjectSchema.index({ nameKey: 1 }, {
  unique: true,
  partialFilterExpression: { nameKey: { $type: "string" } },
});

subjectSchema.statics.findByName = function (name) {
  const key = name.trim().toLowerCase();
  return this.findOne({ $or: [{ nameKey: key }, { _id: key, nameKey: { $exists: false } }] });
};

module.exports = mongoose.model("Subject", subjectSchema);
