const express = require('express');
const router = express.Router();
const db = require('../db/database');
const bcrypt = require('bcryptjs');

// Listar todos os usuários
router.get('/', (req, res) => {
  db.all('SELECT id, nome, email, login, perfil, created_at FROM usuarios ORDER BY id', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar usuários', details: err.message });
    }
    res.json(rows);
  });
});

// Buscar usuário por ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT id, nome, email, login, perfil FROM usuarios WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar usuário', details: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    res.json(row);
  });
});

// Criar novo usuário
router.post('/', (req, res) => {
  const { nome, email, login, senha, perfil } = req.body;

  // Validações
  if (!nome || !email || !login || !senha || !perfil) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
  }

  // Criptografar senha
  const senhaHash = bcrypt.hashSync(senha, 10);

  db.run(
    `INSERT INTO usuarios (nome, email, login, senha, perfil) 
     VALUES (?, ?, ?, ?, ?)`,
    [nome, email, login, senhaHash, perfil],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'Email ou login já cadastrado' });
        }
        return res.status(500).json({ error: 'Erro ao criar usuário', details: err.message });
      }
      res.status(201).json({ 
        id: this.lastID, 
        nome, 
        email, 
        login, 
        perfil,
        message: 'Usuário criado com sucesso' 
      });
    }
  );
});

// Atualizar usuário
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { nome, email, login, senha, perfil } = req.body;

  if (!nome || !email || !login || !perfil) {
    return res.status(400).json({ error: 'Campos obrigatórios: nome, email, login, perfil' });
  }

  // Se senha foi fornecida, atualizar também
  if (senha) {
    const senhaHash = bcrypt.hashSync(senha, 10);
    db.run(
      `UPDATE usuarios 
       SET nome = ?, email = ?, login = ?, senha = ?, perfil = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [nome, email, login, senhaHash, perfil, id],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Email ou login já cadastrado' });
          }
          return res.status(500).json({ error: 'Erro ao atualizar usuário', details: err.message });
        }
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Usuário não encontrado' });
        }
        res.json({ message: 'Usuário atualizado com sucesso' });
      }
    );
  } else {
    // Atualizar sem senha
    db.run(
      `UPDATE usuarios 
       SET nome = ?, email = ?, login = ?, perfil = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [nome, email, login, perfil, id],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Email ou login já cadastrado' });
          }
          return res.status(500).json({ error: 'Erro ao atualizar usuário', details: err.message });
        }
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Usuário não encontrado' });
        }
        res.json({ message: 'Usuário atualizado com sucesso' });
      }
    );
  }
});

// Deletar usuário
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM usuarios WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erro ao deletar usuário', details: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    res.json({ message: 'Usuário deletado com sucesso' });
  });
});

module.exports = router;


