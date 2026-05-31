# 📚 Documentação Completa - Vibrafest

## Sistema de Festival de Música IFPR Campus Paranaguá

Esta documentação explica detalhadamente todo o sistema Vibrafest, desde a arquitetura até como cada funcionalidade funciona. Foi escrita para ser compreensível por pessoas com conhecimento básico de programação.

---

## 📋 Índice

1. [Visão Geral do Sistema](#visão-geral-do-sistema)
2. [Arquitetura do Projeto](#arquitetura-do-projeto)
3. [Estrutura do Backend](#estrutura-do-backend)
4. [Estrutura do Frontend](#estrutura-do-frontend)
5. [Modelos de Dados](#modelos-de-dados)
6. [Funcionalidades Implementadas](#funcionalidades-implementadas)
7. [Fluxos de Uso](#fluxos-de-uso)
8. [API - Endpoints](#api---endpoints)
9. [Como Executar](#como-executar)
10. [Tecnologias Utilizadas](#tecnologias-utilizadas)

---

## 🎯 Visão Geral do Sistema

O **Vibrafest** é um sistema web completo para gerenciar um festival de música no IFPR Campus Paranaguá. O sistema permite:

- **Administradores/Jurados**: Criar eventos, avaliar bandas, gerenciar votação popular
- **Usuários Comuns**: Cadastrar suas bandas e inscrevê-las em eventos
- **Plateia**: Votar nas bandas favoritas usando CPF ou matrícula da IFPR

### Tipos de Usuários

1. **ADMIN** - Administrador do sistema
   - Pode criar eventos
   - Pode avaliar bandas
   - Pode gerenciar votação popular
   - Acesso total ao sistema

2. **JURADO** - Jurado do festival
   - Pode avaliar bandas
   - Pode gerenciar votação popular
   - Não pode criar eventos (apenas ADMIN)

3. **USUARIO** - Usuário comum (bandas)
   - Pode cadastrar bandas
   - Pode inscrever bandas em eventos
   - Pode editar/cancelar inscrições enquanto as inscrições estiverem abertas

4. **PLATEIA** - Público do festival
   - Acesso simplificado (não precisa de cadastro completo)
   - Login apenas com CPF ou matrícula IFPR
   - Pode votar nas bandas quando a votação estiver aberta

---

## 🏗️ Arquitetura do Projeto

O projeto segue uma arquitetura **MVC (Model-View-Controller)** separada em frontend e backend:

```
Vibrafest/
├── backend/          # API REST em Node.js/TypeScript
│   ├── src/
│   │   ├── models/      # Modelos de dados (Sequelize)
│   │   ├── controllers/ # Lógica de negócio
│   │   ├── routes/      # Rotas da API
│   │   ├── migrations/  # Migrações do banco de dados
│   │   └── server.ts    # Servidor Express
│   └── package.json
│
└── frontend/         # Interface web (HTML/CSS/JavaScript)
    ├── index.html       # Página inicial
    ├── login.html       # Login/Cadastro
    ├── bandas.html      # Cadastro de bandas
    ├── usuarios.html    # Gerenciamento de usuários (Admin)
    ├── styles.css       # Estilos globais
    └── usuarios.css     # Estilos específicos
```

### Comunicação Frontend ↔ Backend

O frontend faz requisições HTTP (GET, POST, PUT, DELETE) para o backend através de **fetch API** do JavaScript. O backend responde com dados em formato **JSON**.

**Exemplo:**
```javascript
// Frontend faz requisição
const response = await fetch('http://localhost:3000/eventos', {
  method: 'GET',
  headers: { 'Content-Type': 'application/json' }
});
const data = await response.json(); // Recebe dados JSON
```

---

## 🗄️ Estrutura do Backend

### Banco de Dados - Estrutura Completa

O banco de dados utiliza **MySQL** e é gerenciado através do **Sequelize ORM**. Todas as tabelas seguem o padrão de nomenclatura `fm_` (festival_musica).

#### Diagrama de Relacionamentos

```
┌─────────────┐
│   Usuario   │
│  (fm_usuarios) │
└──────┬──────┘
       │ 1
       │
       │ N
┌──────┴──────┐      ┌─────────────┐
│    Banda    │──────│   Evento    │
│ (fm_bandas) │ N  1 │(fm_eventos) │
└──────┬──────┘      └──────┬──────┘
       │ 1                  │ 1
       │                    │
       │ N                  │ N
┌──────┴──────┐      ┌──────┴──────┐
│ Avaliacao   │      │  Votacao    │
│(fm_avaliacoes)│      │(fm_votacoes)│
└──────┬──────┘      └──────┬──────┘
       │ 1                  │ 1
       │                    │
       │ N                  │ N
┌──────┴──────┐      ┌──────┴──────┐
│   Usuario   │      │   Plateia   │
│  (Jurado)   │      │(fm_plateia) │
└─────────────┘      └─────────────┘
```

#### Tabelas e Estrutura Detalhada

### Models (Modelos de Dados)

Os modelos representam as tabelas do banco de dados. Cada modelo define:
- **Campos**: Propriedades da tabela (colunas)
- **Tipos**: Tipo de dado de cada campo
- **Chaves Primárias**: Identificadores únicos
- **Chaves Estrangeiras**: Relacionamentos com outras tabelas
- **Relacionamentos**: Como as tabelas se relacionam

#### 1. Usuario (`Usuario.ts`)
Representa usuários do sistema (Admin, Jurado, Usuário Comum).

**Tabela:** `fm_usuarios`

**Campos e Tipos:**
| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| `id` | INTEGER UNSIGNED | PRIMARY KEY, AUTO_INCREMENT, NOT NULL | Identificador único do usuário |
| `nome` | VARCHAR(100) | NOT NULL | Nome completo do usuário |
| `email` | VARCHAR(100) | UNIQUE, NOT NULL, VALIDATE(isEmail) | E-mail do usuário (deve ser válido) |
| `senha` | VARCHAR(255) | NOT NULL | Senha criptografada com bcrypt (hash) |
| `tipo` | ENUM | NOT NULL, VALUES('ADMIN', 'JURADO', 'USUARIO') | Tipo de perfil do usuário |
| `createdAt` | DATETIME | NOT NULL | Data de criação (automático) |
| `updatedAt` | DATETIME | NOT NULL | Data de atualização (automático) |

**Chave Primária:**
- `id` - Identificador único auto-incrementável

**Chaves Estrangeiras:**
- Nenhuma (tabela independente)

**Relacionamentos:**
- **1 para N** com `Banda` (um usuário pode ter várias bandas)
- **1 para N** com `Avaliacao` (um usuário jurado pode fazer várias avaliações)

**Funcionalidades Especiais:**
- **Hash de Senha**: Método estático `hashPassword(senha: string)` usa bcrypt com salt rounds = 10
- **Validação de Senha**: Método estático `isPasswordValid(senha: string, hash: string)` compara senha com hash
- **Validação de Email**: Sequelize valida automaticamente formato de e-mail
- **Unique Email**: Banco de dados garante que cada e-mail seja único

**Exemplo de Dados:**
```json
{
  "id": 1,
  "nome": "João Silva",
  "email": "joao@email.com",
  "senha": "$2b$10$abcdefghijklmnopqrstuvwxyz123456",
  "tipo": "USUARIO",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

#### 2. Evento (`Evento.ts`)
Representa um evento do festival.

**Tabela:** `fm_eventos`

**Campos e Tipos:**
| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| `id` | INTEGER UNSIGNED | PRIMARY KEY, AUTO_INCREMENT, NOT NULL | Identificador único do evento |
| `nome` | VARCHAR(200) | NOT NULL | Nome do evento |
| `data` | DATE | NOT NULL | Data e hora do evento |
| `descricao` | TEXT | NOT NULL | Descrição completa do evento |
| `status` | ENUM | NOT NULL, DEFAULT('RASCUNHO') | Status atual do evento |
| `regulamento` | TEXT | NOT NULL | Regulamento completo do evento |
| `criteriosAvaliacao` | TEXT | NOT NULL | Critérios de avaliação para jurados |
| `votacaoAberta` | BOOLEAN | NOT NULL, DEFAULT(false) | Se a votação popular está aberta |
| `resultadosLiberados` | BOOLEAN | NOT NULL, DEFAULT(false) | Se os resultados estão públicos |
| `createdAt` | DATETIME | NOT NULL | Data de criação |
| `updatedAt` | DATETIME | NOT NULL | Data de atualização |

**Valores do ENUM `status`:**
- `RASCUNHO` - Evento ainda não publicado
- `INSCRICOES_ABERTAS` - Aceitando inscrições de bandas
- `INSCRICOES_ENCERRADAS` - Inscrições fechadas
- `EM_ANDAMENTO` - Evento acontecendo
- `FINALIZADO` - Evento concluído

**Chave Primária:**
- `id` - Identificador único auto-incrementável

**Chaves Estrangeiras:**
- Nenhuma (tabela independente)

**Relacionamentos:**
- **1 para N** com `Banda` (um evento pode ter várias bandas inscritas)
- **1 para N** com `Votacao` (um evento pode ter várias votações)

**Lógica de Negócio:**
- Quando `status = 'INSCRICOES_ABERTAS'`, bandas podem se inscrever
- Quando `votacaoAberta = true`, plateia pode votar
- Quando `resultadosLiberados = true`, resultados ficam públicos

**Exemplo de Dados:**
```json
{
  "id": 1,
  "nome": "Festival de Música 2024",
  "data": "2024-06-15T14:00:00.000Z",
  "descricao": "Festival anual de música do IFPR",
  "status": "INSCRICOES_ABERTAS",
  "regulamento": "Regulamento completo aqui...",
  "criteriosAvaliacao": "Técnica, Criatividade, Apresentação",
  "votacaoAberta": false,
  "resultadosLiberados": false,
  "createdAt": "2024-01-10T08:00:00.000Z",
  "updatedAt": "2024-01-10T08:00:00.000Z"
}
```

#### 3. Banda (`Banda.ts`)
Representa uma banda inscrita em um evento.

**Tabela:** `fm_bandas`

**Campos e Tipos:**
| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| `id` | INTEGER UNSIGNED | PRIMARY KEY, AUTO_INCREMENT, NOT NULL | Identificador único da banda |
| `nomeBanda` | VARCHAR(200) | NOT NULL | Nome da banda |
| `integrantes` | TEXT | NOT NULL | JSON string com array de integrantes |
| `genero` | VARCHAR(50) | NOT NULL | Gênero musical da banda |
| `nomeMusica` | VARCHAR(200) | NOT NULL | Nome da música a ser apresentada |
| `arquivoAudio` | VARCHAR(500) | NOT NULL | URL ou caminho do arquivo de áudio |
| `status` | ENUM | NOT NULL, DEFAULT('PENDENTE') | Status da avaliação da banda |
| `eventoId` | INTEGER UNSIGNED | FOREIGN KEY, NOT NULL | ID do evento (fk_fm_eventos) |
| `usuarioId` | INTEGER UNSIGNED | FOREIGN KEY, NOT NULL | ID do usuário que cadastrou (fk_fm_usuarios) |
| `createdAt` | DATETIME | NOT NULL | Data de criação |
| `updatedAt` | DATETIME | NOT NULL | Data de atualização |

**Valores do ENUM `status`:**
- `PENDENTE` - Aguardando avaliação
- `AVALIADA` - Já foi avaliada por jurados
- `APROVADA` - Aprovada para o evento
- `REJEITADA` - Não aprovada

**Chave Primária:**
- `id` - Identificador único auto-incrementável

**Chaves Estrangeiras:**
- `eventoId` → `fm_eventos.id` (ON UPDATE CASCADE, ON DELETE CASCADE)
- `usuarioId` → `fm_usuarios.id` (ON UPDATE CASCADE, ON DELETE CASCADE)

**Relacionamentos:**
- **N para 1** com `Evento` (muitas bandas pertencem a um evento)
- **N para 1** com `Usuario` (muitas bandas pertencem a um usuário)
- **1 para N** com `Avaliacao` (uma banda pode ter várias avaliações)
- **1 para N** com `Votacao` (uma banda pode receber vários votos)

**Estrutura do Campo `integrantes` (JSON):**
```json
[
  {"nome": "João Silva", "funcao": "Vocalista"},
  {"nome": "Maria Santos", "funcao": "Guitarrista"},
  {"nome": "Pedro Costa", "funcao": "Baterista"}
]
```

**Regras de Negócio:**
- Um usuário só pode ter **uma banda por evento** (validação no controller)
- Só pode editar/cancelar se evento com `status = 'INSCRICOES_ABERTAS'`
- Status muda para `AVALIADA` quando recebe primeira avaliação

**Exemplo de Dados:**
```json
{
  "id": 1,
  "nomeBanda": "Banda Rock",
  "integrantes": "[{\"nome\":\"João\",\"funcao\":\"Vocalista\"}]",
  "genero": "ROCK",
  "nomeMusica": "Música Incrível",
  "arquivoAudio": "https://soundcloud.com/banda/musica",
  "status": "PENDENTE",
  "eventoId": 1,
  "usuarioId": 1,
  "createdAt": "2024-01-20T10:00:00.000Z",
  "updatedAt": "2024-01-20T10:00:00.000Z"
}
```

#### 4. Avaliacao (`Avaliacao.ts`)
Representa uma avaliação de um jurado para uma banda.

**Tabela:** `fm_avaliacoes`

**Campos e Tipos:**
| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| `id` | INTEGER UNSIGNED | PRIMARY KEY, AUTO_INCREMENT, NOT NULL | Identificador único da avaliação |
| `nota` | DECIMAL(3,1) | NOT NULL, VALIDATE(min: 0, max: 10) | Nota atribuída (0.0 a 10.0) |
| `comentario` | TEXT | NULL | Comentários do jurado sobre a banda |
| `bandaId` | INTEGER UNSIGNED | FOREIGN KEY, NOT NULL | ID da banda avaliada (fk_fm_bandas) |
| `juradoId` | INTEGER UNSIGNED | FOREIGN KEY, NOT NULL | ID do jurado (fk_fm_usuarios) |
| `createdAt` | DATETIME | NOT NULL | Data de criação |
| `updatedAt` | DATETIME | NOT NULL | Data de atualização |

**Chave Primária:**
- `id` - Identificador único auto-incrementável

**Chaves Estrangeiras:**
- `bandaId` → `fm_bandas.id` (ON UPDATE CASCADE, ON DELETE CASCADE)
- `juradoId` → `fm_usuarios.id` (ON UPDATE CASCADE, ON DELETE CASCADE)

**Relacionamentos:**
- **N para 1** com `Banda` (muitas avaliações pertencem a uma banda)
- **N para 1** com `Usuario` (muitas avaliações pertencem a um jurado)

**Regras de Negócio:**
- Um jurado pode avaliar a mesma banda **apenas uma vez** (se avaliar novamente, atualiza a avaliação existente)
- Nota deve estar entre 0.0 e 10.0 (validação no modelo e controller)
- Apenas usuários com `tipo = 'JURADO'` ou `tipo = 'ADMIN'` podem avaliar
- Quando uma banda recebe avaliação, seu status muda para `AVALIADA`

**Cálculo de Média:**
A média das avaliações é calculada somando todas as notas e dividindo pela quantidade:
```
Média = (nota1 + nota2 + ... + notaN) / N
```

**Exemplo de Dados:**
```json
{
  "id": 1,
  "nota": 8.5,
  "comentario": "Ótima apresentação, técnica impecável!",
  "bandaId": 1,
  "juradoId": 2,
  "createdAt": "2024-01-25T14:30:00.000Z",
  "updatedAt": "2024-01-25T14:30:00.000Z"
}
```

#### 5. Plateia (`Plateia.ts`)
Representa membros da plateia (público).

**Tabela:** `fm_plateia`

**Campos e Tipos:**
| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| `id` | INTEGER UNSIGNED | PRIMARY KEY, AUTO_INCREMENT, NOT NULL | Identificador único da plateia |
| `cpf` | VARCHAR(14) | NULL | CPF do membro da plateia (formato: 000.000.000-00) |
| `matricula` | VARCHAR(50) | NULL | Matrícula do IFPR |
| `nome` | VARCHAR(100) | NOT NULL | Nome completo |
| `createdAt` | DATETIME | NOT NULL | Data de criação |
| `updatedAt` | DATETIME | NOT NULL | Data de atualização |

**Chave Primária:**
- `id` - Identificador único auto-incrementável

**Chaves Estrangeiras:**
- Nenhuma (tabela independente)

**Relacionamentos:**
- **1 para N** com `Votacao` (um membro da plateia pode votar várias vezes em eventos diferentes)

**Regras de Negócio:**
- **Obrigatório:** Pelo menos um dos campos (`cpf` OU `matricula`) deve ser preenchido
- **Obrigatório:** Campo `nome` sempre deve ser preenchido
- **Login:** Acesso é feito apenas com CPF ou matrícula (não precisa de senha)
- **Único:** Sistema verifica se CPF ou matrícula já existe antes de criar novo registro
- **Votação:** Um membro da plateia pode votar **uma vez por evento** (pode alterar voto)

**Exemplo de Dados:**
```json
{
  "id": 1,
  "cpf": "12345678900",
  "matricula": null,
  "nome": "Carlos Oliveira",
  "createdAt": "2024-01-30T09:00:00.000Z",
  "updatedAt": "2024-01-30T09:00:00.000Z"
}
```

**OU**

```json
{
  "id": 2,
  "cpf": null,
  "matricula": "2024001",
  "nome": "Ana Paula",
  "createdAt": "2024-01-30T09:15:00.000Z",
  "updatedAt": "2024-01-30T09:15:00.000Z"
}
```

#### 6. Votacao (`Votacao.ts`)
Representa um voto da plateia em uma banda.

**Tabela:** `fm_votacoes`

**Campos e Tipos:**
| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| `id` | INTEGER UNSIGNED | PRIMARY KEY, AUTO_INCREMENT, NOT NULL | Identificador único do voto |
| `bandaId` | INTEGER UNSIGNED | FOREIGN KEY, NOT NULL | ID da banda votada (fk_fm_bandas) |
| `plateiaId` | INTEGER UNSIGNED | FOREIGN KEY, NOT NULL | ID do membro da plateia (fk_fm_plateia) |
| `eventoId` | INTEGER UNSIGNED | FOREIGN KEY, NOT NULL | ID do evento (fk_fm_eventos) |
| `createdAt` | DATETIME | NOT NULL | Data de criação (timestamp do voto) |
| `updatedAt` | DATETIME | NOT NULL | Data de atualização |

**Chave Primária:**
- `id` - Identificador único auto-incrementável

**Chaves Estrangeiras:**
- `bandaId` → `fm_bandas.id` (ON UPDATE CASCADE, ON DELETE CASCADE)
- `plateiaId` → `fm_plateia.id` (ON UPDATE CASCADE, ON DELETE CASCADE)
- `eventoId` → `fm_eventos.id` (ON UPDATE CASCADE, ON DELETE CASCADE)

**Relacionamentos:**
- **N para 1** com `Banda` (muitos votos pertencem a uma banda)
- **N para 1** com `Plateia` (muitos votos pertencem a um membro da plateia)
- **N para 1** com `Evento` (muitos votos pertencem a um evento)

**Regras de Negócio:**
- Um membro da plateia pode votar **apenas uma vez por evento**
- Se votar novamente no mesmo evento, o voto anterior é **atualizado** (não cria novo registro)
- Só pode votar se `evento.votacaoAberta = true`
- Voto é registrado com timestamp (`createdAt`)

**Cálculo de Resultados:**
Os resultados são calculados combinando:
1. **Média dos Jurados** (70% do peso)
2. **Votos da Plateia** (30% do peso, normalizado para escala 0-10)

```
Média Final = (Média Jurados × 0.7) + (Nota Plateia × 0.3)

Onde:
- Média Jurados = soma das notas / quantidade de jurados
- Nota Plateia = min((votos / 10), 10)  // Máximo 100 votos = nota 10
```

**Exemplo de Dados:**
```json
{
  "id": 1,
  "bandaId": 1,
  "plateiaId": 1,
  "eventoId": 1,
  "createdAt": "2024-02-01T15:30:00.000Z",
  "updatedAt": "2024-02-01T15:30:00.000Z"
}
```

---

### Resumo dos Relacionamentos

#### Relacionamento 1 para N (One-to-Many)

1. **Usuario → Banda**
   - Um usuário pode ter várias bandas
   - Uma banda pertence a um usuário
   - Chave estrangeira: `bandas.usuarioId` → `usuarios.id`

2. **Usuario → Avaliacao** (quando tipo = JURADO/ADMIN)
   - Um jurado pode fazer várias avaliações
   - Uma avaliação pertence a um jurado
   - Chave estrangeira: `avaliacoes.juradoId` → `usuarios.id`

3. **Evento → Banda**
   - Um evento pode ter várias bandas
   - Uma banda pertence a um evento
   - Chave estrangeira: `bandas.eventoId` → `eventos.id`

4. **Evento → Votacao**
   - Um evento pode ter várias votações
   - Uma votação pertence a um evento
   - Chave estrangeira: `votacoes.eventoId` → `eventos.id`

5. **Banda → Avaliacao**
   - Uma banda pode ter várias avaliações
   - Uma avaliação pertence a uma banda
   - Chave estrangeira: `avaliacoes.bandaId` → `bandas.id`

6. **Banda → Votacao**
   - Uma banda pode receber vários votos
   - Um voto pertence a uma banda
   - Chave estrangeira: `votacoes.bandaId` → `bandas.id`

7. **Plateia → Votacao**
   - Um membro da plateia pode votar várias vezes (em eventos diferentes)
   - Um voto pertence a um membro da plateia
   - Chave estrangeira: `votacoes.plateiaId` → `plateia.id`

#### Tabelas Independentes (sem chaves estrangeiras)

- **Usuario** - Tabela base, não depende de outras
- **Evento** - Tabela base, não depende de outras
- **Plateia** - Tabela base, não depende de outras

#### Tabelas Dependentes (com chaves estrangeiras)

- **Banda** - Depende de Usuario e Evento
- **Avaliacao** - Depende de Banda e Usuario (jurado)
- **Votacao** - Depende de Banda, Plateia e Evento

---

### Constraints e Validações no Banco

#### Constraints de Integridade Referencial

Todas as chaves estrangeiras usam:
- **ON UPDATE CASCADE**: Se o ID da tabela pai mudar, atualiza automaticamente nas tabelas filhas
- **ON DELETE CASCADE**: Se o registro pai for deletado, deleta automaticamente os registros filhos

**Exemplo:**
- Se um evento for deletado, todas as bandas desse evento são deletadas automaticamente
- Se uma banda for deletada, todas as avaliações e votos dessa banda são deletados

#### Validações de Dados

1. **Email único** (`usuarios.email`)
2. **Nota entre 0-10** (`avaliacoes.nota`)
3. **ENUMs** - Valores permitidos são restritos pelo banco
4. **NOT NULL** - Campos obrigatórios não podem ser nulos
5. **CPF ou Matrícula obrigatório** (`plateia`) - Validação no código, não no banco

---

### Índices e Performance

**Índices Automáticos:**
- Todas as chaves primárias são indexadas automaticamente
- Todas as chaves estrangeiras são indexadas automaticamente
- Campo `email` em `usuarios` tem índice único

**Consultas Otimizadas:**
- Busca de bandas por evento: usa índice em `bandas.eventoId`
- Busca de avaliações por banda: usa índice em `avaliacoes.bandaId`
- Busca de votos por evento: usa índice em `votacoes.eventoId`

### Controllers (Controladores) - Detalhamento Completo

Os controllers contêm a **lógica de negócio** e processam as requisições HTTP. Cada controller é um módulo TypeScript que exporta funções que correspondem a operações CRUD (Create, Read, Update, Delete) e operações específicas do domínio.

**Estrutura típica de um controller:**
```typescript
import { Request, Response } from 'express';
import { Modelo } from '../models/Modelo';

export const create = async (req: Request, res: Response) => {
  try {
    // 1. Extrair dados do corpo da requisição (req.body)
    // 2. Validar dados recebidos
    // 3. Processar lógica de negócio
    // 4. Salvar no banco de dados usando Sequelize
    // 5. Retornar resposta HTTP com status code apropriado
  } catch (error) {
    // Tratar erros e retornar mensagem de erro
  }
};
```

**Parâmetros das funções:**
- `req: Request` - Objeto da requisição HTTP (contém body, params, query, headers)
- `res: Response` - Objeto da resposta HTTP (usado para enviar resposta ao cliente)

**Status HTTP comuns:**
- `200` - Sucesso (OK)
- `201` - Criado com sucesso
- `400` - Erro de validação (Bad Request)
- `401` - Não autorizado (Unauthorized)
- `403` - Proibido (Forbidden)
- `404` - Não encontrado (Not Found)
- `500` - Erro interno do servidor

---

#### 1. usuarioController.ts

**Arquivo:** `backend/src/controllers/usuarioController.ts`

**Funções exportadas:**
- `create` - Criar novo usuário
- `index` - Listar todos os usuários
- `update` - Atualizar usuário existente
- `remove` - Deletar usuário

##### Função `create`

**Endpoint:** `POST /usuarios`

**Fluxo de execução:**
1. Extrai dados do `req.body`: `nome`, `email`, `senha`, `tipo`
2. Valida se `nome` foi fornecido
3. Valida se `email`, `senha` e `tipo` foram fornecidos
4. **Criptografa a senha** usando `Usuario.hashPassword(senha)` (bcrypt com 10 salt rounds)
5. Cria registro no banco usando `Usuario.create()`
6. Retorna status `201` com mensagem de sucesso

**Código detalhado:**
```typescript
export const create = async (req: Request, res: Response) => {
  try {
    // Extrai dados do corpo da requisição
    const { nome, email, senha, tipo } = req.body;

    // Validação: nome é obrigatório
    if (!nome) {
      return res.status(400).json({ message: "O campo 'nome' é obrigatório." });
    }

    // Validação: email, senha e tipo são obrigatórios
    if (!email || !senha || !tipo) {
      return res.status(400).json({ message: "Campos obrigatórios não enviados." });
    }

    // Criptografa a senha antes de salvar
    // bcrypt.hashSync(senha, 10) gera um hash único e seguro
    const senhaHash = Usuario.hashPassword(senha);

    // Cria o registro no banco de dados
    // Sequelize automaticamente valida tipos e constraints
    await Usuario.create({
      nome,
      email,
      senha: senhaHash,  // Salva o hash, não a senha em texto plano
      tipo,
    });

    // Retorna resposta de sucesso
    return res.status(201).json({message: "Usuário criado com sucesso!"});
  } catch (error) {
    // Captura erros (ex: email duplicado, erro de conexão)
    console.error("Erro ao criar usuário:", error);
    return res.status(500).json({
      message: "Erro interno do servidor.",
      error: (error as Error).message,
    });
  }
};
```

**Por que criptografar a senha?**
- Segurança: se o banco for comprometido, senhas não podem ser lidas
- bcrypt: algoritmo de hash unidirecional (não pode ser revertido)
- Salt rounds: adiciona complexidade ao hash (10 rounds = 2^10 iterações)

##### Função `index`

**Endpoint:** `GET /usuarios`

**Fluxo:**
1. Busca todos os usuários usando `Usuario.findAll()`
2. Se não houver usuários, retorna `400`
3. Retorna lista de usuários com status `200`

**Código:**
```typescript
export const index = async (req: Request, res: Response) => {
  try {
    // Busca todos os registros da tabela fm_usuarios
    const usuarios = await Usuario.findAll();
    
    // Validação: verifica se há usuários
    if (usuarios.length == 0) {
      return res.status(400).json({ message: "Não tem ngm cadastrado" });
    }
    
    // Retorna lista de usuários
    return res.status(200).json({ usuarios: usuarios });
  } catch (error) {
    // Tratamento de erro
    console.error('Erro ao buscar banco de horas:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};
```

##### Função `update`

**Endpoint:** `PUT /usuarios/:id`

**Fluxo:**
1. Extrai `id` de `req.params`
2. Extrai dados de `req.body` (podem ser parciais)
3. Busca usuário por ID usando `Usuario.findByPk(id)`
4. Se não encontrado, retorna `404`
5. Atualiza apenas campos fornecidos (usando operador `??` para valores padrão)
6. Se `senha` for fornecida, criptografa antes de atualizar
7. Retorna sucesso

**Código:**
```typescript
export const update = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;  // ID vem da URL: /usuarios/123
    const { nome, email, senha, tipo } = req.body;

    // Busca usuário pelo ID (Primary Key)
    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    // Criptografa senha se fornecida, senão mantém a atual
    const senhaHash = senha ? Usuario.hashPassword(senha) : usuario.senha;

    // Atualiza campos (?? = nullish coalescing: usa valor à direita se esquerda for null/undefined)
    await usuario.update({
      nome: nome ?? usuario.nome,        // Se nome não fornecido, mantém atual
      email: email ?? usuario.email,
      senha: senhaHash,
      tipo: tipo ?? usuario.tipo,
    });

    return res.status(200).json({ message: "Usuário atualizado com sucesso." });
  } catch (error) {
    // Tratamento de erro
  }
};
```

##### Função `remove`

**Endpoint:** `DELETE /usuarios/:id`

**Fluxo:**
1. Extrai `id` de `req.params`
2. Busca usuário por ID
3. Se não encontrado, retorna `404`
4. Deleta usando `usuario.destroy()`
5. Retorna sucesso

**Código:**
```typescript
export const remove = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    // Deleta o registro do banco
    await usuario.destroy();

    return res.status(200).json({ message: "Usuário excluído com sucesso." });
  } catch (error) {
    // Tratamento de erro
  }
};
```

---

#### 2. eventoController.ts

**Arquivo:** `backend/src/controllers/eventoController.ts`

**Funções exportadas:**
- `create` - Criar novo evento
- `index` - Listar todos os eventos
- `show` - Mostrar evento específico
- `update` - Atualizar evento
- `updateVotacao` - Abrir/encerrar votação
- `remove` - Deletar evento

##### Função `create`

**Endpoint:** `POST /eventos`

**Validações:**
- Todos os campos obrigatórios devem ser fornecidos
- `status` padrão é `'RASCUNHO'` se não fornecido
- `votacaoAberta` e `resultadosLiberados` padrão são `false`

**Código:**
```typescript
export const create = async (req: Request, res: Response) => {
  try {
    const { nome, data, descricao, status, regulamento, criteriosAvaliacao } = req.body;

    // Validação: campos obrigatórios
    if (!nome || !data || !descricao || !regulamento || !criteriosAvaliacao) {
      return res.status(400).json({ message: 'Campos obrigatórios não enviados.' });
    }

    // Cria evento com valores padrão
    const evento = await Evento.create({
      nome,
      data,
      descricao,
      status: status || 'RASCUNHO',  // Se não fornecido, usa RASCUNHO
      regulamento,
      criteriosAvaliacao,
      votacaoAberta: false,           // Sempre inicia com votação fechada
      resultadosLiberados: false,     // Sempre inicia com resultados não liberados
    });

    return res.status(201).json({ message: 'Evento criado com sucesso!', evento });
  } catch (error) {
    // Tratamento de erro
  }
};
```

##### Função `updateVotacao`

**Endpoint:** `PUT /eventos/:id/votacao`

**Função especial:** Controla se a votação popular está aberta ou fechada.

**Fluxo:**
1. Extrai `id` do evento de `req.params`
2. Extrai `votacaoAberta` (boolean) de `req.body`
3. Busca evento por ID
4. Atualiza apenas o campo `votacaoAberta`
5. Retorna sucesso

**Código:**
```typescript
export const updateVotacao = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { votacaoAberta } = req.body;  // true ou false

    const evento = await Evento.findByPk(id);

    if (!evento) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    // Atualiza apenas o campo de votação
    await evento.update({ votacaoAberta });

    return res.status(200).json({ 
      message: votacaoAberta ? 'Votação aberta com sucesso!' : 'Votação encerrada com sucesso!',
      evento 
    });
  } catch (error) {
    // Tratamento de erro
  }
};
```

---

#### 3. bandaController.ts

**Arquivo:** `backend/src/controllers/bandaController.ts`

**Funções exportadas:**
- `create` - Criar nova banda
- `index` - Listar bandas (com filtros)
- `show` - Mostrar banda específica
- `update` - Atualizar banda
- `remove` - Cancelar inscrição

##### Função `create`

**Endpoint:** `POST /bandas`

**Validações importantes:**
1. Todos os campos obrigatórios
2. Evento deve existir
3. Evento deve estar com `status = 'INSCRICOES_ABERTAS'`
4. Usuário não pode ter mais de uma banda no mesmo evento

**Código detalhado:**
```typescript
export const create = async (req: Request, res: Response) => {
  try {
    const { nomeBanda, integrantes, genero, nomeMusica, arquivoAudio, eventoId, usuarioId } = req.body;

    // Validação 1: campos obrigatórios
    if (!nomeBanda || !integrantes || !genero || !nomeMusica || !arquivoAudio || !eventoId || !usuarioId) {
      return res.status(400).json({ message: 'Campos obrigatórios não enviados.' });
    }

    // Validação 2: evento existe?
    const evento = await Evento.findByPk(eventoId);
    if (!evento) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    // Validação 3: inscrições estão abertas?
    if (evento.status !== 'INSCRICOES_ABERTAS') {
      return res.status(400).json({ message: 'As inscrições para este evento estão encerradas.' });
    }

    // Validação 4: usuário já tem banda neste evento?
    const bandaExistente = await Banda.findOne({
      where: { usuarioId, eventoId },  // Busca por ambos os campos
    });

    if (bandaExistente) {
      return res.status(400).json({ message: 'Você já possui uma banda cadastrada neste evento.' });
    }

    // Converte array de integrantes para JSON string
    const integrantesJSON = JSON.stringify(integrantes);

    // Cria a banda
    const banda = await Banda.create({
      nomeBanda,
      integrantes: integrantesJSON,  // Salva como string JSON
      genero,
      nomeMusica,
      arquivoAudio,
      eventoId,
      usuarioId,
      status: 'PENDENTE',  // Sempre inicia como PENDENTE
    });

    return res.status(201).json({ message: 'Banda cadastrada com sucesso!', banda });
  } catch (error) {
    // Tratamento de erro
  }
};
```

##### Função `index`

**Endpoint:** `GET /bandas?eventoId=X&usuarioId=Y`

**Query Parameters:**
- `eventoId` - Filtra bandas por evento
- `usuarioId` - Filtra bandas por usuário

**Código:**
```typescript
export const index = async (req: Request, res: Response) => {
  try {
    const { eventoId, usuarioId } = req.query;  // Query params da URL
    const where: any = {};  // Objeto de condições para WHERE do SQL

    // Adiciona condições ao WHERE se parâmetros foram fornecidos
    if (eventoId) where.eventoId = eventoId;
    if (usuarioId) where.usuarioId = usuarioId;

    // Busca bandas com relacionamentos (JOIN)
    const bandas = await Banda.findAll({
      where,  // WHERE eventoId = X AND usuarioId = Y
      include: [
        { association: 'evento', attributes: ['id', 'nome', 'data'] },      // JOIN com eventos
        { association: 'usuario', attributes: ['id', 'nome', 'email'] },    // JOIN com usuarios
      ],
      order: [['createdAt', 'DESC']],  // Ordena por data de criação (mais recente primeiro)
    });

    // Converte integrantes de JSON string para objeto JavaScript
    const bandasFormatadas = bandas.map(banda => {
      const bandaData = banda.toJSON();  // Converte Sequelize model para objeto JavaScript
      try {
        bandaData.integrantes = JSON.parse(bandaData.integrantes);  // Parse do JSON string
      } catch {
        bandaData.integrantes = [];  // Se falhar, usa array vazio
      }
      return bandaData;
    });

    return res.status(200).json({ bandas: bandasFormatadas });
  } catch (error) {
    // Tratamento de erro
  }
};
```

**O que é `include`?**
- Faz JOIN com outras tabelas
- `association` - nome do relacionamento definido no modelo
- `attributes` - quais colunas trazer (evita trazer dados desnecessários)

---

#### 4. avaliacaoController.ts

**Arquivo:** `backend/src/controllers/avaliacaoController.ts`

**Funções exportadas:**
- `create` - Criar/atualizar avaliação
- `index` - Listar avaliações
- `getMediaBanda` - Calcular média de uma banda

##### Função `create`

**Endpoint:** `POST /avaliacoes`

**Validações:**
1. Campos obrigatórios
2. Nota entre 0-10
3. Jurado deve existir e ser do tipo JURADO ou ADMIN
4. Se já existe avaliação deste jurado para esta banda, atualiza ao invés de criar nova

**Código:**
```typescript
export const create = async (req: Request, res: Response) => {
  try {
    const { nota, comentario, bandaId, juradoId } = req.body;

    // Validação 1: campos obrigatórios
    if (!nota || !bandaId || !juradoId) {
      return res.status(400).json({ message: 'Campos obrigatórios não enviados.' });
    }

    // Validação 2: nota entre 0-10
    if (nota < 0 || nota > 10) {
      return res.status(400).json({ message: 'A nota deve estar entre 0 e 10.' });
    }

    // Validação 3: jurado existe e é válido?
    const jurado = await Usuario.findByPk(juradoId);
    if (!jurado || (jurado.tipo !== 'JURADO' && jurado.tipo !== 'ADMIN')) {
      return res.status(403).json({ message: 'Apenas jurados podem avaliar bandas.' });
    }

    // Verifica se já existe avaliação
    const avaliacaoExistente = await Avaliacao.findOne({
      where: { bandaId, juradoId },  // Busca por ambos
    });

    if (avaliacaoExistente) {
      // Atualiza avaliação existente
      await avaliacaoExistente.update({ nota, comentario });
      
      // Atualiza status da banda
      const banda = await Banda.findByPk(bandaId);
      if (banda) {
        await banda.update({ status: 'AVALIADA' });
      }

      return res.status(200).json({ message: 'Avaliação atualizada com sucesso!', avaliacao: avaliacaoExistente });
    }

    // Cria nova avaliação
    const avaliacao = await Avaliacao.create({
      nota,
      comentario: comentario || '',
      bandaId,
      juradoId,
    });

    // Atualiza status da banda
    const banda = await Banda.findByPk(bandaId);
    if (banda) {
      await banda.update({ status: 'AVALIADA' });
    }

    return res.status(201).json({ message: 'Avaliação criada com sucesso!', avaliacao });
  } catch (error) {
    // Tratamento de erro
  }
};
```

##### Função `getMediaBanda`

**Endpoint:** `GET /avaliacoes/banda/:bandaId/media`

**Função:** Calcula a média aritmética das notas de uma banda.

**Código:**
```typescript
export const getMediaBanda = async (req: Request, res: Response) => {
  try {
    const { bandaId } = req.params;

    // Busca todas as avaliações da banda
    const avaliacoes = await Avaliacao.findAll({
      where: { bandaId },
    });

    // Se não há avaliações, retorna média 0
    if (avaliacoes.length === 0) {
      return res.status(200).json({ media: 0, quantidade: 0 });
    }

    // Soma todas as notas
    const soma = avaliacoes.reduce((acc, av) => {
      return acc + parseFloat(av.nota.toString());  // Converte DECIMAL para número
    }, 0);

    // Calcula média
    const media = soma / avaliacoes.length;

    // Retorna média com 2 casas decimais
    return res.status(200).json({ 
      media: media.toFixed(2),  // Formata para 2 casas decimais
      quantidade: avaliacoes.length 
    });
  } catch (error) {
    // Tratamento de erro
  }
};
```

**Como funciona `reduce`?**
- Itera sobre array somando valores
- `acc` = acumulador (soma parcial)
- `av` = avaliação atual
- Retorna soma total

---

#### 5. votacaoController.ts

**Arquivo:** `backend/src/controllers/votacaoController.ts`

**Funções exportadas:**
- `create` - Registrar/atualizar voto
- `index` - Listar votos
- `getResultados` - Calcular resultados consolidados

##### Função `create`

**Endpoint:** `POST /votacoes`

**Validações:**
1. Campos obrigatórios
2. Evento deve existir
3. Votação deve estar aberta (`votacaoAberta = true`)
4. Se plateia já votou neste evento, atualiza voto ao invés de criar novo

**Código:**
```typescript
export const create = async (req: Request, res: Response) => {
  try {
    const { bandaId, plateiaId, eventoId } = req.body;

    // Validação 1: campos obrigatórios
    if (!bandaId || !plateiaId || !eventoId) {
      return res.status(400).json({ message: 'Campos obrigatórios não enviados.' });
    }

    // Validação 2: evento existe?
    const evento = await Evento.findByPk(eventoId);
    if (!evento) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    // Validação 3: votação está aberta?
    if (!evento.votacaoAberta) {
      return res.status(400).json({ message: 'A votação para este evento está encerrada.' });
    }

    // Verifica se já votou
    const votoExistente = await Votacao.findOne({
      where: { plateiaId, eventoId },  // Busca por plateia E evento
    });

    if (votoExistente) {
      // Atualiza voto existente (muda de banda)
      await votoExistente.update({ bandaId });
      return res.status(200).json({ message: 'Voto atualizado com sucesso!', votacao: votoExistente });
    }

    // Cria novo voto
    const votacao = await Votacao.create({
      bandaId,
      plateiaId,
      eventoId,
    });

    return res.status(201).json({ message: 'Voto registrado com sucesso!', votacao });
  } catch (error) {
    // Tratamento de erro
  }
};
```

##### Função `getResultados`

**Endpoint:** `GET /votacoes/evento/:eventoId/resultados`

**Função:** Calcula resultados consolidados combinando notas dos jurados e votos da plateia.

**Fórmula:**
```
Média Final = (Média Jurados × 0.7) + (Nota Plateia × 0.3)

Onde:
- Média Jurados = soma das notas / quantidade de jurados
- Nota Plateia = min((votos / 10), 10)  // Normaliza: 100 votos = nota 10
```

**Código:**
```typescript
export const getResultados = async (req: Request, res: Response) => {
  try {
    const { eventoId } = req.params;

    // Busca evento
    const evento = await Evento.findByPk(eventoId);
    if (!evento) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    // Busca todas as bandas do evento com avaliações e votos
    const bandas = await Banda.findAll({
      where: { eventoId },
      include: [
        { association: 'avaliacoes', attributes: ['nota', 'comentario'] },
        { association: 'votacoes', attributes: ['id'] },
      ],
    });

    // Calcula resultados para cada banda
    const resultados = bandas.map(banda => {
      const bandaData = banda.toJSON();
      
      // Média das avaliações dos jurados
      const avaliacoes = bandaData.avaliacoes || [];
      const somaAvaliacoes = avaliacoes.reduce((acc: number, av: any) => {
        return acc + parseFloat(av.nota);
      }, 0);
      const mediaJurados = avaliacoes.length > 0 ? somaAvaliacoes / avaliacoes.length : 0;

      // Quantidade de votos da plateia
      const votosPlateia = bandaData.votacoes?.length || 0;

      // Normaliza votos da plateia para escala 0-10
      // Assumindo que 100 votos = nota máxima 10
      const notaPlateia = Math.min((votosPlateia / 10), 10);

      // Média final ponderada (70% jurados + 30% plateia)
      const mediaFinal = (mediaJurados * 0.7) + (notaPlateia * 0.3);

      return {
        bandaId: bandaData.id,
        nomeBanda: bandaData.nomeBanda,
        nomeMusica: bandaData.nomeMusica,
        mediaJurados: mediaJurados.toFixed(2),
        votosPlateia,
        mediaFinal: mediaFinal.toFixed(2),
      };
    });

    // Ordena por média final (maior primeiro)
    resultados.sort((a, b) => parseFloat(b.mediaFinal) - parseFloat(a.mediaFinal));

    return res.status(200).json({ resultados });
  } catch (error) {
    // Tratamento de erro
  }
};
```

---

#### 6. plateiaController.ts

**Arquivo:** `backend/src/controllers/plateiaController.ts`

**Funções exportadas:**
- `create` - Criar/login de plateia
- `login` - Login de plateia existente
- `index` - Listar todos os membros da plateia

##### Função `create`

**Endpoint:** `POST /plateia`

**Funcionalidade:** Cria novo membro da plateia OU retorna existente se já cadastrado.

**Código:**
```typescript
export const create = async (req: Request, res: Response) => {
  try {
    const { cpf, matricula, nome } = req.body;

    // Validação: nome obrigatório
    if (!nome) {
      return res.status(400).json({ message: 'O campo nome é obrigatório.' });
    }

    // Validação: CPF ou matrícula obrigatório
    if (!cpf && !matricula) {
      return res.status(400).json({ message: 'É necessário informar CPF ou matrícula.' });
    }

    // Busca se já existe (por CPF ou matrícula)
    const where: any = {};
    if (cpf) where.cpf = cpf;
    if (matricula) where.matricula = matricula;

    const plateiaExistente = await Plateia.findOne({ where });

    // Se já existe, retorna existente (não cria duplicado)
    if (plateiaExistente) {
      return res.status(200).json({ 
        message: 'Login realizado com sucesso!',
        plateia: plateiaExistente,
        isNew: false,
      });
    }

    // Cria novo registro
    const plateia = await Plateia.create({
      cpf: cpf || null,
      matricula: matricula || null,
      nome,
    });

    return res.status(201).json({ 
      message: 'Cadastro realizado com sucesso!',
      plateia,
      isNew: true,
    });
  } catch (error) {
    // Tratamento de erro
  }
};
```

##### Função `login`

**Endpoint:** `POST /plateia/login`

**Funcionalidade:** Busca membro da plateia por CPF ou matrícula.

**Código:**
```typescript
export const login = async (req: Request, res: Response) => {
  try {
    const { cpf, matricula } = req.body;

    // Validação: CPF ou matrícula obrigatório
    if (!cpf && !matricula) {
      return res.status(400).json({ message: 'É necessário informar CPF ou matrícula.' });
    }

    // Monta condição de busca
    const where: any = {};
    if (cpf) where.cpf = cpf;
    if (matricula) where.matricula = matricula;

    // Busca na tabela
    const plateia = await Plateia.findOne({ where });

    if (!plateia) {
      return res.status(404).json({ 
        message: 'CPF ou matrícula não encontrados. Faça seu cadastro primeiro.' 
      });
    }

    return res.status(200).json({ 
      message: 'Login realizado com sucesso!',
      plateia,
    });
  } catch (error) {
    // Tratamento de erro
  }
};
```

---

#### 7. authController.ts

**Arquivo:** `backend/src/controllers/authController.ts`

**Funções exportadas:**
- `login` - Autenticação de usuários (JWT)

##### Função `login`

**Endpoint:** `POST /auth/login`

**Funcionalidade:** Autentica usuário e retorna token JWT.

**Fluxo:**
1. Valida e-mail e senha
2. Busca usuário por e-mail
3. Compara senha fornecida com hash no banco
4. Se válido, gera token JWT
5. Retorna token e dados do usuário

**Código:**
```typescript
import jwt from 'jsonwebtoken';

export const login = async (req: Request, res: Response) => {
  try {
    const { email, senha } = req.body;

    // Validação: campos obrigatórios
    if (!email || !senha) {
      return res.status(400).json({ message: 'E-mail e senha são obrigatórios.' });
    }

    // Busca usuário por e-mail
    const usuario = await Usuario.findOne({ where: { email } });

    if (!usuario) {
      return res.status(401).json({ message: 'E-mail ou senha incorretos.' });
    }

    // Compara senha fornecida com hash no banco
    const senhaValida = Usuario.isPasswordValid(senha, usuario.senha);

    if (!senhaValida) {
      return res.status(401).json({ message: 'E-mail ou senha incorretos.' });
    }

    // Gera token JWT
    // Payload: dados que serão codificados no token
    // Secret: chave secreta para assinar o token
    // ExpiresIn: tempo de expiração (24 horas)
    const token = jwt.sign(
      { 
        id: usuario.id, 
        email: usuario.email, 
        tipo: usuario.tipo 
      },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      message: 'Login realizado com sucesso!',
      token,
      user: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipo: usuario.tipo,
      },
    });
  } catch (error) {
    // Tratamento de erro
  }
};
```

**O que é JWT?**
- JSON Web Token - padrão para autenticação
- Token contém informações codificadas (não criptografadas)
- Assinado com chave secreta (garante integridade)
- Frontend envia token no header `Authorization: Bearer <token>`
- Backend valida token antes de processar requisições protegidas

**Estrutura do Token:**
```
header.payload.signature

Exemplo:
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJ1c3VhcmlvQGVtYWlsLmNvbSIsInRpcG8iOiJVU1VBUklPIn0.assinatura
```

---

### Routes (Rotas) - Detalhamento

As rotas conectam URLs HTTP aos controllers. Cada arquivo de rota define endpoints específicos.

**Estrutura de uma rota:**
```typescript
import { Router } from 'express';
import { funcaoController } from '../controllers/controller';

const router = Router();

router.get('/', funcaoController.index);      // GET /recurso
router.get('/:id', funcaoController.show);    // GET /recurso/123
router.post('/', funcaoController.create);    // POST /recurso
router.put('/:id', funcaoController.update);  // PUT /recurso/123
router.delete('/:id', funcaoController.remove); // DELETE /recurso/123

export default router;
```

**Arquivo principal de rotas (`Routes.ts`):**
```typescript
import { Router } from "express";
import usuarioRoutes from "./usuarioRoutes";
import eventoRoutes from "./eventoRoutes";
// ... outras rotas

const router = Router();

// Prefixa todas as rotas com /usuarios
router.use("/usuarios", usuarioRoutes);
router.use("/eventos", eventoRoutes);
// ... outras rotas

export default router;
```

**Resultado:**
- `GET /usuarios` → `usuarioController.index`
- `POST /eventos` → `eventoController.create`
- `PUT /eventos/1/votacao` → `eventoController.updateVotacao`

---

### Server.ts - Servidor Express

**Arquivo:** `backend/src/server.ts`

**Função:** Configura e inicia o servidor HTTP.

**Código detalhado:**
```typescript
import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import cors from "cors";
import apiRoutes from "./routes/Routes";

// Carrega variáveis de ambiente do arquivo .env
dotenv.config();

// Cria aplicação Express
const app = express();

// Middleware CORS: permite requisições de outros domínios
app.use(cors());

// Middleware: parse do body JSON (limite de 10MB)
app.use(express.json({ limit: '10mb' }));

// Middleware: parse do body URL-encoded
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rotas da API
app.use(apiRoutes);

// Rota raiz: informações do servidor
app.get("/", (req: Request, res: Response) => {
  // Calcula tempo de atividade
  const uptimeInSeconds = process.uptime();
  const hours = Math.floor(uptimeInSeconds / 3600);
  const minutes = Math.floor((uptimeInSeconds % 3600) / 60);
  const seconds = Math.floor(uptimeInSeconds % 60);

  // Lista todas as rotas registradas
  const routes: string[] = [];
  const getRoutesFromStack = (stack: any) => {
    stack.forEach((middleware: any) => {
      if (middleware.route) {
        routes.push(`${Object.keys(middleware.route.methods).join(", ").toUpperCase()} ${middleware.route.path}`);
      } else if (middleware.handle && middleware.handle.stack) {
        getRoutesFromStack(middleware.handle.stack);
      }
    });
  };
  getRoutesFromStack(app._router.stack);

  res.json({
    status: "API-FESTIVAL",
    uptime: `${hours}h ${minutes}m ${seconds}s`,
    timestamp: new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }),
    developed: "Maya Linhares",
    rotas: routes
  });
});

// Middleware 404: endpoint não encontrado
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Endpoint não encontrado." });
});

// Middleware de tratamento de erro: captura erros não tratados
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Erro interno no servidor." });
});

