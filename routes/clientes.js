const express = require('express');
const router = express.Router();
const db = require('../db/database');

// Listar todos os clientes
router.get('/', (req, res) => {
  db.all('SELECT * FROM clientes ORDER BY id', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar clientes', details: err.message });
    }
    res.json(rows);
  });
});

// Buscar cliente por ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM clientes WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar cliente', details: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }
    res.json(row);
  });
});

// Criar novo cliente
router.post('/', (req, res) => {
  const { nome, cpf, telefone, email, endereco, cidade, estado, cep } = req.body;

  // Validações
  if (!nome) {
    return res.status(400).json({ error: 'Nome é obrigatório' });
  }

  db.run(
    `INSERT INTO clientes (nome, cpf, telefone, email, endereco, cidade, estado, cep) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [nome, cpf || null, telefone || null, email || null, endereco || null, cidade || null, estado || null, cep || null],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'CPF já cadastrado' });
        }
        return res.status(500).json({ error: 'Erro ao criar cliente', details: err.message });
      }
      res.status(201).json({ 
        id: this.lastID, 
        nome,
        message: 'Cliente criado com sucesso' 
      });
    }
  );
});

// Atualizar cliente
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { nome, cpf, telefone, email, endereco, cidade, estado, cep } = req.body;

  if (!nome) {
    return res.status(400).json({ error: 'Nome é obrigatório' });
  }

  db.run(
    `UPDATE clientes 
     SET nome = ?, cpf = ?, telefone = ?, email = ?, endereco = ?, cidade = ?, estado = ?, cep = ?, updated_at = CURRENT_TIMESTAMP 
     WHERE id = ?`,
    [nome, cpf || null, telefone || null, email || null, endereco || null, cidade || null, estado || null, cep || null, id],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'CPF já cadastrado' });
        }
        return res.status(500).json({ error: 'Erro ao atualizar cliente', details: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Cliente não encontrado' });
      }
      res.json({ message: 'Cliente atualizado com sucesso' });
    }
  );
});

// Deletar cliente
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM clientes WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erro ao deletar cliente', details: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }
    res.json({ message: 'Cliente deletado com sucesso' });
  });
});

module.exports = router;


