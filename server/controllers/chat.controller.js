const { pipeline, env } = require('@xenova/transformers');
const { z } = require('zod');
const { retrieveContext } = require('./train.controller');

env.allowLocalModels = true;

let generatorPromise;
function getGenerator() {
	if (!generatorPromise) {
		generatorPromise = pipeline('text-generation', 'Xenova/distilgpt2');
	}
	return generatorPromise;
}

const ChatSchema = z.object({
	message: z.string().min(1),
});

async function getRecentHistory(supabase, userId, limit = 1) {
	const { data, error } = await supabase
		.from('chats')
		.select('id, messages')
		.eq('userId', userId)
		.order('createdAt', { ascending: false })
		.limit(limit);
	if (error) throw error;
	return data || [];
}

async function appendChat(supabase, userId, messages) {
	const { error } = await supabase
		.from('chats')
		.insert({ userId, messages });
	if (error) throw error;
}

async function chat(req, res) {
	try {
		const { message } = ChatSchema.parse(req.body);
		const userId = req.user.id;
		const { supabase } = req;

		const historyRows = await getRecentHistory(supabase, userId, 1);
		const historyMessages = historyRows[0]?.messages || [];
		const contextText = historyMessages
			.map((m) => `${m.role.toUpperCase()}: ${m.content}`)
			.join('\n');

		// RAG: fetch top training snippets
		let ragText = '';
		try {
			const contexts = await retrieveContext(supabase, userId, message, 3);
			if (contexts?.length) {
				ragText = `\n\nRelevant context:\n${contexts.join('\n---\n')}`;
			}
		} catch (_e) {}

		const prompt = `${contextText}\nUSER: ${message}${ragText}\nASSISTANT:`;

		const generator = await getGenerator();
		const out = await generator(prompt, {
			max_new_tokens: 160,
			temperature: 0.7,
			return_full_text: true,
		});
		const full = out?.[0]?.generated_text || '';
		const reply = full.split('ASSISTANT:').pop().trim();

		const newMessages = [...historyMessages, { role: 'user', content: message }, { role: 'assistant', content: reply }];
		await appendChat(supabase, userId, newMessages);

		return res.json({ reply, history: newMessages });
	} catch (err) {
		return res.status(500).json({ message: err.message || 'Chat failed' });
	}
}

module.exports = { chat };
