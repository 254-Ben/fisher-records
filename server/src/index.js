const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
	origin: process.env.ALLOWED_ORIGIN ? process.env.ALLOWED_ORIGIN.split(',') : '*',
	credentials: true
}));
app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));

// Static uploads
const uploadsDir = path.join(__dirname, '..', 'uploads');
app.use('/uploads', express.static(uploadsDir));

// Routes
const fisherRoutes = require('./fishers');
app.use('/api/fishers', fisherRoutes);

// Healthcheck
app.get('/api/health', (_req, res) => {
	res.json({ ok: true });
});

// Mongo connection and server start
const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || '';

async function start() {
	try {
		if (!MONGODB_URI) {
			console.warn('Warning: MONGODB_URI not set. Server will start but DB operations will fail.');
		} else {
			await mongoose.connect(MONGODB_URI);
			console.log('Connected to MongoDB');
		}
		app.listen(PORT, () => {
			console.log(`Server listening on http://localhost:${PORT}`);
		});
	} catch (error) {
		console.error('Failed to start server:', error);
		process.exit(1);
	}
}

start(); 