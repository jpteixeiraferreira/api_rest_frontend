const API_BASE = 'http://localhost:3001'; // troque para a URL da sua API

// Elements
const authSection = document.getElementById('auth-section');
const systemSection = document.getElementById('system-section');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const logoutBtn = document.getElementById('logout-btn');

const listAlunosBtn = document.getElementById('list-alunos-btn');
const searchAlunoInput = document.getElementById('search-aluno');
const alunosList = document.getElementById('alunos-list');

const listUsersBtn = document.getElementById('list-users-btn');
const usersList = document.getElementById('users-list');

// Auth functions
function saveToken(token) { localStorage.setItem('token', token); }
function getToken() { return localStorage.getItem('token'); }
function isLoggedIn() { return !!getToken(); }
function logout() {
  localStorage.removeItem('token');
  authSection.style.display = 'block';
  systemSection.style.display = 'none';
}

// Login
loginForm.addEventListener('submit', async e => {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const res = await fetch(`${API_BASE}/tokens`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.token) {
      saveToken(data.token);
      authSection.style.display = 'none';
      systemSection.style.display = 'block';
    } else {
      alert('Erro ao logar');
    }
  } catch(err) { console.error(err); alert('Erro ao logar'); }
});

// Register
registerForm.addEventListener('submit', async e => {
  e.preventDefault();
  const nome = document.getElementById('register-nome').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;

  try {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ nome, email, password })
    });
    const data = await res.json();
    if (data.id) alert('Usuário criado! Faça login.');
    else alert('Erro ao cadastrar');
  } catch(err) { console.error(err); alert('Erro ao cadastrar'); }
});

logoutBtn.addEventListener('click', logout);

// Fetch helpers
async function authFetch(url, options = {}) {
  const token = getToken();
  options.headers = options.headers || {};
  options.headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(url, options);
  return res.json();
}

// List Alunos
listAlunosBtn.addEventListener('click', () => listAlunos(searchAlunoInput.value));
async function listAlunos(query='') {
  let url = `${API_BASE}/alunos`;
  if (query) url += `/${query}`;
  const data = await authFetch(url);
  alunosList.innerHTML = '';
  if (Array.isArray(data)) {
    data.forEach(a => alunosList.appendChild(renderAluno(a)));
  } else if (data.id) {
    alunosList.appendChild(renderAluno(data));
  } else {
    alunosList.innerHTML = 'Nenhum aluno encontrado';
  }
}

function renderAluno(a) {
  const div = document.createElement('div');
  div.className = 'card';
  div.innerHTML = `
    <img src="${a.Foto?.url || (a.Foto?.fileName ? 'http://localhost:3001/' + a.Foto.fileName : '')}" alt="">
    <strong>${a.nome} ${a.sobrenome}</strong> (${a.email})
    <button onclick="deleteAluno(${a.id})">Deletar</button>
    <button onclick="editAluno(${a.id}, '${a.nome}', '${a.sobrenome}', '${a.email}')">Editar</button>
  `;
  return div;
}


async function deleteAluno(id) {
  if (!confirm('Deseja realmente apagar o aluno?')) return;
  await authFetch(`${API_BASE}/alunos/${id}`, { method: 'DELETE' });
  listAlunos(searchAlunoInput.value);
}

async function editAluno(id, currentNome, currentSobrenome, currentEmail) {
  const nome = prompt('Novo nome:', currentNome);
  const sobrenome = prompt('Novo sobrenome:', currentSobrenome);
  const email = prompt('Novo email:', currentEmail);
  if (!nome || !sobrenome || !email) return;

  await authFetch(`${API_BASE}/alunos/${id}`, {
    method: 'PUT',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({ nome, sobrenome, email })
  });
  listAlunos(searchAlunoInput.value);
}

// List Users
listUsersBtn.addEventListener('click', listUsers);
async function listUsers() {
  const data = await authFetch(`${API_BASE}/users`);
  usersList.innerHTML = '';
  if (Array.isArray(data)) {
    data.forEach(u => usersList.appendChild(renderUser(u)));
  }
}

function renderUser(u) {
  const div = document.createElement('div');
  div.className = 'card';
  div.innerHTML = `
    <strong>${u.nome}</strong> (${u.email})
    <button onclick="deleteUser(${u.id})">Deletar</button>
    <button onclick="editUser(${u.id})">Editar</button>
  `;
  return div;
}

async function deleteUser(id) {
  if (!confirm('Deseja realmente apagar o usuário?')) return;
  await authFetch(`${API_BASE}/users`, { method: 'DELETE' });
  listUsers();
}

async function editUser(id) {
  const nome = prompt('Novo nome:');
  const email = prompt('Novo email:');
  if (!nome || !email) return;
  await authFetch(`${API_BASE}/users`, {
    method: 'PUT',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({ nome, email })
  });
  listUsers();
}

// Inicialização
if (isLoggedIn()) {
  authSection.style.display = 'none';
  systemSection.style.display = 'block';
}
