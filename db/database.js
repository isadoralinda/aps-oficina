const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'oficina.db');
const db = new sqlite3.Database(dbPath);

// Criar tabelas se não existirem
db.serialize(() => {
  // Tabela de usuários
  db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    login TEXT NOT NULL UNIQUE,
    senha TEXT NOT NULL,
    perfil TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Tabela de clientes
  db.run(`CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cpf TEXT UNIQUE,
    telefone TEXT,
    email TEXT,
    endereco TEXT,
    cidade TEXT,
    estado TEXT,
    cep TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Tabela de funcionários
  db.run(`CREATE TABLE IF NOT EXISTS funcionarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cpf TEXT NOT NULL UNIQUE,
    telefone TEXT,
    email TEXT,
    cargo TEXT NOT NULL,
    salario REAL,
    data_admissao DATE,
    endereco TEXT,
    cidade TEXT,
    estado TEXT,
    cep TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Criar usuário admin padrão (senha: admin123)
  const bcrypt = require('bcryptjs');
  const senhaHash = bcrypt.hashSync('admin123', 10);
  
  db.get('SELECT * FROM usuarios WHERE login = ?', ['admin'], (err, row) => {
    if (err) {
      console.error('Erro ao verificar usuário admin:', err);
      return;
    }
    if (!row) {
      db.run(
        `INSERT INTO usuarios (nome, email, login, senha, perfil) 
         VALUES (?, ?, ?, ?, ?)`,
        ['Administrador', 'admin@oficina.com', 'admin', senhaHash, 'Administrador'],
        (err) => {
          if (err) {
            console.error('Erro ao criar usuário admin:', err);
          } else {
            console.log('Usuário admin criado: login=admin, senha=admin123');
          }
        }
      );
    }
  });

  console.log('Banco de dados inicializado com sucesso!');
});

module.exports = db;

