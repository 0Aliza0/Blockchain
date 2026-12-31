const express = require('express');
const { rateLimit } = require('express-rate-limit');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = 3000;

const uploadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: { error: 'Too many uploads, try again later' },
});

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];

app.use(express.static(path.join(__dirname, 'src')));
app.use('/artifacts', express.static(path.join(__dirname, '../contract/artifacts/contracts')));

async function uploadToPinata(blob, fileName) {
    const form = new FormData();
    form.append('file', blob, fileName);
    form.append('network', 'public');

    const response = await fetch('https://uploads.pinata.cloud/v3/files', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.PINATA_JWT}` },
        body: form,
    });
    if (!response.ok) throw new Error(`Pinata ${response.status}: ${await response.text()}`);

    const { data } = await response.json();
    return data.cid;
}

app.post('/api/image', uploadLimiter, express.raw({ type: IMAGE_TYPES, limit: '5mb' }), async (req, res) => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        return res.status(400).json({ error: 'Unsupported image' });
    }
    try {
        const blob = new Blob([req.body], { type: req.get('Content-Type') });
        res.json({ cid: await uploadToPinata(blob, 'image') });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Image upload failed' });
    }
});

app.post('/api/metadata', uploadLimiter, express.json({ limit: '10kb' }), async (req, res) => {
    const { name, description, image } = req.body || {};
    if (typeof name !== 'string' || !name.trim() || typeof image !== 'string' || !image.startsWith('ipfs://')) {
        return res.status(400).json({ error: 'Invalid metadata' });
    }
    try {
        const blob = new Blob([JSON.stringify({ name, description, image })], { type: 'application/json' });
        res.json({ cid: await uploadToPinata(blob, 'metadata.json') });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Metadata upload failed' });
    }
});

app.listen(PORT, () => {
    console.log(`MarketPlace running on http://localhost:${PORT}`);
});


console.log('Pinata key loaded:', Boolean(process.env.PINATA_JWT)); //must be delete