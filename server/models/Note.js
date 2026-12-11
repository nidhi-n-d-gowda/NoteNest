const mongoose = require('mongoose');

const ALLOWED_COLOURS = [
  '#FFFFFF', // Crisp White
  '#FFF0D9', // Warm Peach
  '#FDE8EE', // Soft Rose
  '#E4F3F1', // Sage Mint
  '#FEF6D8', // Buttercream
  '#F0EBFA', // Lavender Mist
];

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Note title is required'],
      trim: true,
      minlength: [1, 'Note title cannot be empty'],
      maxlength: [200, 'Note title cannot exceed 200 characters'],
    },
    content: {
      type: String,
      default: '',
      maxlength: [50000, 'Note content cannot exceed 50,000 characters'],
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: function (arr) {
          return Array.isArray(arr) && arr.length <= 20;
        },
        message: 'A note cannot have more than 20 tags',
      },
    },
    colour: {
      type: String,
      default: '#FFFFFF',
      validate: {
        validator: function (val) {
          return /^#[0-9A-Fa-f]{6}$/.test(val);
        },
        message: 'Colour must be a valid 6-digit hex colour code',
      },
    },
    pinned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Index for faster sorting and text searching
noteSchema.index({ pinned: -1, updatedAt: -1 });
noteSchema.index({ title: 'text', content: 'text', tags: 'text' });

const Note = mongoose.model('Note', noteSchema);

module.exports = {
  Note,
  ALLOWED_COLOURS,
};
