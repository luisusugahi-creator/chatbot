// ================================
// CHAT PRINCIPAL MONTIA
// ================================
const chatBox = document.getElementById('chat-box');
const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');

function addMessage(text, sender) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text.replace(/<[^>]*>/g, '');
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function typeWriterEffect(text, element) {
  const cleanText = text.replace(/<[^>]*>/g, '');
  let index = 0;
  element.textContent = '';
  const interval = setInterval(() => {
    if (index < cleanText.length) {
      element.textContent += cleanText.charAt(index);
      index++;
      chatBox.scrollTop = chatBox.scrollHeight;
    } else clearInterval(interval);
  }, 10);
}

// ================================
// Filtros de búsqueda
// ================================
let currentFilters = {};

document.getElementById("applyFiltersBtn").addEventListener("click", () => {
  const yearMin = document.getElementById("yearMin").value;
  const yearMax = document.getElementById("yearMax").value;
  const articleType = document.getElementById("articleType").value;
  const language = document.getElementById("language").value;
  const openAccess = document.getElementById("openAccess").value;
  const keyword = document.getElementById("keyword").value;

  currentFilters = { yearMin, yearMax, articleType, language, openAccess, keyword };

  appendSystemMessage("Filtros aplicados correctamente. Escribe de nuevo tu búsqueda para ver los resultados filtrados.");
});

function appendSystemMessage(text) {
  const msg = document.createElement('div');
  msg.classList.add('message', 'bot');
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// ================================
// Envío de mensajes
// ================================
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const userMsg = input.value.trim();
  if (!userMsg) return;

  const token = localStorage.getItem('auth_token');

  // Si hay token, lógica de historial
  if (token) {
    // Si no hay chat seleccionado, crear uno primero
    if (!currentChatId) {
      try {
        const res = await fetch('http://127.0.0.1:3000/api/history/conversations', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ title: userMsg.substring(0, 30) + '...' })
        });
        if (res.ok) {
          const newChat = await res.json();
          chatHistory.unshift(newChat);
          currentChatId = newChat.id;
          renderHistory();
        }
      } catch (err) {
        return console.error('Error creando chat inicial:', err);
      }
    }

    addMessage(`Tú: ${userMsg}`, 'user');
    input.value = '';

    // Guardar mensaje del usuario
    try {
      await fetch(`http://127.0.0.1:3000/api/history/conversations/${currentChatId}/messages`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ sender: 'user', content: userMsg })
      });
    } catch (err) {
      console.error('Error guardando mensaje usuario:', err);
    }
  } else {
    // MODO INVITADO: Solo mostrar en UI
    addMessage(`Tú: ${userMsg}`, 'user');
    input.value = '';
  }

  // Enviar al bot (funciona para ambos modos)
  try {
    const res = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ message: userMsg, filters: currentFilters }),
    });

    if (!res.ok) throw new Error('Servidor no respondió');

    const data = await res.json();
    const respuestaLimpia = (data.reply || 'Error inesperado del servidor.').replace(/<[^>]*>/g, '');

    const botMsg = document.createElement('div');
    botMsg.classList.add('message', 'bot');
    chatBox.appendChild(botMsg);
    typeWriterEffect(`MontIA: ${respuestaLimpia}`, botMsg);

    // Guardar respuesta del bot SOLO si hay token
    if (token && currentChatId) {
      await fetch(`http://127.0.0.1:3000/api/history/conversations/${currentChatId}/messages`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ sender: 'bot', content: respuestaLimpia })
      });
    }

  } catch {
    addMessage('No se pudo conectar con el servidor.', 'bot');
  }
});

// ================================
// HISTORIAL DE CONVERSACIONES
// ================================
// ================================
// HISTORIAL DE CONVERSACIONES (API)
// ================================
const toggleBtn = document.getElementById('toggle-history');
const historyPanel = document.getElementById('history-panel');
const newChatBtn = document.getElementById('new-chat');
const historyList = document.getElementById('history-list');

let chatHistory = [];
let currentChatId = null;

// Helper para headers con token
function getAuthHeaders() {
  const token = localStorage.getItem('auth_token');
  return token ? {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  } : { 'Content-Type': 'application/json' };
}

// Cargar lista de chats
async function loadConversations() {
  const token = localStorage.getItem('auth_token');

  // Modo Invitado
  if (!token) {
    chatHistory = [];
    renderHistory();
    chatBox.innerHTML = '';
    addMessage('¡Hola! Estás en modo invitado. Tus chats no se guardarán.', 'bot');

    // Cambiar botón de salir a "Iniciar Sesión"
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.textContent = 'Iniciar Sesión';
      logoutBtn.style.backgroundColor = '#007bff'; // Azul en lugar de rojo
    }
    return;
  }

  try {
    const res = await fetch('http://127.0.0.1:3000/api/history/conversations', {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      chatHistory = await res.json();
      renderHistory();
      // Si no hay chat seleccionado y hay historial, cargar el último
      if (!currentChatId && chatHistory.length > 0) {
        loadConversation(chatHistory[0].id);
      } else if (chatHistory.length === 0) {
        chatBox.innerHTML = '';
        addMessage('¡Hola! Soy MontIA. Crea un nuevo chat para comenzar.', 'bot');
      }
    }
  } catch (err) {
    console.error('Error cargando historial:', err);
  }
}

