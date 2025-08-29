const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { nanoid } = require('nanoid');
const { z } = require('zod');
const Fisher = require('./models/Fisher');

const router = express.Router();

// Ensure uploads dir exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
	fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
	destination: function (_req, _file, cb) {
		cb(null, uploadsDir);
	},
	filename: function (_req, file, cb) {
		const ext = path.extname(file.originalname);
		cb(null, `${Date.now()}-${nanoid(6)}${ext}`);
	}
});
const upload = multer({ storage });

const fisherSchema = z.object({
	fullName: z.string().min(2),
	licenseNumber: z.string().min(3),
	expirationDate: z.string(),
	region: z.string().min(2),
	endorsements: z.array(z.string()).optional()
});

router.post('/', async (req, res) => {
	try {
		const parsed = fisherSchema.parse(req.body);
		const publicId = nanoid(10);
		const fisher = await Fisher.create({
			...parsed,
			expirationDate: new Date(parsed.expirationDate),
			publicId
		});
		res.status(201).json(fisher);
	} catch (error) {
		if (error instanceof z.ZodError) {
			return res.status(400).json({ error: 'Validation failed', details: error.flatten() });
		}
		if (error.code === 11000) {
			return res.status(409).json({ error: 'License number already exists' });
		}
		console.error(error);
		res.status(500).json({ error: 'Internal server error' });
	}
});

router.get('/:id', async (req, res) => {
	try {
		const fisher = await Fisher.findById(req.params.id).lean();
		if (!fisher) return res.status(404).json({ error: 'Not found' });
		res.json(fisher);
	} catch (error) {
		res.status(400).json({ error: 'Invalid id' });
	}
});

router.put('/:id', async (req, res) => {
	try {
		const parsed = fisherSchema.partial().parse(req.body);
		if (parsed.expirationDate) parsed.expirationDate = new Date(parsed.expirationDate);
		const fisher = await Fisher.findByIdAndUpdate(req.params.id, parsed, { new: true }).lean();
		if (!fisher) return res.status(404).json({ error: 'Not found' });
		res.json(fisher);
	} catch (error) {
		if (error instanceof z.ZodError) {
			return res.status(400).json({ error: 'Validation failed', details: error.flatten() });
		}
		res.status(400).json({ error: 'Invalid request' });
	}
});

router.post('/:id/photo', upload.single('photo'), async (req, res) => {
	try {
		if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
		const relativePath = `/uploads/${req.file.filename}`;
		const fisher = await Fisher.findByIdAndUpdate(
			req.params.id,
			{ photoUrl: relativePath },
			{ new: true }
		).lean();
		if (!fisher) return res.status(404).json({ error: 'Not found' });
		res.json(fisher);
	} catch (_error) {
		res.status(400).json({ error: 'Invalid id' });
	}
});

router.get('/verify/public/:publicId', async (req, res) => {
	const fisher = await Fisher.findOne({ publicId: req.params.publicId }).lean();
	if (!fisher) return res.status(404).json({ error: 'Not found' });
	res.json(fisher);
});

module.exports = router; 