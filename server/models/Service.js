const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Service name is required'], trim: true, unique: true },
    category: {
      type: String,
      enum: ['Electrician', 'Plumber', 'Carpenter', 'AC Technician', 'Cleaner', 'Painter', 'Other'],
      required: true,
    },
    description: { type: String, required: true, maxlength: 1000 },
    basePrice: { type: Number, required: true, min: 0 },
    icon: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

serviceSchema.index({ name: 'text', category: 'text', description: 'text' });

module.exports = mongoose.model('Service', serviceSchema);
