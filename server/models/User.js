const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const availabilitySlotSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
    },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
    phone: { type: String, trim: true },
    role: { type: String, enum: ['customer', 'provider', 'admin'], default: 'customer' },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
    },
    avatar: { type: String, default: '' },
    isActive: { type: Boolean, default: true },

    category: {
      type: String,
      enum: ['Electrician', 'Plumber', 'Carpenter', 'AC Technician', 'Cleaner', 'Painter', 'Other'],
    },
    bio: { type: String, maxlength: 800 },
    experienceYears: { type: Number, min: 0, default: 0 },
    hourlyRate: { type: Number, min: 0 },
    skills: [{ type: String, trim: true }],
    availability: [availabilitySlotSchema],
    isVerified: { type: Boolean, default: false },
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    servicesOffered: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
  },
  { timestamps: true }
);

userSchema.index({ category: 1, role: 1 });
userSchema.index({ name: 'text', bio: 'text', skills: 'text' });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