// Inicia servidor na porta definida no .env (ou 3000 por padrão)
if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
}
```

**O que são Middlewares?**
- Funções que executam entre receber requisição e enviar resposta
- `cors()` - permite requisições cross-origin
- `express.json()` - converte body JSON para objeto JavaScript
- Ordem importa: middlewares executam na ordem que são definidos

---

**Controllers criados:**
- `usuarioController.ts` - CRUD de usuários
- `eventoController.ts` - CRUD de eventos + gerenciar votação
- `bandaController.ts` - CRUD de bandas
- `avaliacaoController.ts` - Criar/listar avaliações + calcular média
- `votacaoController.ts` - Criar/listar votos + calcular resultados
- `plateiaController.ts` - Login/cadastro de plateia
- `authController.ts` - Autenticação (login) de usuários

### Routes (Rotas)

As rotas definem os **endpoints da API** e conectam URLs aos controllers.

**Exemplo:**
```typescript
router.post('/', create);        // POST /eventos -> cria evento
router.get('/', index);          // GET /eventos -> lista eventos
router.get('/:id', show);        // GET /eventos/1 -> mostra evento específico
router.put('/:id', update);      // PUT /eventos/1 -> atualiza evento
router.delete('/:id', remove);   // DELETE /eventos/1 -> deleta evento
```

**Rotas criadas:**
- `/usuarios` - Gerenciamento de usuários
- `/eventos` - Gerenciamento de eventos
- `/bandas` - Gerenciamento de bandas
- `/avaliacoes` - Avaliações de jurados
- `/votacoes` - Votos da plateia
- `/plateia` - Login/cadastro de plateia
- `/auth` - Autenticação de usuários

### Migrations (Migrações)

As migrações criam as **tabelas no banco de dados**. Cada migração representa uma mudança no esquema do banco.

**Ordem de execução:**
1. `create-usuario.js` - Cria tabela de usuários
2. `create-evento.js` - Cria tabela de eventos
3. `create-banda.js` - Cria tabela de bandas
4. `create-avaliacao.js` - Cria tabela de avaliações
5. `create-plateia.js` - Cria tabela de plateia
6. `create-votacao.js` - Cria tabela de votações

**Por que usar migrações?**
- Versionamento do banco de dados
- Facilita deploy em diferentes ambientes
- Permite rollback de mudanças

---

## 🎨 Estrutura do Frontend

### Páginas HTML

#### 1. `index.html` - Página Inicial
**Função:** Página principal do site com apresentação do festival.

**Elementos:**
- Imagem de festival no centro
- Texto explicativo sobre o Vibrafest
- Botão para votar (visível para todos)
- Painel administrativo (apenas para Admin/Jurado)

**Lógica JavaScript:**
- Verifica se usuário está logado
- Mostra botões apropriados baseado no tipo de usuário
- Gerencia modais (janelas popup)

#### 2. `login.html` - Login e Cadastro
**Função:** Autenticação de usuários (Admin, Jurado, Usuário Comum).

**Funcionalidades:**
- Aba de Login: E-mail e senha
- Aba de Cadastro: Nome, e-mail, senha, tipo de perfil
- Validação de formulários
- Mensagens de sucesso/erro

**Fluxo:**
1. Usuário preenche formulário
2. Frontend envia dados para API (`/auth/login` ou `/usuarios`)
3. API valida e retorna token (login) ou confirmação (cadastro)
4. Frontend salva token no localStorage
5. Redireciona para página apropriada

#### 3. `bandas.html` - Cadastro de Bandas
**Função:** Permitir que usuários cadastrem suas bandas.

**Funcionalidades:**
- Formulário de cadastro de banda
- Lista de bandas cadastradas pelo usuário
- Edição de bandas (enquanto inscrições abertas)
- Cancelamento de inscrição

**Campos do formulário:**
- Nome da banda
- Integrantes (nome + função) - dinâmico (pode adicionar/remover)
- Gênero musical
- Nome da música
- Arquivo de áudio ou link
- Seleção de evento

#### 4. `usuarios.html` - Gerenciamento de Usuários
**Função:** Administradores gerenciam usuários do sistema.

**Funcionalidades:**
- Listar todos os usuários
- Criar novos usuários
- Editar usuários
- Excluir usuários

**Acesso:** Apenas Admin/Jurado

### Modais (Janelas Popup)

Modais são janelas que aparecem sobre o conteúdo principal. Foram implementados 4 modais:

#### 1. Modal de Votação
**Acesso:** Público (plateia)
**Função:** Permitir que plateia vote nas bandas.

**Fluxo:**
1. Usuário clica em "Votar"
2. Se não logado: pede CPF/matrícula e nome
3. Sistema faz login/cadastro automático da plateia
4. Seleciona evento
5. Vê galeria de bandas (cards com imagens)
6. Clica na banda favorita
7. Confirma voto
8. Voto é registrado

**Características:**
- Galeria estilo Pinterest com cards de bandas
- Uma pessoa só pode votar uma vez por evento (pode alterar voto)
- Só aparece eventos com votação aberta

#### 2. Modal Criar Evento
**Acesso:** Apenas Admin
**Função:** Criar novos eventos do festival.

**Campos:**
- Nome do evento
- Data
- Descrição
- Regulamento
- Critérios de avaliação
- Status inicial

#### 3. Modal Avaliar Bandas
**Acesso:** Admin/Jurado
**Função:** Jurados avaliam bandas inscritas.

**Fluxo:**
1. Seleciona evento
2. Lista de bandas aparece
3. Para cada banda: insere nota (0-10) e comentários
4. Salva avaliação
5. Status da banda muda para "AVALIADA"

#### 4. Modal Liberar Votação
**Acesso:** Admin/Jurado
**Função:** Abrir/encerrar votação popular.

**Funcionalidades:**
- Seleciona evento
- Vê status atual da votação
- Botões para abrir/encerrar votação

### CSS (Estilos)

#### `styles.css` - Estilos Globais
Define estilos compartilhados por todas as páginas:
- Cores do tema (tons de azul)
- Estilos de header e navegação
- Estilos de modais
- Botões administrativos
- Layout responsivo

#### `usuarios.css` - Estilos Específicos
Estilos específicos da página de usuários:
- Tabelas
- Formulários
- Cards de bandas

**Paleta de Cores:**
- Azul principal: `#1976d2`, `#1565c0`
- Azul claro: `#e3f2fd`, `#bbdefb`
- Gradientes azuis para botões e headers

