/**
 * Función principal
 * Devuelve cada resultado con formato:
 *  1. Apellido, N. (Año). Título. Revista. DOI
 */
function formatResultLine(item, index) {
  const authorStr = formatAuthors(item.author);
  const year = formatYear(item.year);
  const title = capitalizeFirstLetter(item.title || 'Título no disponible');
  const journal = item.journal ? ` *${item.journal}*` : '';
  const doi = item.doi ? ` ${item.doi}` : '';

  return `${index}. ${authorStr} (${year}). ${title}.${journal}.${doi}`;
}

/**
 *  Formatea los autores al estilo APA
 * 
 */
function formatAuthors(authorStr) {
  if (!authorStr) return 'Autor desconocido';

  // Si ya es string (ej. CrossRef)
  if (typeof authorStr === 'string') {
    const authors = authorStr.split(/[,;]+/).map(a => a.trim()).filter(Boolean);
    if (authors.length === 1) return authors[0];
    if (authors.length === 2) return `${authors[0]} & ${authors[1]}`;
    if (authors.length > 2)
      return `${authors.slice(0, 2).join(', ')} et al.`;
    return 'Autor desconocido';
  }

  // Si es array (ej. OpenAlex)
  if (Array.isArray(authorStr)) {
    const authors = authorStr.map(a => (typeof a === 'string' ? a : a.name || ''));
    if (authors.length === 0) return 'Autor desconocido';
    if (authors.length === 1) return authors[0];
    if (authors.length === 2) return `${authors[0]} & ${authors[1]}`;
    if (authors.length > 2)
      return `${authors.slice(0, 2).join(', ')} et al.`;
  }

  return 'Autor desconocido';
}

/**
 *  Formatea el año de publicación
 */
function formatYear(year) {
  if (!year) return 's.f.';
  if (typeof year === 'number' || /^\d{4}$/.test(year)) return year;
  const match = String(year).match(/\d{4}/);
  return match ? match[0] : 's.f.';
}

/**
 *  Capitaliza la primera letra del título
 */
function capitalizeFirstLetter(text) {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 *  Formatea una lista completa de resultados
 */
function formatResultsList(results) {
  return results.map((r, i) => formatResultLine(r, i + 1)).join('\n');
}

module.exports = {
  formatResultLine,
  formatResultsList,
  formatAuthors,
  formatYear,
  capitalizeFirstLetter
};
