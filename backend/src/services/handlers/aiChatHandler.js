const ChatHandler = require('./chatHandler');
const aiAdapter = require('../../adapters/aiAdapter');

class AIChatHandler extends ChatHandler {
    canHandle({ normalizedMessage }) {
        // Si no es un comando específico, asumimos que es una charla general para la IA
        // Esto debería ir al final de la cadena de responsabilidad
        return true;
    }

    async handle({ rawMessage }) {
        const systemPrompt = "Eres un asistente virtual profesional especializado en gestión de información y atención al cliente. Responde siempre en español y de forma clara y amable.";
        return await aiAdapter.getChatResponse(systemPrompt, rawMessage);
    }
}

module.exports = AIChatHandler;
