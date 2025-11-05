// Configuração da API
const API_BASE_URL = 'http://localhost:3000/api';

// Função auxiliar para fazer requisições
async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Erro na requisição');
    }

    return data;
  } catch (error) {
    console.error('Erro na requisição:', error);
    throw error;
  }
}

// API de Usuários
const usuariosAPI = {
  // Listar todos
  listar: () => apiRequest('/usuarios'),
  
  // Buscar por ID
  buscar: (id) => apiRequest(`/usuarios/${id}`),
  
  // Criar
  criar: (dados) => apiRequest('/usuarios', {
    method: 'POST',
    body: JSON.stringify(dados)
  }),
  
  // Atualizar
  atualizar: (id, dados) => apiRequest(`/usuarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dados)
  }),
  
  // Deletar
  deletar: (id) => apiRequest(`/usuarios/${id}`, {
    method: 'DELETE'
  })
};

// API de Autenticação
const authAPI = {
  login: (email, senha) => apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, senha })
  })
};

// API de Clientes
const clientesAPI = {
  // Listar todos
  listar: () => apiRequest('/clientes'),
  
  // Buscar por ID
  buscar: (id) => apiRequest(`/clientes/${id}`),
  
  // Criar
  criar: (dados) => apiRequest('/clientes', {
    method: 'POST',
    body: JSON.stringify(dados)
  }),
  
  // Atualizar
  atualizar: (id, dados) => apiRequest(`/clientes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dados)
  }),
  
  // Deletar
  deletar: (id) => apiRequest(`/clientes/${id}`, {
    method: 'DELETE'
  })
};

// API de Funcionários
const funcionariosAPI = {
  // Listar todos
  listar: () => apiRequest('/funcionarios'),
  
  // Buscar por ID
  buscar: (id) => apiRequest(`/funcionarios/${id}`),
  
  // Criar
  criar: (dados) => apiRequest('/funcionarios', {
    method: 'POST',
    body: JSON.stringify(dados)
  }),
  
  // Atualizar
  atualizar: (id, dados) => apiRequest(`/funcionarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dados)
  }),
  
  // Deletar
  deletar: (id) => apiRequest(`/funcionarios/${id}`, {
    method: 'DELETE'
  })
};

// Função para mostrar mensagens
function mostrarMensagem(mensagem, tipo = 'success') {
  const alertClass = tipo === 'success' ? 'alert-success' : 'alert-danger';
  const alertHTML = `
    <div class="alert ${alertClass} alert-dismissible fade show" role="alert">
      ${mensagem}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;
  
  // Insere no início do container principal
  const container = document.querySelector('.container, .container-fluid');
  if (container) {
    container.insertAdjacentHTML('afterbegin', alertHTML);
    
    // Remove após 5 segundos
    setTimeout(() => {
      const alert = container.querySelector('.alert');
      if (alert) {
        alert.remove();
      }
    }, 5000);
  }
}

