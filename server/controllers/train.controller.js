const { z } = require('zod');
const multer = require('multer');
const { pipeline, env } = require('@xenova/transformers');

env.allowLocalModels = true;

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

let embeddingPromise;
function getEmbedder() {
	if (!embeddingPromise) {
		embeddingPromise = pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
	}
	return embeddingPromise;
}

const TrainSchema = z.object({
	text: z.string().optional(),
	json: z.any().optional(),
});

async function saveTrainingData(supabase, userId, text, vector) {
	const payload = { userId, text, embedding: vector, createdAt: new Date().toISOString() };
	const { error } = await supabase.from('training_data').insert(payload);
	if (error) throw error;
}

function parseUploadedJson(buffer) {
	try {
		const str = buffer.toString('utf8');
		return JSON.parse(str);
	} catch (_e) {
		return null;
	}
}

async function train(req, res) {
	try {
		const { supabase } = req;
		const userId = req.user.id;

		let text = req.body?.text;
		if (!text && req.file) {
			const parsed = parseUploadedJson(req.file.buffer);
			if (parsed) {
				text = JSON.stringify(parsed);
			} else {
				text = req.file.buffer.toString('utf8');
			}
		}

		if (!text || text.trim().length === 0) {
			return res.status(400).json({ message: 'No training data provided' });
		}

		const embedder = await getEmbedder();
		const output = await embedder(text, { pooling: 'mean', normalize: true });
		const vector = Array.from(output.data);
		await saveTrainingData(supabase, userId, text, vector);

		return res.status(201).json({ message: 'Training data saved', dims: vector.length });
	} catch (err) {
		return res.status(500).json({ message: err.message || 'Training failed' });
	}
}

async function retrieveContext(supabase, userId, query, k = 3) {
	// naive: compute embedding on the fly and cosine similarity in JS
	const embedder = await getEmbedder();
	const queryEmb = await embedder(query, { pooling: 'mean', normalize: true });
	const q = Array.from(queryEmb.data);
	const { data, error } = await supabase
		.from('training_data')
		.select('id, text, embedding, userId')
		.eq('userId', userId)
		.limit(200);
	if (error) throw error;
	function cosine(a, b) {
		let dot = 0, na = 0, nb = 0;
		for (let i = 0; i < a.length && i < b.length; i++) {
			dot += a[i] * b[i];
			na += a[i] * a[i];
			nb += b[i] * b[i];
		}
		return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-8);
	}
	const ranked = (data || []).map((row) => ({ ...row, score: cosine(q, row.embedding) }))
		.sort((a, b) => b.score - a.score)
		.slice(0, k);
	return ranked.map((r) => r.text);
}

module.exports = { train, upload, retrieveContext };