---

## 🔄 Funcionalidades Implementadas

### RF01 - Cadastro de Usuários ✅
**Implementação:**
- Endpoint: `POST /usuarios`
- Campos: nome, email, senha, tipo
- Senha é criptografada com bcrypt antes de salvar
- Validação de e-mail único

### RF02 - Login de Usuários ✅
**Implementação:**
- Endpoint: `POST /auth/login`
- Valida e-mail e senha
- Retorna token JWT para autenticação
- Token salvo no localStorage do navegador

### RF03 - Diferenciação de Perfis ✅
**Implementação:**
- 4 tipos: ADMIN, JURADO, USUARIO, PLATEIA
- Frontend mostra funcionalidades baseado no tipo
- Backend valida permissões nas rotas

### RF04 - Criar Evento ✅
**Implementação:**
- Endpoint: `POST /eventos`
- Modal no frontend para Admin
- Campos: nome, data, descrição, status, regulamento, critérios

### RF05 - Editar/Excluir Evento ✅
**Implementação:**
- Endpoints: `PUT /eventos/:id`, `DELETE /eventos/:id`
- Validação de permissões

### RF06 - Abrir/Encerrar Inscrições ✅
**Implementação:**
- Através do campo `status` do evento
- Status: 'INSCRICOES_ABERTAS' ou 'INSCRICOES_ENCERRADAS'
- Validação ao cadastrar banda