// Renderizar lista
function renderHistory() {
  historyList.innerHTML = '';
  chatHistory.forEach((conv) => {
    const li = document.createElement('li');
    li.classList.add('chat-item');
    if (conv.id === currentChatId) li.classList.add('active');

    const title = document.createElement('span');
    title.classList.add('chat-item-title');
    title.textContent = conv.title;
    title.addEventListener('click', () => loadConversation(conv.id));

    const menuBtn = document.createElement('button');
    menuBtn.classList.add('chat-menu-btn');
    menuBtn.innerHTML = '⋮';
    menuBtn.addEventListener('click', (e) => toggleChatMenu(e));

    const menu = document.createElement('div');
    menu.classList.add('chat-menu');
    menu.innerHTML = `
      <button class="rename-btn">Cambiar nombre</button>
      <button class="delete-btn">Eliminar chat</button>
    `;

    menu.querySelector('.rename-btn').addEventListener('click', () => renameChat(conv.id, title, menu));
    menu.querySelector('.delete-btn').addEventListener('click', () => deleteChat(conv.id));

    li.appendChild(title);
    li.appendChild(menuBtn);
    li.appendChild(menu);
    historyList.appendChild(li);
  });
}

// Cargar mensajes de un chat
async function loadConversation(id) {
  currentChatId = id;
  renderHistory(); // Actualizar clase active
  chatBox.innerHTML = '';

  try {
    const res = await fetch(`http://127.0.0.1:3000/api/history/conversations/${id}/messages`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const messages = await res.json();
      if (messages.length === 0) {
        addMessage('Chat iniciado. ¿En qué puedo ayudarte?', 'bot');
      } else {
        messages.forEach(m => addMessage(m.content, m.sender));
      }
    }
  } catch (err) {
    console.error('Error cargando mensajes:', err);
  }
}

// Crear nuevo chat
newChatBtn.addEventListener('click', async () => {
  try {
    const res = await fetch('http://127.0.0.1:3000/api/history/conversations', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ title: 'Nueva conversación' })
    });
    if (res.ok) {
      const newChat = await res.json();
      chatHistory.unshift(newChat); // Agregar al inicio
      loadConversation(newChat.id);
    }
  } catch (err) {
    console.error('Error creando chat:', err);
  }
});

// Eliminar chat
async function deleteChat(id) {
  if (!confirm('¿Seguro que quieres eliminar este chat?')) return;
  try {
    const res = await fetch(`http://127.0.0.1:3000/api/history/conversations/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (res.ok) {
      chatHistory = chatHistory.filter(c => c.id !== id);
      if (currentChatId === id) {
        currentChatId = null;
        chatBox.innerHTML = '';
        if (chatHistory.length > 0) loadConversation(chatHistory[0].id);
        else addMessage('Crea un nuevo chat para comenzar.', 'bot');
      }
      renderHistory();
    }
  } catch (err) {
    console.error('Error eliminando chat:', err);
  }
}

// Renombrar chat
function renameChat(id, titleSpan, menu) {
  menu.classList.remove('active');
  const input = document.createElement('input');
  input.classList.add('rename-input');
  input.value = titleSpan.textContent;
  titleSpan.replaceWith(input);
  input.focus();

  const save = async () => {
    const newTitle = input.value.trim() || 'Conversación';
    try {
      await fetch(`http://127.0.0.1:3000/api/history/conversations/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: newTitle })
      });
      // Recargar lista para asegurar consistencia
      loadConversations();
    } catch (err) {
      console.error('Error renombrando:', err);
      loadConversations(); // Revertir en caso de error
    }
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') save();
    if (e.key === 'Escape') loadConversations();
  });
  input.addEventListener('blur', save);
}

// Menú contextual
function toggleChatMenu(event) {
  event.stopPropagation();
  const allMenus = document.querySelectorAll('.chat-menu');
  allMenus.forEach(m => m.classList.remove('active'));
  const current = event.target.nextElementSibling;
  current.classList.toggle('active');
  document.addEventListener('click', () => current.classList.remove('active'), { once: true });
}

toggleBtn.addEventListener('click', () => {
  historyPanel.classList.toggle('active');
});

// Cerrar sesión / Iniciar sesión
document.getElementById('logout-btn').addEventListener('click', (e) => {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    // Si es invitado, el botón sirve para ir a login
    window.location.href = 'auth.html';
  } else {
    if (confirm('¿Cerrar sesión?')) {
      localStorage.removeItem('auth_token');
      window.location.href = 'auth.html';
    }
  }
});

// Inicializar
loadConversations();
