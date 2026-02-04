const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const { PORT, ALLOWED_ORIGINS, API_NAME } = require('./config/appConfig');
const securityHeaders = require('./middleware/securityHeaders');
const rateLimiter = require('./middleware/rateLimiter');
const validateInput = require('./middleware/validateInput');
const chatbotService = require('./services/chatbotService');

const authController = require('./controllers/authController');
const chatHistoryController = require('./controllers/chatHistoryController');
const validateToken = require('./middleware/authMiddleware');
const optionalAuth = require('./middleware/optionalAuthMiddleware');

const app = express();
app.use(express.json());
app.use(cookieParser());

// CORS estricto a orígenes permitidos
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
      return cb(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(securityHeaders);
app.use(rateLimiter(5 * 60 * 1000, 100));

// ===================================
// Rutas de Autenticación
// ===================================
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);
app.get('/api/auth/me', authController.me);
app.post('/api/auth/forgot-password', authController.forgotPassword);
app.post('/api/auth/reset-password', authController.resetPassword);

// ===================================
// Rutas de Historial (Protegidas)
// ===================================
app.get('/api/history/conversations', validateToken, chatHistoryController.getConversations);
app.post('/api/history/conversations', validateToken, chatHistoryController.createConversation);
app.delete('/api/history/conversations/:id', validateToken, chatHistoryController.deleteConversation);
app.put('/api/history/conversations/:id', validateToken, chatHistoryController.updateTitle);
app.get('/api/history/conversations/:id/messages', validateToken, chatHistoryController.getMessages);
app.post('/api/history/conversations/:id/messages', validateToken, chatHistoryController.addMessage);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, name: API_NAME, port: PORT });
});

// ===================================
// Endpoint del chatbot con filtros
// ===================================
app.post('/api/chat', optionalAuth, validateInput, async (req, res) => {
  try {
    const { message, filters = {} } = req.body;
    const userId = req.user ? req.user.id : null;
    const reply = await chatbotService.handleMessage(message, filters, userId);
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ reply: 'Error interno del servidor.' });
  }
});

module.exports = app;