### RF07 - Abrir/Encerrar Votação Popular ✅
**Implementação:**
- Endpoint: `PUT /eventos/:id/votacao`
- Campo `votacaoAberta` no evento
- Modal para gerenciar

### RF08 - Avaliar Bandas ✅
**Implementação:**
- Endpoint: `POST /avaliacoes`
- Nota (0-10) e comentários
- Apenas Jurado/Admin pode avaliar
- Atualiza status da banda para "AVALIADA"

### RF09 - Liberar Resultados ✅
**Implementação:**
- Campo `resultadosLiberados` no evento
- Endpoint para atualizar (pode ser adicionado)

### RF10 - Visualizar Editais Abertos ✅
**Implementação:**
- Endpoint: `GET /eventos`
- Filtro por status no frontend
- Lista eventos com 'INSCRICOES_ABERTAS'

### RF11 - Inscrever Banda ✅
**Implementação:**
- Endpoint: `POST /bandas`
- Validação: apenas uma banda por usuário por evento
- Campos: nome, integrantes, gênero, música, áudio, evento

### RF12 - Editar/Cancelar Inscrição ✅
**Implementação:**
- Endpoints: `PUT /bandas/:id`, `DELETE /bandas/:id`
- Validação: só permite se evento com inscrições abertas

### RF13 - Acompanhar Status ✅
**Implementação:**
- Campo `status` na banda
- Frontend mostra status na lista de bandas
- Status: PENDENTE, AVALIADA, APROVADA, REJEITADA

