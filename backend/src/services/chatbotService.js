const { normalizeText } = require('../domain/textUtils');
const GreetingHandler = require('./handlers/greetingHandler');
const SmallTalkHandler = require('./handlers/smallTalkHandler');
const ReferenceHandler = require('./handlers/referenceHandler');
const PaginationHandler = require('./handlers/paginationHandler');
const OpinionHandler = require('./handlers/opinionHandler');
const RecallHandler = require('./handlers/recallHandler');
const ProfileHandler = require('./handlers/profileHandler');
const AIChatHandler = require('./handlers/aiChatHandler');
const SearchHandler = require('./handlers/searchHandler');

// Simple Session Manager en memoria
const sessions = new Map();

class Session {
  constructor(id) {
    this.id = id;
    this.searchState = null; // { query, filters, offset, limit }
  }

  start(query, filters) {
    this.searchState = { query, filters, offset: 0, limit: 5 };
  }

  hasActiveSearch() {
    return !!this.searchState;
  }

  advancePage() {
    if (!this.searchState) return null;
    this.searchState.offset += this.searchState.limit;
    return this.searchState;
  }

  rollbackPage() {
    if (!this.searchState) return;
    this.searchState.offset = Math.max(0, this.searchState.offset - this.searchState.limit);
  }
}

function getSession(userId) {
  const key = userId || 'anonymous';
  if (!sessions.has(key)) {
    sessions.set(key, new Session(key));
  }
  return sessions.get(key);
}

// Importar Factory
const SearchStrategyFactory = require('../factories/SearchStrategyFactory');

// Instanciar estrategias usando el Factory (Patrón Factory Method)
const searchStrategies = SearchStrategyFactory.createAllStrategies();

// Instancia global de SearchHandler con estrategias inyectadas (Dependency Injection)
const searchHandlerInstance = new SearchHandler(null, searchStrategies);

const searchGateway = (query, limit, filters, offset) => {
  return searchHandlerInstance.searchArticles(query, filters, limit, offset);
};

// Componer lista de handlers (Chain of Responsibility)
// NOTA: SearchHandler ya tiene las estrategias inyectadas.
const handlers = [
  new GreetingHandler(),
  new SmallTalkHandler(),
  new ProfileHandler(),
  searchHandlerInstance, // Usar la instancia configurada
  new ReferenceHandler(),
  new PaginationHandler(),
  new OpinionHandler(),
  new RecallHandler(),
  new AIChatHandler(),
];

async function handleMessage(message, filters = {}, userId = null) {
  const session = getSession(userId);

  const ctx = {
    rawMessage: message,
    normalizedMessage: normalizeText(message),
    filters,
    session,
    searchGateway, // Pasamos la función de búsqueda para el PaginationHandler
    limit: 5
  };

  for (const h of handlers) {
    if (h.canHandle(ctx)) {
      const out = await h.handle(ctx);
      return typeof out === 'string' ? out : out?.text || '';
    }
  }

  return "No entendí tu mensaje. Prueba: 'hola', '¿qué puedes hacer?', o 'busca artículos sobre IA'.";
}

module.exports = { handleMessage };
