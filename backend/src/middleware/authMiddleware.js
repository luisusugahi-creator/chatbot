const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'montia_secret_key';

function validateToken(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
        return res.status(401).json({ error: 'Token faltante.' });
    }

    try {
        const decoded = jwt.verify(token, SECRET);
        req.user = decoded; // { id, email, ... }
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Token inválido o expirado.' });
    }
}

module.exports = validateToken;