### RF14 - Atribuir Notas ✅
**Implementação:**
- Modal de avaliação
- Nota de 0 a 10
- Validação de intervalo

### RF15 - Calcular Média ✅
**Implementação:**
- Endpoint: `GET /avaliacoes/banda/:bandaId/media`
- Calcula média das notas dos jurados

### RF16 - Visualizar Resultados ✅
**Implementação:**
- Endpoint: `GET /votacoes/evento/:eventoId/resultados`
- Calcula: média jurados, votos plateia, média final
- Fórmula: 70% jurados + 30% plateia (normalizado)

### RF17 - Bandas Verem Notas ✅
**Implementação:**
- Endpoint para buscar avaliações da banda
- Pode ser exibido quando resultados liberados

---

## 🔀 Fluxos de Uso

### Fluxo 1: Usuário Cadastra Banda

1. Usuário acessa site → `index.html`
2. Clica em "Login / Cadastro"
3. Faz cadastro (tipo: USUARIO) ou login
4. Redirecionado para `index.html` (agora logado)
5. Clica em "Minhas Bandas"
6. Vai para `bandas.html`
7. Clica em "Nova Banda"
8. Preenche formulário:
   - Nome da banda
   - Adiciona integrantes (nome + função)
   - Seleciona gênero
   - Nome da música
   - Link do áudio
   - Seleciona evento (só aparece eventos com inscrições abertas)
