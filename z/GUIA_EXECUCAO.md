# 🎵 Guia de Execução - Festival de Música IFPR

Este guia explica como rodar o site completo (frontend + backend).

## 📋 Pré-requisitos

Antes de começar, você precisa ter instalado:
- **Node.js** (versão 16 ou superior) - [Download aqui](https://nodejs.org/)
- **MySQL** - Banco de dados
- **Git** (opcional) - Para clonar o repositório

---

## 🔧 Passo 1: Configurar o Backend

### 1.1. Instalar dependências do backend

Abra o terminal na pasta do projeto e execute:

```bash
cd backend
npm installcd
```

### 1.2. Configurar o banco de dados MySQL

Crie um arquivo `.env` na pasta `backend` com as seguintes variáveis:

```env
# Configurações do MySQL
MYSQL_USER=seu_usuario
MYSQL_PASSWORD=sua_senha
MYSQL_DB=nome_do_banco
MYSQL_HOST=localhost
MYSQL_PORT=3306

# Porta do servidor
PORT=3000

# JWT Secret (para autenticação)
JWT_SECRET=seu_secret_aqui_qualquer_string_aleatoria
```

**Exemplo de `.env`:**
```env
MYSQL_USER=root
MYSQL_PASSWORD=123456
MYSQL_DB=festival_musica
MYSQL_HOST=localhost
MYSQL_PORT=3306
PORT=3000
JWT_SECRET=minha_chave_secreta_super_segura_2024
```

### 1.3. Criar o banco de dados

1. Abra o MySQL (via terminal ou MySQL Workbench)
2. Execute o comando para criar o banco:

```sql
CREATE DATABASE festival_musica;
```

### 1.4. Executar as migrações

As migrações criam as tabelas no banco de dados:

```bash
cd backend
npx sequelize-cli db:migrate
```

---

## 🚀 Passo 2: Iniciar o Backend (API)

### Opção A: Modo Desenvolvimento (com auto-reload)

```bash
cd backend
npm run start-dev
```

O servidor iniciará na porta **3000** (ou a porta definida no `.env`).

Você verá a mensagem:
```
Servidor rodando na porta 3000
```

### Opção B: Modo Produção

```bash
cd backend
npm run build
node dist/server.js
```

---

## 🌐 Passo 3: Servir o Frontend

O frontend são arquivos HTML/CSS/JavaScript estáticos. Você tem **3 opções**:

### Opção 1: Usar um servidor HTTP simples (Recomendado)

#### Com Python (se tiver instalado):

**Python 3:**
```bash
# Na pasta raiz do projeto (Vibrafest)
python -m http.server 8000
```

**Python 2:**
```bash
python -m SimpleHTTPServer 8000
```

#### Com Node.js (http-server):

```bash
# Instalar globalmente (uma vez só)
npm install -g http-server

# Na pasta raiz do projeto (Vibrafest)
http-server -p 8000
```

#### Com PHP (se tiver instalado):

```bash
# Na pasta raiz do projeto (Vibrafest)
php -S localhost:8000
```

### Opção 2: Abrir direto no navegador (Limitado)

⚠️ **Atenção:** Esta opção pode ter problemas com CORS e algumas funcionalidades podem não funcionar.

1. Abra o arquivo `index.html` diretamente no navegador
2. **Problema:** As chamadas à API podem falhar devido a políticas de segurança do navegador

### Opção 3: Usar Live Server (VS Code)

Se você usa o VS Code:

1. Instale a extensão **"Live Server"**
2. Clique com botão direito no arquivo `index.html`
3. Selecione **"Open with Live Server"**

---

## ✅ Passo 4: Acessar o Site

1. **Backend (API):** http://localhost:3000
   - Teste acessando: http://localhost:3000/
   - Deve retornar um JSON com informações da API

2. **Frontend (Site):** http://localhost:8000
   - Abra no navegador: http://localhost:8000/index.html
   - Ou simplesmente: http://localhost:8000

---

## 🎯 Estrutura de URLs

### Frontend:
- **Página Principal:** http://localhost:8000/index.html
- **Login/Cadastro:** http://localhost:8000/login.html
- **Gerenciamento de Usuários:** http://localhost:8000/usuarios.html

### Backend (API):
- **Base URL:** http://localhost:3000
- **Usuários:** http://localhost:3000/usuarios
  - `GET /usuarios` - Listar usuários
  - `POST /usuarios` - Criar usuário
  - `PUT /usuarios/:id` - Atualizar usuário
  - `DELETE /usuarios/:id` - Deletar usuário

---

## 🔍 Verificar se está funcionando

### 1. Testar o Backend:

Abra no navegador ou use o terminal:

```bash
curl http://localhost:3000/
```

Deve retornar um JSON com informações da API.

### 2. Testar o Frontend:

1. Abra http://localhost:8000 no navegador
2. Clique em "Login / Cadastro"
3. Tente criar uma conta
4. Verifique se aparece mensagem de sucesso/erro

---

## ⚠️ Problemas Comuns

### Erro: "Cannot connect to API"
- **Solução:** Verifique se o backend está rodando na porta 3000
- Verifique se o arquivo `.env` está configurado corretamente

### Erro: "CORS policy"
- **Solução:** O backend já tem CORS habilitado. Certifique-se de usar um servidor HTTP (não abrir o HTML direto)

### Erro: "Database connection failed"
- **Solução:** 
  - Verifique se o MySQL está rodando
  - Confira as credenciais no arquivo `.env`
  - Verifique se o banco de dados foi criado

### Erro: "Port 3000 already in use"
- **Solução:** Altere a porta no `.env` ou pare o processo que está usando a porta 3000

---

## 📝 Resumo Rápido

```bash
# 1. Configurar .env na pasta backend
# 2. Criar banco de dados MySQL
# 3. Rodar migrações
cd backend
npm install
npx sequelize-cli db:migrate

# 4. Iniciar backend
npm run start-dev

# 5. Em outro terminal, iniciar frontend
cd ..
python -m http.server 8000
# ou
http-server -p 8000

# 6. Acessar http://localhost:8000
```

---

## 🎓 Para Desenvolvimento

- **Backend:** http://localhost:3000
- **Frontend:** http://localhost:8000
- **Documentação da API:** http://localhost:3000/docs (se configurado Swagger)

---

## 📞 Próximos Passos

Após conseguir rodar o site:
1. Teste o cadastro de usuários
2. Teste o login (pode precisar implementar a rota de login no backend)
3. Explore as funcionalidades do sistema

Boa sorte com seu TCC! 🎉

