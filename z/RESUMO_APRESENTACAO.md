# 🎵 Vibrafest - Resumo para Apresentação

## Sistema de Festival de Música IFPR Campus Paranaguá

---

## 📌 O que é o Vibrafest?

O **Vibrafest** é um sistema web completo desenvolvido para gerenciar o festival de música do IFPR Campus Paranaguá. O sistema permite que administradores organizem eventos, bandas se inscrevam, jurados avaliem e o público vote nas suas bandas favoritas.

---

## 🎯 Objetivo do Sistema

Criar uma plataforma digital que facilite:
- ✅ Organização de eventos musicais
- ✅ Inscrição de bandas
- ✅ Avaliação por jurados
- ✅ Votação popular
- ✅ Divulgação da cultura local do Litoral Paranaense

---

## 👥 Quem usa o sistema?

### 1. **Administrador**
- Cria eventos do festival
- Gerencia inscrições
- Controla votação popular
- Avalia bandas

### 2. **Jurado**
- Avalia bandas inscritas
- Atribui notas e comentários
- Gerencia votação popular

### 3. **Usuário (Banda)**
- Cadastra sua banda
- Inscreve em eventos
- Acompanha status da inscrição
- Edita informações enquanto inscrições estão abertas

### 4. **Plateia (Público)**
- Acessa o site sem cadastro completo
- Vota na banda favorita usando CPF ou matrícula IFPR
- Participa da escolha popular

---

## 🏗️ Como funciona? (Arquitetura)

O sistema é dividido em duas partes principais:

### **Frontend** (Interface)
- Páginas web em HTML, CSS e JavaScript
- Interface visual para os usuários
- Comunica com o backend através de requisições HTTP

### **Backend** (API)
- Servidor em Node.js/TypeScript
- Processa requisições
- Gerencia banco de dados MySQL
- Aplica regras de negócio

**Comunicação:**
```
Usuário → Frontend → Backend → Banco de Dados
         ← Resposta ← Resposta ← Dados
```

---

## 💾 Banco de Dados

O sistema utiliza **6 tabelas principais**:

### 1. **Usuários** (`fm_usuarios`)
Armazena: Administradores, Jurados e Usuários comuns
- Nome, e-mail, senha (criptografada), tipo de perfil

### 2. **Eventos** (`fm_eventos`)
Armazena: Informações dos eventos do festival
- Nome, data, descrição, regulamento, status, votação aberta/fechada

### 3. **Bandas** (`fm_bandas`)
Armazena: Bandas inscritas nos eventos
- Nome da banda, integrantes, gênero, música, áudio, status

### 4. **Avaliações** (`fm_avaliacoes`)
Armazena: Notas e comentários dos jurados
- Nota (0-10), comentários, qual banda, qual jurado

### 5. **Plateia** (`fm_plateia`)
Armazena: Membros do público
- CPF ou matrícula IFPR, nome

### 6. **Votações** (`fm_votacoes`)
Armazena: Votos da plateia
- Qual banda, qual membro da plateia, qual evento

**Relacionamentos:**
- Um evento pode ter várias bandas
- Uma banda pode ter várias avaliações
- Uma banda pode receber vários votos
- Um usuário pode ter várias bandas
- Um jurado pode avaliar várias bandas

---

## 🔄 Fluxo Principal do Sistema

### **1. Administrador cria evento**
```
Admin → Cria evento → Define data, regulamento, critérios
     → Abre inscrições → Bandas podem se inscrever
```

### **2. Banda se inscreve**
```
Usuário → Faz login → Cadastra banda → Preenche dados
       → Seleciona evento → Inscrição registrada
```

### **3. Jurado avalia**
```
Jurado → Seleciona evento → Vê lista de bandas
      → Atribui nota (0-10) → Adiciona comentários
      → Salva avaliação
```

### **4. Administrador abre votação**
```
Admin → Seleciona evento → Abre votação popular
     → Plateia pode votar
```

### **5. Plateia vota**
```
Público → Acessa site → Informa CPF/matrícula → Vê bandas
       → Escolhe favorita → Voto registrado
```

### **6. Sistema calcula resultados**
```
Sistema → Média das notas dos jurados (70%)
       → Votos da plateia normalizados (30%)
       → Média final = (Jurados × 0.7) + (Plateia × 0.3)
```

---

## 🎨 Funcionalidades Principais

### ✅ **Cadastro e Autenticação**
- Usuários se cadastram com e-mail e senha
- Senhas são criptografadas (segurança)
- Login gera token de autenticação
- Plateia acessa apenas com CPF/matrícula

### ✅ **Gerenciamento de Eventos**
- Criar eventos com todas as informações
- Controlar status (rascunho, inscrições abertas, etc.)
- Abrir/encerrar inscrições
- Abrir/encerrar votação popular

### ✅ **Inscrição de Bandas**
- Cadastro completo da banda
- Lista de integrantes com funções
- Upload/link de áudio
- Uma banda por usuário por evento

### ✅ **Avaliação por Jurados**
- Notas de 0 a 10
- Comentários sobre cada banda
- Cálculo automático de médias
- Status da banda atualizado automaticamente