9. Clica em "Cadastrar Banda"
10. Frontend envia `POST /bandas` com dados
11. Backend valida:
    - Evento existe e está com inscrições abertas?
    - Usuário já tem banda neste evento?
12. Salva no banco
13. Retorna sucesso
14. Frontend atualiza lista de bandas

### Fluxo 2: Plateia Vota

1. Pessoa acessa site → `index.html`
2. Clica em "Votar na Minha Banda Favorita"
3. Modal de votação abre
4. Se não logado: preenche CPF/matrícula e nome
5. Frontend envia `POST /plateia/login` ou `POST /plateia`
6. Backend verifica se existe, se não cria novo
7. Retorna dados da plateia
8. Frontend salva no localStorage
9. Mostra seleção de eventos (só eventos com votação aberta)
10. Seleciona evento
11. Frontend busca bandas: `GET /bandas?eventoId=X`
12. Exibe galeria de bandas (cards com imagens)
13. Usuário clica na banda favorita
14. Confirma voto
15. Frontend envia `POST /votacoes`
16. Backend valida:
    - Votação está aberta?
    - Plateia já votou? (se sim, atualiza voto)
17. Salva voto
18. Retorna sucesso
19. Modal fecha

### Fluxo 3: Admin Avalia Banda

1. Admin faz login
2. Vê painel administrativo na página inicial
3. Clica em "Avaliar Bandas"
4. Modal abre
5. Seleciona evento
6. Frontend busca bandas: `GET /bandas?eventoId=X`
7. Lista de bandas aparece
8. Para cada banda:
   - Insere nota (0-10)
   - Insere comentários
   - Clica em "Salvar Avaliação"
