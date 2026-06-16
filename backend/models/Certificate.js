const mongoose = require('mongoose');
const crypto   = require('crypto');

const CertificateSchema = new mongoose.Schema({
  volunteer:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  campaign:    { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign' },
  event:       { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
  title:       { type: String, required: true },
  description: { type: String },
  hoursAwarded:{ type: Number, required: true },
  issuedAt:    { type: Date, default: Date.now },
  issuedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verificationCode: { type: String, unique: true },
  pdfUrl:      { type: String },
  type: {
    type: String,
    enum: ['participation', 'completion', 'excellence', 'leadership'],
    default: 'participation',
  },
}, { timestamps: true });

// Auto-generate verification code
CertificateSchema.pre('save', function(next) {
  if (!this.verificationCode) {
    this.verificationCode = crypto.randomBytes(8).toString('hex').toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Certificate', CertificateSchema);