### ✅ **Votação Popular**
- Interface visual com galeria de bandas
- Voto único por pessoa por evento
- Possibilidade de alterar voto
- Resultados em tempo real

### ✅ **Resultados Consolidados**
- Combina avaliação de jurados (70%) e votos populares (30%)
- Ranking automático
- Resultados podem ser liberados publicamente

---

## 🛠️ Tecnologias Utilizadas

### **Backend**
- **Node.js** - Ambiente de execução JavaScript
- **TypeScript** - JavaScript com tipagem
- **Express** - Framework web
- **Sequelize** - ORM para banco de dados
- **MySQL** - Banco de dados relacional
- **bcrypt** - Criptografia de senhas
- **JWT** - Autenticação por tokens

### **Frontend**
- **HTML5** - Estrutura das páginas
- **CSS3** - Estilização (tons de azul)
- **JavaScript (ES6+)** - Lógica e interatividade
- **Fetch API** - Comunicação com backend

---

## 📊 Dados e Estatísticas

### **Regras de Negócio Implementadas:**
- ✅ Um usuário = uma banda por evento
- ✅ Inscrições só podem ser editadas enquanto abertas
- ✅ Um jurado = uma avaliação por banda (pode atualizar)
- ✅ Uma pessoa = um voto por evento (pode alterar)
- ✅ Votação só funciona quando aberta pelo admin
- ✅ Senhas criptografadas (não podem ser lidas)
- ✅ Validações em todos os formulários

### **Segurança:**
- 🔒 Senhas criptografadas com bcrypt
- 🔒 Autenticação por tokens JWT
- 🔒 Validação de permissões (admin, jurado, etc.)
- 🔒 Validação de dados no backend

---

## 🎯 Requisitos Atendidos

### **Requisitos Funcionais:**
✅ RF01 - Cadastro de usuários  
✅ RF02 - Sistema de login  
✅ RF03 - Diferenciação de perfis  
✅ RF04 - Criar eventos  
✅ RF05 - Editar/excluir eventos  
✅ RF06 - Abrir/encerrar inscrições  
✅ RF07 - Abrir/encerrar votação  
✅ RF08 - Avaliar bandas  
✅ RF09 - Liberar resultados  
✅ RF10 - Visualizar editais  
✅ RF11 - Inscrever bandas  
✅ RF12 - Editar/cancelar inscrição  
✅ RF13 - Acompanhar status  
✅ RF14 - Atribuir notas  
✅ RF15 - Calcular médias  
✅ RF16 - Visualizar resultados  
✅ RF17 - Bandas verem notas  

### **Requisitos Não Funcionais:**
✅ RNF01 - Responsivo para celulares  
✅ RNF02 - Segurança de dados  
✅ RNF04 - Boas práticas de usabilidade  

---

## 🚀 Como Usar o Sistema

### **Para Administradores:**
1. Faça login no sistema
2. Acesse o painel administrativo
3. Crie um novo evento
4. Abra as inscrições
5. Após inscrições, avalie as bandas
6. Abra a votação popular
7. Após votação, libere os resultados

### **Para Bandas:**
1. Faça cadastro/login
2. Acesse "Minhas Bandas"
3. Cadastre sua banda
4. Inscreva em um evento
5. Acompanhe o status
6. Veja resultados quando liberados

### **Para Plateia:**
1. Acesse o site
2. Clique em "Votar"
3. Informe CPF ou matrícula IFPR
4. Selecione o evento
5. Escolha sua banda favorita
6. Confirme o voto

---

## 📈 Vantagens do Sistema

### **Para a Instituição:**
- ✅ Organização digital dos eventos
- ✅ Redução de papel e processos manuais
- ✅ Transparência nas avaliações
- ✅ Engajamento do público

### **Para as Bandas:**
- ✅ Inscrição online simples
- ✅ Acompanhamento em tempo real
- ✅ Feedback dos jurados
- ✅ Divulgação automática

### **Para o Público:**
- ✅ Participação fácil (só CPF/matrícula)
- ✅ Interface visual atraente
- ✅ Voto rápido e intuitivo
- ✅ Resultados transparentes

---

## 🎓 Conclusão

O **Vibrafest** é um sistema completo e funcional que:
- ✅ Atende todos os requisitos do TCC
- ✅ Utiliza tecnologias modernas
- ✅ Segue boas práticas de desenvolvimento
- ✅ É seguro e escalável
- ✅ Tem interface intuitiva
- ✅ Promove a cultura local do Litoral Paranaense

**Desenvolvido com dedicação para o IFPR Campus Paranaguá** 🎵

---

## 📞 Informações Técnicas Rápidas

- **Backend:** Node.js + TypeScript + Express + MySQL
- **Frontend:** HTML + CSS + JavaScript
- **Porta Backend:** 3000
- **Porta Frontend:** 8000
- **Banco de Dados:** MySQL (6 tabelas)
- **Autenticação:** JWT (JSON Web Tokens)
- **Criptografia:** bcrypt (hash de senhas)

---

**Para mais detalhes técnicos, consulte o arquivo `DOCUMENTACAO_COMPLETA.md`**