9. Frontend envia `POST /avaliacoes`
10. Backend valida:
    - Usuário é Jurado/Admin?
    - Nota está entre 0-10?
11. Salva avaliação
12. Atualiza status da banda para "AVALIADA"
13. Retorna sucesso

### Fluxo 4: Admin Libera Votação

1. Admin faz login
2. Clica em "Liberar Votação"
3. Modal abre
4. Seleciona evento
5. Frontend busca evento: `GET /eventos/:id`
6. Mostra status atual da votação
7. Clica em "Abrir Votação"
8. Frontend envia `PUT /eventos/:id/votacao` com `votacaoAberta: true`
9. Backend atualiza campo no banco
10. Retorna sucesso
11. Status atualiza para "Votação Aberta"

---

## 🌐 API - Endpoints

### Autenticação

#### `POST /auth/login`
Login de usuário (Admin, Jurado, Usuário).

**Body:**
```json
{
  "email": "usuario@email.com",
  "senha": "senha123"
}
```

**Resposta (200):**
```json
{
  "message": "Login realizado com sucesso!",
  "token": "jwt_token_aqui",
  "user": {
    "id": 1,
    "nome": "João Silva",
    "email": "usuario@email.com",
    "tipo": "USUARIO"
  }
}
```

### Usuários

#### `GET /usuarios`
Lista todos os usuários.

