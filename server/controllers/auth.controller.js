const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');

const SignupSchema = z.object({
	name: z.string().min(1),
	email: z.string().email(),
	password: z.string().min(6),
});

const LoginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(6),
});

function signToken(user) {
	const payload = { id: user.id, email: user.email, name: user.name, role: user.role || 'user' };
	return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
}

async function signup(req, res) {
	try {
		const { name, email, password } = SignupSchema.parse(req.body);
		const { supabase } = req;

		const { data: existing, error: existingErr } = await supabase
			.from('users')
			.select('id')
			.eq('email', email)
			.maybeSingle();
		if (existingErr) throw existingErr;
		if (existing) return res.status(409).json({ message: 'Email already registered' });

		const hashed = await bcrypt.hash(password, 10);
		const { data: created, error: insertErr } = await supabase
			.from('users')
			.insert({ name, email, password: hashed })
			.select('id, name, email, role, created_at')
			.single();
		if (insertErr) throw insertErr;

		const token = signToken(created);
		res.cookie('token', token, {
			httpOnly: true,
			secure: false,
			sameSite: 'lax',
			maxAge: 7 * 24 * 60 * 60 * 1000,
		});
		return res.status(201).json({ token, user: created });
	} catch (err) {
		if (err?.issues) return res.status(400).json({ message: 'Invalid input', details: err.issues });
		return res.status(500).json({ message: err.message || 'Signup failed' });
	}
}

async function login(req, res) {
	try {
		const { email, password } = LoginSchema.parse(req.body);
		const { supabase } = req;
		const { data: user, error } = await supabase
			.from('users')
			.select('id, name, email, password, role, created_at')
			.eq('email', email)
			.single();
		if (error) return res.status(401).json({ message: 'Invalid credentials' });

		const ok = await bcrypt.compare(password, user.password);
		if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

		const { password: _pw, ...safe } = user;
		const token = signToken(safe);
		res.cookie('token', token, {
			httpOnly: true,
			secure: false,
			sameSite: 'lax',
			maxAge: 7 * 24 * 60 * 60 * 1000,
		});
		return res.json({ token, user: safe });
	} catch (err) {
		if (err?.issues) return res.status(400).json({ message: 'Invalid input', details: err.issues });
		return res.status(500).json({ message: err.message || 'Login failed' });
	}
}

async function me(req, res) {
	try {
		const userId = req.user?.id;
		if (!userId) return res.status(401).json({ message: 'Unauthorized' });
		const { supabase } = req;
		const { data: user, error } = await supabase
			.from('users')
			.select('id, name, email, role, created_at')
			.eq('id', userId)
			.single();
		if (error) return res.status(404).json({ message: 'User not found' });
		return res.json({ user });
	} catch (err) {
		return res.status(500).json({ message: err.message || 'Failed to fetch user' });
	}
}

async function logout(_req, res) {
	res.clearCookie('token');
	return res.json({ message: 'Logged out' });
}

module.exports = { signup, login, me, logout };
