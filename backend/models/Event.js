const mongoose = require('mongoose');

const RegistrationSchema = new mongoose.Schema({
  volunteer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  registeredAt: { type: Date, default: Date.now },
  attended:  { type: Boolean, default: false },
  hoursAwarded: { type: Number, default: 0 },
  feedback:  { type: String },
  rating:    { type: Number, min: 1, max: 5 },
});

const EventSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String },
  campaign:    { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign' },
  domain: {
    type: String,
    enum: ['Environment', 'Education', 'Healthcare', 'Women Empowerment', 'Disaster Relief', 'Other'],
  },
  location:    { type: String },
  state:       { type: String },
  date:        { type: Date, required: true },
  endDate:     { type: Date },
  hoursPerAttendee: { type: Number, default: 4 },
  maxAttendees:{ type: Number, default: 100 },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming',
  },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  registrations: [RegistrationSchema],
  requiredSkills: [{ type: String }],
  coverImage:  { type: String },
}, { timestamps: true });

EventSchema.virtual('registeredCount').get(function() {
  return this.registrations.length;
});

EventSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Event', EventSchema);