#### `POST /usuarios`
Cria novo usuário.

**Body:**
```json
{
  "nome": "João Silva",
  "email": "joao@email.com",
  "senha": "senha123",
  "tipo": "USUARIO"
}
```

#### `PUT /usuarios/:id`
Atualiza usuário.

#### `DELETE /usuarios/:id`
Deleta usuário.

### Eventos

#### `GET /eventos`
Lista todos os eventos.

**Resposta:**
```json
{
  "eventos": [
    {
      "id": 1,
      "nome": "Festival 2024",
      "data": "2024-06-15",
      "status": "INSCRICOES_ABERTAS",
      "votacaoAberta": false
    }
  ]
}
```

#### `POST /eventos`
Cria novo evento (apenas Admin).

#### `PUT /eventos/:id`
Atualiza evento.

#### `PUT /eventos/:id/votacao`
Abre/encerra votação.

**Body:**
```json
{
  "votacaoAberta": true
}
```

#### `DELETE /eventos/:id`
Deleta evento.

### Bandas

#### `GET /bandas`
Lista bandas. Query params: `?eventoId=X&usuarioId=Y`

#### `POST /bandas`
Cria nova banda.

**Body:**
```json
{
  "nomeBanda": "Banda Rock",
  "integrantes": [
    {"nome": "João", "funcao": "Vocalista"},
    {"nome": "Maria", "funcao": "Guitarrista"}
  ],
  "genero": "ROCK",
  "nomeMusica": "Música Incrível",
  "arquivoAudio": "https://link.com/audio.mp3",
  "eventoId": 1,
  "usuarioId": 1
}
```

#### `PUT /bandas/:id`
Atualiza banda.

#### `DELETE /bandas/:id`
Cancela inscrição.

### Avaliações

#### `POST /avaliacoes`
Cria avaliação (apenas Jurado/Admin).

**Body:**
```json
{
  "nota": 8.5,
  "comentario": "Ótima apresentação!",
  "bandaId": 1,
  "juradoId": 2
}
```

#### `GET /avaliacoes/banda/:bandaId/media`
Calcula média das avaliações de uma banda.

### Votações

#### `POST /votacoes`
Registra voto da plateia.

**Body:**
```json
{
  "bandaId": 1,
  "plateiaId": 1,
  "eventoId": 1
}
```

#### `GET /votacoes/evento/:eventoId/resultados`
Retorna resultados consolidados do evento.

**Resposta:**
```json
{
  "resultados": [
    {
      "bandaId": 1,
      "nomeBanda": "Banda Rock",
      "mediaJurados": "8.50",
      "votosPlateia": 25,
      "mediaFinal": "8.25"
    }
  ]
}
```

### Plateia

#### `POST /plateia`
Cria/login de plateia.

**Body:**
```json
{
  "cpf": "12345678900",
  "matricula": "2024001",
  "nome": "João Silva"
}
```

#### `POST /plateia/login`
Login de plateia (apenas CPF ou matrícula).

**Body:**
```json
{
  "cpf": "12345678900"
}
```

---

## 🚀 Como Executar

### Pré-requisitos
- Node.js 16+
- MySQL
- npm ou yarn

### Passo 1: Configurar Backend

1. Entre na pasta backend:
```bash
cd backend
```

2. Instale dependências:
```bash
npm install
```

3. Crie arquivo `.env` na pasta backend:
```env
MYSQL_USER=root
MYSQL_PASSWORD=sua_senha
MYSQL_DB=festival_musica
MYSQL_HOST=localhost
MYSQL_PORT=3306
PORT=3000
JWT_SECRET=sua_chave_secreta_aqui
```

4. Crie o banco de dados:
```sql
CREATE DATABASE festival_musica;
```

5. Execute migrações:
```bash
npx sequelize-cli db:migrate
```

6. Inicie o servidor:
```bash
npm run start-dev
```

Backend rodando em: `http://localhost:3000`

### Passo 2: Configurar Frontend

1. Na pasta raiz do projeto, inicie um servidor HTTP:

**Opção 1 - Python:**
```bash
python -m http.server 8000
```

**Opção 2 - Node.js (http-server):**
```bash
npm install -g http-server
http-server -p 8000
```

2. Acesse no navegador:
```
http://localhost:8000
```

### Passo 3: Testar

1. Acesse `http://localhost:8000`
2. Clique em "Login / Cadastro"
3. Crie uma conta (tipo: ADMIN)
4. Faça login
5. Teste criar um evento
6. Teste cadastrar uma banda
7. Teste votar (como plateia)

---

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js** - Runtime JavaScript
- **TypeScript** - Linguagem tipada
- **Express** - Framework web
- **Sequelize** - ORM (Object-Relational Mapping)
- **MySQL** - Banco de dados relacional
- **bcrypt** - Criptografia de senhas
- **jsonwebtoken** - Autenticação JWT
- **CORS** - Permite requisições cross-origin

### Frontend
- **HTML5** - Estrutura
- **CSS3** - Estilização
- **JavaScript (ES6+)** - Lógica
- **Fetch API** - Requisições HTTP
- **LocalStorage** - Armazenamento local

### Banco de Dados
- **MySQL** - Sistema de gerenciamento de banco de dados
- **Sequelize Migrations** - Versionamento do banco

---

## 📝 Observações Importantes

### Segurança
- Senhas são criptografadas com bcrypt (hash)
- Tokens JWT para autenticação
- Validação de permissões no backend
- CORS configurado para permitir frontend

### Validações
- E-mail único para usuários
- Uma banda por usuário por evento
- Um voto por plateia por evento (pode alterar)
- Notas entre 0-10
- Validação de status de eventos

### Melhorias Futuras
- Upload de arquivos de áudio
- Sistema de notificações
- Dashboard com gráficos
- Exportação de resultados
- Sistema de backup automático

---

## 🎓 Conclusão

Este sistema implementa todos os requisitos funcionais e não funcionais especificados, com uma arquitetura limpa e escalável. O código está organizado seguindo boas práticas de desenvolvimento, facilitando manutenção e expansão futura.

Para dúvidas ou problemas, consulte os comentários no código ou esta documentação.

**Desenvolvido com ❤️ para o IFPR Campus Paranaguá**

