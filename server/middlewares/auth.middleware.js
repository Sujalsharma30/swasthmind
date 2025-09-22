const jwt = require('jsonwebtoken');

function authRequired(req, res, next) {
	try {
		const authHeader = req.headers.authorization || '';
		const tokenFromHeader = authHeader.startsWith('Bearer ')
			? authHeader.substring(7)
			: null;
		const token = tokenFromHeader || req.cookies.token || req.query.token;
		if (!token) {
			return res.status(401).json({ message: 'Unauthorized' });
		}
		const payload = jwt.verify(token, process.env.JWT_SECRET);
		req.user = payload;
		return next();
	} catch (err) {
		return res.status(401).json({ message: 'Invalid or expired token' });
	}
}

function adminRequired(req, res, next) {
	if (!req.user || req.user.role !== 'admin') {
		return res.status(403).json({ message: 'Forbidden' });
	}
	return next();
}

module.exports = { authRequired, adminRequired };
