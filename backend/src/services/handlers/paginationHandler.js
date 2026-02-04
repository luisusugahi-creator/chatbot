const ChatHandler = require('./chatHandler');

class PaginationHandler extends ChatHandler {
  canHandle({ normalizedMessage, session }){
    const words = normalizedMessage.split(' ');
    const keywords = ['mas','siguiente','ver mas','mostrar mas','mas resultados'];
    const hasKey = keywords.some(k => k.includes(' ') ? normalizedMessage.includes(k) : words.includes(k));
    return hasKey && session?.hasActiveSearch?.();
  }
  async handle({ session, searchGateway }){
    const params = session.advancePage();
    try {
      const results = await searchGateway(params.query, params.limit, params.filters, params.offset);
      if (!results.length) { session.rollbackPage(); return 'No hay más resultados.'; }
      const { formatResultLine } = require('../resultFormatter');
      const formatted = results.map((r,i)=>formatResultLine(r, i+1+params.offset));
      return `Más resultados:\n${formatted.join('\n')}`;
    } catch { session.rollbackPage(); return 'No pude obtener más resultados en este momento.'; }
  }
}
module.exports = PaginationHandler;