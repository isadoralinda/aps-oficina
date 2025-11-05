const express = require('express');
const router = express.Router();
const db = require('../db/database');

// Listar todos os funcionários
router.get('/', (req, res) => {
  db.all('SELECT * FROM funcionarios ORDER BY id', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar funcionários', details: err.message });
    }
    res.json(rows);
  });
});

// Buscar funcionário por ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM funcionarios WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar funcionário', details: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Funcionário não encontrado' });
    }
    res.json(row);
  });
});

// Criar novo funcionário
router.post('/', (req, res) => {
  const { nome, cpf, telefone, email, cargo, salario, data_admissao, endereco, cidade, estado, cep } = req.body;

  // Validações
  if (!nome || !cpf || !cargo) {
    return res.status(400).json({ error: 'Nome, CPF e cargo são obrigatórios' });
  }

  db.run(
    `INSERT INTO funcionarios (nome, cpf, telefone, email, cargo, salario, data_admissao, endereco, cidade, estado, cep) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [nome, cpf, telefone || null, email || null, cargo, salario || null, data_admissao || null, endereco || null, cidade || null, estado || null, cep || null],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'CPF já cadastrado' });
        }
        return res.status(500).json({ error: 'Erro ao criar funcionário', details: err.message });
      }
      res.status(201).json({ 
        id: this.lastID, 
        nome,
        message: 'Funcionário criado com sucesso' 
      });
    }
  );
});

// Atualizar funcionário
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { nome, cpf, telefone, email, cargo, salario, data_admissao, endereco, cidade, estado, cep } = req.body;

  if (!nome || !cpf || !cargo) {
    return res.status(400).json({ error: 'Nome, CPF e cargo são obrigatórios' });
  }

  db.run(
    `UPDATE funcionarios 
     SET nome = ?, cpf = ?, telefone = ?, email = ?, cargo = ?, salario = ?, data_admissao = ?, endereco = ?, cidade = ?, estado = ?, cep = ?, updated_at = CURRENT_TIMESTAMP 
     WHERE id = ?`,
    [nome, cpf, telefone || null, email || null, cargo, salario || null, data_admissao || null, endereco || null, cidade || null, estado || null, cep || null, id],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'CPF já cadastrado' });
        }
        return res.status(500).json({ error: 'Erro ao atualizar funcionário', details: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Funcionário não encontrado' });
      }
      res.json({ message: 'Funcionário atualizado com sucesso' });
    }
  );
});

// Deletar funcionário
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM funcionarios WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erro ao deletar funcionário', details: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Funcionário não encontrado' });
    }
    res.json({ message: 'Funcionário deletado com sucesso' });
  });
});

module.exports = router;


