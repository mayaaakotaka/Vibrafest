# 🐛 Erros Comuns e Soluções - Vibrafest

Este documento lista os erros mais comuns que podem ocorrer durante o desenvolvimento e execução do sistema, com suas respectivas soluções.

---

## 📋 Índice

1. [Erros de Banco de Dados](#erros-de-banco-de-dados)
2. [Erros de TypeScript](#erros-de-typescript)
3. [Erros de Conexão](#erros-de-conexão)
4. [Erros de Autenticação](#erros-de-autenticação)
5. [Erros de CORS](#erros-de-cors)
6. [Erros de Dependências](#erros-de-dependências)
7. [Erros de Porta](#erros-de-porta)

---

## 🗄️ Erros de Banco de Dados

### ❌ Erro: `Table 'nome_banco.fm_eventos' doesn't exist`

**Mensagem de Erro:**
```
Error: Table 'info22_maya.fm_eventos' doesn't exist
```

**Causa:**
As migrações do banco de dados não foram executadas. As tabelas ainda não foram criadas.

**Solução:**
1. Certifique-se de estar na pasta `backend`:
   ```bash
   cd backend
   ```

2. Execute as migrações:
   ```bash
   npx sequelize-cli db:migrate
   ```

3. Verifique se as tabelas foram criadas:
   ```sql
   SHOW TABLES;
   ```
   Deve mostrar: `fm_usuarios`, `fm_eventos`, `fm_bandas`, `fm_avaliacoes`, `fm_plateia`, `fm_votacoes`

**Prevenção:**
- Sempre execute as migrações após clonar o projeto
- Verifique se o arquivo `.env` está configurado corretamente
- Certifique-se de que o banco de dados foi criado antes de rodar as migrações

---

### ❌ Erro: `Unknown database 'nome_banco'`

**Mensagem de Erro:**
```
Error: Unknown database 'festival_musica'
```

**Causa:**
O banco de dados não foi criado no MySQL.

**Solução:**
1. Acesse o MySQL:
   ```bash
   mysql -u root -p
   ```

2. Crie o banco de dados:
   ```sql
   CREATE DATABASE festival_musica;
   ```

3. Verifique se foi criado:
   ```sql
   SHOW DATABASES;
   ```

4. Verifique o arquivo `.env` na pasta `backend`:
   ```env
   MYSQL_DB=festival_musica
   ```

---

### ❌ Erro: `Access denied for user`

**Mensagem de Erro:**
```
Error: Access denied for user 'root'@'localhost'
```

**Causa:**
Credenciais incorretas no arquivo `.env` ou usuário sem permissões.

**Solução:**
1. Verifique o arquivo `.env` na pasta `backend`:
   ```env
   MYSQL_USER=root
   MYSQL_PASSWORD=sua_senha_correta
   MYSQL_HOST=localhost
   MYSQL_PORT=3306
   ```

2. Teste a conexão manualmente:
   ```bash
   mysql -u root -p
   ```

3. Se necessário, crie um usuário específico:
   ```sql
   CREATE USER 'festival_user'@'localhost' IDENTIFIED BY 'senha_segura';
   GRANT ALL PRIVILEGES ON festival_musica.* TO 'festival_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

---

### ❌ Erro: `Cannot add foreign key constraint`

**Mensagem de Erro:**
```
Error: Cannot add foreign key constraint
```

**Causa:**
Tentativa de criar chave estrangeira para tabela que não existe ou ordem incorreta de migrações.

**Solução:**
1. Verifique se todas as tabelas referenciadas existem:
   ```sql
   SHOW TABLES;
   ```

2. Execute as migrações na ordem correta:
   ```bash
   npx sequelize-cli db:migrate
   ```
   As migrações devem ser executadas na ordem:
   - `create-usuario.js` (primeiro)
   - `create-evento.js`
   - `create-banda.js` (depende de usuario e evento)
   - `create-avaliacao.js` (depende de banda e usuario)
   - `create-plateia.js`
   - `create-votacao.js` (depende de banda, plateia e evento)

3. Se necessário, desfaça e refaça as migrações:
   ```bash
   npx sequelize-cli db:migrate:undo:all
   npx sequelize-cli db:migrate
   ```

---

### ❌ Erro: `Referencing column and referenced column are incompatible`

**Mensagem de Erro:**
```
ERROR: Referencing column 'usuarioId' and referenced column 'id' in foreign key constraint 
'fm_bandas_ibfk_2' are incompatible.
```

**Causa:**
Incompatibilidade de tipos entre a coluna da chave estrangeira e a coluna referenciada. Por exemplo:
- Tabela `fm_usuarios.id` usa `INTEGER`
- Tabela `fm_bandas.usuarioId` usa `INTEGER.UNSIGNED`

No MySQL, esses tipos são incompatíveis para chaves estrangeiras.

**Solução:**
1. Verifique os tipos nas migrações. Todas devem usar o mesmo tipo:
   ```javascript
   // ✅ CORRETO - Todos usando INTEGER.UNSIGNED
   type: Sequelize.INTEGER.UNSIGNED
   
   // ❌ ERRADO - Mistura de tipos
   type: Sequelize.INTEGER  // na tabela pai
   type: Sequelize.INTEGER.UNSIGNED  // na tabela filha
   ```

2. Corrija a migração de `fm_usuarios` para usar `INTEGER.UNSIGNED`:
   ```javascript
   id: {
     allowNull: false,
     autoIncrement: true,
     primaryKey: true,
     type: Sequelize.INTEGER.UNSIGNED  // ✅ Use UNSIGNED
   }
   ```

3. Se a tabela já foi criada, desfaça as migrações e refaça:
   ```bash
   npx sequelize-cli db:migrate:undo:all
   npx sequelize-cli db:migrate
   ```

4. Ou altere a tabela manualmente no MySQL:
   ```sql
   ALTER TABLE fm_usuarios MODIFY id INT UNSIGNED AUTO_INCREMENT;
   ```

---

### ❌ Erro: `Duplicate entry for key`

**Mensagem de Erro:**
```
Error: Duplicate entry 'email@exemplo.com' for key 'email'
```

**Causa:**
Tentativa de inserir registro com valor único duplicado (ex: e-mail já cadastrado).

**Solução:**
1. Verifique se o registro já existe:
   ```sql
   SELECT * FROM fm_usuarios WHERE email = 'email@exemplo.com';
   ```

2. Use UPDATE ao invés de CREATE se o registro já existe

3. No código, adicione validação antes de criar:
   ```typescript
   const usuarioExistente = await Usuario.findOne({ where: { email } });
   if (usuarioExistente) {
     return res.status(400).json({ message: 'E-mail já cadastrado' });
   }
   ```

---

## 🔷 Erros de TypeScript

### ❌ Erro: `This comparison appears to be unintentional because the types have no overlap`

**Mensagem de Erro:**
```
error TS2367: This comparison appears to be unintentional because the types '"USUARIO"' and '"ADMIN"' have no overlap.
```

**Causa:**
Tipo TypeScript não inclui todos os valores do ENUM do banco de dados.

**Solução:**
1. Verifique o modelo (ex: `Usuario.ts`):
   ```typescript
   // ❌ ERRADO
   public tipo!: 'USUARIO' | 'JURADO';
   
   // ✅ CORRETO
   public tipo!: 'ADMIN' | 'JURADO' | 'USUARIO';
   ```

2. Certifique-se de que o tipo TypeScript corresponde ao ENUM do Sequelize:
   ```typescript
   tipo: {
     type: DataTypes.ENUM('ADMIN', 'JURADO', 'USUARIO'),
     allowNull: false,
   }
   ```

---

### ❌ Erro: `Cannot find module 'models/Usuario'`

**Mensagem de Erro:**
```
Error: Cannot find module 'models/Usuario'
```

**Causa:**
Caminho de importação incorreto ou configuração de paths no `tsconfig.json` incorreta.

**Solução:**
1. Verifique o caminho de importação:
   ```typescript
   // ❌ ERRADO (se baseUrl = "./src")
   import { Usuario } from 'models/Usuario';
   
   // ✅ CORRETO
   import { Usuario } from '../models/Usuario';
   ```

2. Ou configure paths no `tsconfig.json`:
   ```json
   {
     "compilerOptions": {
       "baseUrl": "./src",
       "paths": {
         "models/*": ["models/*"]
       }
     }
   }
   ```

---

### ❌ Erro: `Property 'X' does not exist on type 'Y'`

**Mensagem de Erro:**
```
error TS2339: Property 'tipo' does not exist on type 'Usuario'
```

**Causa:**
Propriedade não declarada no modelo TypeScript.

**Solução:**
1. Adicione a propriedade no modelo:
   ```typescript
   export class Usuario extends Model {
     public id!: number;
     public nome!: string;
     public tipo!: 'ADMIN' | 'JURADO' | 'USUARIO';
     // ... outras propriedades
   }
   ```

2. Certifique-se de que a propriedade está no `Usuario.init()` também.

---

## 🔌 Erros de Conexão

### ❌ Erro: `ECONNREFUSED` ou `Connection refused`

**Mensagem de Erro:**
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Causa:**
MySQL não está rodando ou porta incorreta.

**Solução:**
1. Verifique se o MySQL está rodando:
   ```bash
   # Windows
   services.msc  # Procure por MySQL
   
   # Linux/Mac
   sudo systemctl status mysql
   ```

2. Inicie o MySQL se necessário:
   ```bash
   # Windows
   net start MySQL
   
   # Linux/Mac
   sudo systemctl start mysql
   ```

3. Verifique a porta no `.env`:
   ```env
   MYSQL_PORT=3306
   ```

---

### ❌ Erro: `getaddrinfo ENOTFOUND`

**Mensagem de Erro:**
```
Error: getaddrinfo ENOTFOUND localhost
```

**Causa:**
Problema de DNS ou hostname incorreto.

**Solução:**
1. Use `127.0.0.1` ao invés de `localhost` no `.env`:
   ```env
   MYSQL_HOST=127.0.0.1
   ```

2. Ou verifique o arquivo `hosts` do sistema.

---

## 🔐 Erros de Autenticação

### ❌ Erro: `JWT_SECRET is not defined`

**Mensagem de Erro:**
```
Error: JWT_SECRET is not defined
```

**Causa:**
Variável de ambiente `JWT_SECRET` não configurada.

**Solução:**
1. Adicione no arquivo `.env` na pasta `backend`:
   ```env
   JWT_SECRET=sua_chave_secreta_super_segura_aqui
   ```

2. Use uma string aleatória e segura (mínimo 32 caracteres recomendado)

3. Reinicie o servidor após adicionar.

---

### ❌ Erro: `Invalid token` ou `Token expired`

**Mensagem de Erro:**
```
Error: Invalid token
```

**Causa:**
Token JWT inválido ou expirado.

**Solução:**
1. Faça login novamente para obter um novo token

2. Verifique se o token está sendo enviado corretamente no header:
   ```javascript
   headers: {
     'Authorization': `Bearer ${token}`
   }
   ```

3. Verifique se o `JWT_SECRET` é o mesmo usado para gerar o token

---

## 🌐 Erros de CORS

### ❌ Erro: `CORS policy: No 'Access-Control-Allow-Origin' header`

**Mensagem de Erro:**
```
Access to fetch at 'http://localhost:3000/eventos' from origin 'http://localhost:8000' has been blocked by CORS policy
```

**Causa:**
CORS não configurado no backend ou frontend sendo servido de forma incorreta.

**Solução:**
1. Verifique se o CORS está habilitado no `server.ts`:
   ```typescript
   import cors from 'cors';
   app.use(cors());
   ```

2. Certifique-se de usar um servidor HTTP para o frontend (não abrir HTML direto):
   ```bash
   python -m http.server 8000
   # ou
   http-server -p 8000
   ```

3. Se necessário, configure CORS específico:
   ```typescript
   app.use(cors({
     origin: 'http://localhost:8000',
     credentials: true
   }));
   ```

---

## 📦 Erros de Dependências

### ❌ Erro: `Cannot find module 'X'`

**Mensagem de Erro:**
```
Error: Cannot find module 'express'
```

**Causa:**
Dependências não instaladas.

**Solução:**
1. Instale as dependências:
   ```bash
   cd backend
   npm install
   ```

2. Se o erro persistir, limpe e reinstale:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

3. Verifique se o módulo está no `package.json`:
   ```json
   {
     "dependencies": {
       "express": "^4.18.2"
     }
   }
   ```

---

### ❌ Erro: `Module not found: Can't resolve 'X'`

**Mensagem de Erro:**
```
Module not found: Can't resolve 'bcrypt'
```

**Causa:**
Dependência não instalada ou versão incompatível.

**Solução:**
1. Instale a dependência:
   ```bash
   npm install bcrypt
   npm install --save-dev @types/bcrypt
   ```

2. Para TypeScript, instale também os tipos:
   ```bash
   npm install --save-dev @types/express @types/node
   ```

---

## 🔌 Erros de Porta

### ❌ Erro: `Port 3000 already in use`

**Mensagem de Erro:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Causa:**
Porta já está sendo usada por outro processo.

**Solução:**
1. Encontre o processo usando a porta:
   ```bash
   # Windows
   netstat -ano | findstr :3000
   
   # Linux/Mac
   lsof -i :3000
   ```

2. Encerre o processo ou mude a porta no `.env`:
   ```env
   PORT=3001
   ```

3. Reinicie o servidor.

---

### ❌ Erro: `Port 8000 already in use`

**Mensagem de Erro:**
```
Error: Port 8000 is already in use
```

**Causa:**
Outro servidor HTTP já está usando a porta 8000.

**Solução:**
1. Use outra porta:
   ```bash
   python -m http.server 8001
   ```

2. Ou encerre o processo que está usando a porta 8000.

---

## 🔄 Erros de Migração

### ❌ Erro: `Cannot find "config/config.json"`

**Mensagem de Erro:**
```
ERROR: Cannot find "C:\Users\HP\Documents\Vibrafest\backend\config\config.json". 
Have you run "sequelize init"?
```

**Causa:**
O Sequelize CLI está procurando o arquivo de configuração no local padrão, mas o projeto usa uma estrutura diferente.

**Solução:**
1. Crie o arquivo `.sequelizerc` na pasta `backend`:
   ```javascript
   const path = require('path');
   
   module.exports = {
     'config': path.resolve('src', 'config', 'config.js'),
     'models-path': path.resolve('src', 'models'),
     'seeders-path': path.resolve('src', 'seeders'),
     'migrations-path': path.resolve('src', 'migrations')
   };
   ```

2. Verifique se o arquivo `src/config/config.js` existe e está configurado corretamente

3. Certifique-se de que o arquivo `.env` está na pasta `backend` (raiz do backend)

4. Tente executar as migrações novamente:
   ```bash
   cd backend
   npx sequelize-cli db:migrate
   ```

---

### ❌ Erro: `Migration X was already executed`

**Mensagem de Erro:**
```
Error: Migration 20250507120000-create-evento was already executed
```

**Causa:**
Migração já foi executada anteriormente.

**Solução:**
1. Se quiser reexecutar, desfaça primeiro:
   ```bash
   npx sequelize-cli db:migrate:undo
   ```

2. Ou desfaça todas e refaça:
   ```bash
   npx sequelize-cli db:migrate:undo:all
   npx sequelize-cli db:migrate
   ```

3. Para ambiente de desenvolvimento, pode limpar o banco:
   ```sql
   DROP DATABASE festival_musica;
   CREATE DATABASE festival_musica;
   ```
   Depois execute as migrações novamente.

---

## 🐛 Erros de Runtime

### ❌ Erro: `Cannot read property 'X' of undefined`

**Mensagem de Erro:**
```
TypeError: Cannot read property 'nome' of undefined
```

**Causa:**
Tentativa de acessar propriedade de objeto que é `undefined` ou `null`.

**Solução:**
1. Adicione validação antes de acessar:
   ```typescript
   // ❌ ERRADO
   const nome = usuario.nome;
   
   // ✅ CORRETO
   if (!usuario) {
     return res.status(404).json({ message: 'Usuário não encontrado' });
   }
   const nome = usuario.nome;
   ```

2. Use optional chaining (TypeScript/JavaScript moderno):
   ```typescript
   const nome = usuario?.nome;
   ```

---

### ❌ Erro: `JSON.parse: unexpected character`

**Mensagem de Erro:**
```
SyntaxError: Unexpected token in JSON at position X
```

**Causa:**
Tentativa de fazer parse de string que não é JSON válido.

**Solução:**
1. Valide antes de fazer parse:
   ```typescript
   try {
     const integrantes = JSON.parse(banda.integrantes);
   } catch (error) {
     console.error('Erro ao fazer parse:', error);
     integrantes = [];
   }
   ```

2. Verifique se o dado está no formato correto antes de salvar.

---

## 📝 Checklist de Verificação

Antes de reportar um erro, verifique:

- [ ] Banco de dados criado e migrações executadas
- [ ] Arquivo `.env` configurado corretamente
- [ ] Dependências instaladas (`npm install`)
- [ ] MySQL está rodando
- [ ] Portas 3000 e 8000 estão livres
- [ ] TypeScript compila sem erros (`npm run build`)
- [ ] CORS configurado no backend
- [ ] Frontend sendo servido por servidor HTTP (não arquivo direto)

---

## 🆘 Como Reportar Erros

Ao reportar um erro, inclua:

1. **Mensagem de erro completa** (copie e cole)
2. **Stack trace** (se houver)
3. **Passos para reproduzir** o erro
4. **Versões**:
   - Node.js: `node --version`
   - npm: `npm --version`
   - MySQL: `mysql --version`
5. **Configuração do `.env`** (sem senhas!)
6. **Logs do servidor** (últimas 50 linhas)

---

## 📚 Recursos Adicionais

- **Documentação Completa**: `DOCUMENTACAO_COMPLETA.md`
- **Guia de Execução**: `GUIA_EXECUCAO.md`
- **Resumo para Apresentação**: `RESUMO_APRESENTACAO.md`

---

**Última atualização:** 2024

