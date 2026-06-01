# ⚔️ TCG Manager — Sistema de Eventos de Trading Card Game

Sistema web completo para gerenciamento de eventos de TCG com autenticação JWT, controle de acesso baseado em papéis (RBAC), auditoria de ações e proteções de segurança alinhadas ao OWASP Top 10.

---

## 📋 Descrição do Sistema

O **TCG Manager** permite organizar e participar de eventos de cartas colecionáveis. A plataforma oferece:

- **Cadastro e login** com JWT (30 min de expiração)
- **3 papéis de usuário**: ADMIN, PLAYER, CROWD
- **Gestão de eventos** (criação, edição, exclusão — apenas ADMIN)
- **Gestão de decks** (cada PLAYER gerencia apenas seus próprios decks)
- **Logs de auditoria** com usuário, ação, IP e timestamp
- **Bloqueio de conta** após 5 tentativas de login falhas (15 minutos)

---

## 🔐 Fluxo de Autenticação

```
┌──────────┐     POST /api/auth/register      ┌───────────┐
│  Cliente │ ──────────────────────────────→  │  Backend  │
│          │ ←──────── JWT + dados do user ──  │ (Spring)  │
└──────────┘                                   └─────┬─────┘
                                                     │ BCrypt hash
                                                     ↓
                                              ┌────────────┐
     POST /api/auth/login                     │ PostgreSQL │
     email + senha                            └────────────┘
          │
          ▼
     Verifica hash BCrypt
     Verifica bloqueio de conta
          │
          ├── OK → gera JWT(userId, email, role) → retorna token
          └── FAIL → incrementa tentativas → bloqueia em ≥5 falhas

     Rotas protegidas:
     Authorization: Bearer <token>
          │
          ▼
     JwtAuthFilter → valida assinatura + expiração
          │
          ▼
     @PreAuthorize("hasRole('ADMIN')") ou similar
          │
          ▼
     Recurso retornado ou 403 Forbidden
```

---

## 👤 Tipos de Usuários

| Papel  | Descrição | Permissões |
|--------|-----------|------------|
| **ADMIN** | Administrador da plataforma | Criar/editar/excluir eventos, ver todos os usuários, alterar papéis, ver logs de auditoria |
| **PLAYER** | Jogador registrado | Criar/editar/excluir **seus próprios** decks, visualizar eventos |
| **CROWD** | Espectador | Visualizar eventos públicos e resultados. Sem permissão de escrita |

**Usuários padrão criados na inicialização:**

| Email | Senha | Papel |
|-------|-------|-------|
| `admin@tcg.com` | `Admin123!` | ADMIN |
| `crowd@tcg.com` | `Crowd123!` | CROWD |

Novos cadastros via `/register` recebem o papel PLAYER por padrão.

---

## 🛡️ Segurança Implementada

### OWASP A01 — Controle de Acesso
- Verificação centralizada no backend com Spring Security + `@PreAuthorize`
- PLAYERs só acessam/alteram seus próprios decks (verificação por `ownerId`)
- ADMINs têm acesso total
- CROWD não pode criar/editar nada

### OWASP A04 — Criptografia
- Senhas armazenadas com **BCrypt** (nunca texto puro)
- Segredo JWT via **variável de ambiente** (não hardcoded)
- Preparado para HTTPS em produção (reverse proxy)

### OWASP A05 — Injeção
- Acesso ao banco via **JPA Repository** com queries parametrizadas
- **Bean Validation** em todos os DTOs de entrada
- Sem concatenação de SQL

### OWASP A07 — Falhas de Autenticação
- Política de senha: mín. 8 chars, 1 maiúscula, 1 minúscula, 1 número
- **Bloqueio automático** após 5 tentativas falhas por 15 minutos
- JWT com expiração de **30 minutos**

### OWASP A09 — Auditoria
Eventos registrados com usuário, ação, IP e timestamp:
- `LOGIN_SUCCESS` / `LOGIN_FAILED_ATTEMPT_N` / `LOGIN_FAILED_ACCOUNT_NOW_LOCKED`
- `USER_REGISTERED`
- `EVENT_CREATED` / `EVENT_UPDATED` / `EVENT_DELETED`
- `DECK_CREATED` / `DECK_DELETED`

