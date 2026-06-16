const mongoose = require('mongoose');

const AssignmentSchema = new mongoose.Schema({
  volunteer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role:      { type: String, enum: ['Field Volunteer', 'Team Lead', 'Coordinator'], default: 'Field Volunteer' },
  assignedBy:{ type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedAt:{ type: Date, default: Date.now },
  hoursLogged:{ type: Number, default: 0 },
  status:    { type: String, enum: ['active', 'completed', 'dropped'], default: 'active' },
});

const CampaignSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  domain: {
    type: String,
    enum: ['Environment', 'Education', 'Healthcare', 'Women Empowerment', 'Disaster Relief', 'Other'],
    required: true,
  },
  location:    { type: String },
  state:       { type: String },
  targetHours: { type: Number, default: 0 },
  totalHours:  { type: Number, default: 0 },
  startDate:   { type: Date },
  endDate:     { type: Date },
  status: {
    type: String,
    enum: ['draft', 'active', 'completed', 'cancelled'],
    default: 'draft',
  },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignments: [AssignmentSchema],
  requiredSkills: [{ type: String }],
  maxVolunteers:  { type: Number, default: 50 },
  coverImage:     { type: String },
  tags:           [{ type: String }],
}, { timestamps: true });

// Virtual: volunteer count
CampaignSchema.virtual('volunteerCount').get(function() {
  return this.assignments.filter(a => a.status === 'active').length;
});

// Virtual: progress %
CampaignSchema.virtual('progressPercent').get(function() {
  if (!this.targetHours) return 0;
  return Math.min(100, Math.round((this.totalHours / this.targetHours) * 100));
});

CampaignSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Campaign', CampaignSchema);
