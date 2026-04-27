const mongoose = require('mongoose');

const formFieldSchema = new mongoose.Schema({
  name: String,
  label: String,
  type: { type: String, enum: ['text', 'number', 'date', 'select', 'textarea', 'checkbox', 'email'] },
  options: [String], // For select type
  required: { type: Boolean, default: false },
  placeholder: String,
  section: String,
});

const formSectionSchema = new mongoose.Schema({
  id: Number,
  title: String,
  description: String,
  fields: [formFieldSchema],
});

const formTemplateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true }, // e.g., 'H1B_I129'
    type: { type: String, required: true },
    sections: [formSectionSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FormTemplate', formTemplateSchema);
