const mongoose = require('mongoose');

const FisherSchema = new mongoose.Schema({
	fullName: { type: String, required: true, trim: true },
	licenseNumber: { type: String, required: true, unique: true, index: true },
	expirationDate: { type: Date, required: true },
	region: { type: String, required: true },
	endorsements: { type: [String], default: [] },
	photoUrl: { type: String },
	publicId: { type: String, required: true, unique: true, index: true },
	createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Fisher', FisherSchema); 