### OWASP A10 — Tratamento de Erros
- `GlobalExceptionHandler` centralizado
- Stack traces **nunca expostos** ao cliente
- Mensagens genéricas para o usuário, logs detalhados no servidor

---

## 🗺️ Rotas Protegidas

| Rota | Método | Permissão |
|------|--------|-----------|
| `/api/auth/register` | POST | Público |
| `/api/auth/login` | POST | Público |
| `/api/auth/me` | GET | Autenticado |
| `/api/events` | GET | Público |
| `/api/events/{id}` | GET | Público |
| `/api/events` | POST | ADMIN |
| `/api/events/{id}` | PUT | ADMIN |
| `/api/events/{id}` | DELETE | ADMIN |
| `/api/decks` | GET | PLAYER, ADMIN |
| `/api/decks/{id}` | GET | PLAYER (próprio), ADMIN |
| `/api/decks` | POST | PLAYER, ADMIN |
| `/api/decks/{id}` | PUT | PLAYER (próprio), ADMIN |
| `/api/decks/{id}` | DELETE | PLAYER (próprio), ADMIN |
| `/api/users` | GET | ADMIN |
| `/api/users/{id}/role` | PUT | ADMIN |
| `/api/audit` | GET | ADMIN |

---

## 🚀 Como Executar

### Pré-requisitos
- [Docker](https://docs.docker.com/get-docker/) e Docker Compose instalados

### 1. Clone o repositório

```bash
git clone <url-do-repositorio>
cd tcg-system
```

### 2. Suba todos os serviços

```bash
docker compose up --build
```

O primeiro build demora alguns minutos (download de dependências Maven e npm).

### 3. Acesse a aplicação

| Serviço | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080 |
| PostgreSQL | localhost:5432 |

### 4. Login inicial

```
Admin:  admin@tcg.com  /  Admin123!
Crowd:  crowd@tcg.com  /  Crowd123!
```

Ou cadastre um novo usuário (será criado como PLAYER).

### Parar os serviços

```bash
docker compose down
```

Para remover também os dados do banco:

```bash
docker compose down -v
```

---

## 🏗️ Estrutura do Projeto

```
tcg-system/
├── backend/
│   ├── src/main/java/com/tcg/
│   │   ├── config/          # SecurityConfig, DataInitializer
│   │   ├── controller/      # AuthController, EventController, DeckController, AdminController
│   │   ├── dto/             # AuthDto, EventDto, DeckDto
│   │   ├── entity/          # User, Event, Deck, AuditLog, Role
│   │   ├── exception/       # GlobalExceptionHandler + exceptions customizadas
│   │   ├── repository/      # JPA repositories
│   │   ├── security/        # JwtService, JwtAuthFilter
│   │   └── service/         # AuthService, EventService, DeckService, AuditService
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── context/         # AuthContext (estado global de auth)
│   │   ├── pages/
│   │   │   ├── auth/        # LoginPage, RegisterPage
│   │   │   ├── admin/       # AdminDashboard, AdminEvents, AdminUsers, AdminAudit
│   │   │   ├── player/      # PlayerDashboard, PlayerDecks
│   │   │   └── crowd/       # CrowdDashboard
│   │   ├── services/        # api.ts (axios com interceptors JWT)
│   │   ├── types/           # TypeScript interfaces
│   │   ├── App.tsx          # Rotas e PrivateRoute
│   │   └── index.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🧰 Stack Tecnológica

**Backend:**
- Java 17 + Spring Boot 3.2
- Spring Security + JWT (jjwt 0.12)
- JPA/Hibernate + PostgreSQL
- BCrypt para hash de senhas
- Bean Validation (Jakarta)
- Maven

**Frontend:**
- React 18 + TypeScript
- React Router v6
- Axios com interceptors
- Nginx (produção)

**Infraestrutura:**
- Docker + Docker Compose
- PostgreSQL 16