const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '..', 'db', 'oficina.db');
const db = new sqlite3.Database(dbPath);

// Usuários para adicionar
const usuarios = [
  {
    nome: 'Lia Silveira',
    email: 'lia.silveira@oficina.com',
    login: 'lia.silveira',
    senha: 'lia123',
    perfil: 'Usuário'
  },
  {
    nome: 'Joana Silveira',
    email: 'joana.silveira@oficina.com',
    login: 'joana.silveira',
    senha: 'joana123',
    perfil: 'Usuário'
  }
];

console.log('Adicionando usuários ao banco de dados...\n');

let adicionados = 0;
let erros = 0;

usuarios.forEach((usuario, index) => {
  // Verificar se o usuário já existe
  db.get(
    'SELECT * FROM usuarios WHERE email = ? OR login = ?',
    [usuario.email, usuario.login],
    (err, row) => {
      if (err) {
        console.error(`Erro ao verificar usuário ${usuario.nome}:`, err.message);
        erros++;
        return;
      }

      if (row) {
        console.log(`⚠️  Usuário ${usuario.nome} já existe (email: ${usuario.email} ou login: ${usuario.login})`);
        return;
      }

      // Criptografar senha
      const senhaHash = bcrypt.hashSync(usuario.senha, 10);

      // Inserir usuário
      db.run(
        `INSERT INTO usuarios (nome, email, login, senha, perfil) 
         VALUES (?, ?, ?, ?, ?)`,
        [usuario.nome, usuario.email, usuario.login, senhaHash, usuario.perfil],
        function(err) {
          if (err) {
            console.error(`❌ Erro ao adicionar ${usuario.nome}:`, err.message);
            erros++;
          } else {
            console.log(`✅ ${usuario.nome} adicionado com sucesso!`);
            console.log(`   - Email/Login: ${usuario.login}`);
            console.log(`   - Senha: ${usuario.senha}`);
            console.log(`   - Perfil: ${usuario.perfil}\n`);
            adicionados++;
          }

          // Fechar conexão quando terminar
          if (adicionados + erros === usuarios.length) {
            console.log(`\n📊 Resumo: ${adicionados} usuário(s) adicionado(s), ${erros} erro(s)`);
            db.close((err) => {
              if (err) {
                console.error('Erro ao fechar banco de dados:', err.message);
              } else {
                console.log('✅ Processo concluído!');
              }
              process.exit(0);
            });
          }
        }
      );
    }
  );
});


