const { GoogleGenerativeAI } = require("@google/generative-ai");
const { GEMINI_API_KEY } = require('../../config/appConfig');

class GeminiProvider {
    constructor() {
        if (!GEMINI_API_KEY) {
            console.warn("Gemini API Key no configurada.");
        } else {
            // Aseguramos que la key no tenga espacios extra
            const key = GEMINI_API_KEY.trim();
            this.genAI = new GoogleGenerativeAI(key);

            // Usamos gemini-2.0-flash que es el modelo actual disponible (Nov 2025)
            this.modelName = "gemini-2.0-flash";
        }
    }

    async generateResponse(messages) {
        if (!GEMINI_API_KEY) return "Error: API Key de Gemini no configurada.";

        try {
            const model = this.genAI.getGenerativeModel({ model: this.modelName });

            // Construimos un prompt único concatenando el contexto
            const systemMessage = messages.find(m => m.role === 'system')?.content || "";

            const userMessages = messages.filter(m => m.role === 'user');
            const lastUserMessage = userMessages[userMessages.length - 1]?.content || "";

            const finalPrompt = `${systemMessage}\n\nUsuario: ${lastUserMessage}`;

            const result = await model.generateContent(finalPrompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error("Error Gemini:", error.message);
            return `Lo siento, hubo un error técnico con la IA (${this.modelName}). Por favor intenta de nuevo.`;
        }
    }
}

module.exports = GeminiProvider;
