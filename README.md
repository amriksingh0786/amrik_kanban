# Task Management Application

A web-based task management application built with React (frontend) and Express (backend), featuring board organization and drag-and-drop task management with a professional UI including loading states, error handling, and toast notifications.

## Project Status

**Current Phase**: Complete ✅
**Branch**: `001-task-management-app`

### Completed
- ✅ Phase 1: Project Setup (T001-T010)
- ✅ Phase 2: Foundational Infrastructure (T011-T025)
- ✅ Phase 3: Board Management (T026-T050)
- ✅ Phase 4: Task Management (T051-T079)
- ✅ Phase 5: Drag and Drop (T080-T110)
- ✅ Phase 6: Polish & Quality (T111-T140)

## Features

### Core Functionality
- **Board Management**: Create, read, update, and delete boards
- **Task Management**: Full CRUD operations for tasks within boards
- **Drag and Drop**: Intuitive drag-and-drop interface for moving tasks between columns
- **Status Columns**: Three-column layout (TODO, IN_PROGRESS, DONE)
- **Automatic Positioning**: Smart position calculation for task ordering
- **Theme Support**: Light and dark mode with persistence

### Quality Features
- **Loading States**: Spinners and skeleton screens during async operations
- **Error Handling**: Comprehensive error boundaries and user-friendly error messages
- **Toast Notifications**: Real-time feedback for user actions
- **Retry Mechanisms**: Automatic retry options for failed operations
- **Responsive Design**: Mobile-first approach supporting 375px+ screens
- **Accessibility**: WCAG AA compliant with ARIA labels and keyboard navigation

## Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **PostgreSQL**: v14.0 or higher
- **Git**: v2.30.0 or higher

## Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Validation**: Zod
- **Logging**: Winston (with request ID tracking)
- **Testing**: Jest + Supertest (contract tests)

### Frontend
- **Framework**: React 18 with TypeScript
- **HTTP Client**: Axios
- **Styling**: CSS Modules (no external component libraries)
- **State Management**: React Context API
- **Testing**: Jest + React Testing Library

## Installation

### 1. Clone and Setup

```bash
git clone <repository-url>
cd assignment
git checkout 001-task-management-app
```

### 2. Install Dependencies

```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

### 3. Database Setup

```bash
# Create PostgreSQL database
createdb task_management_dev

# Configure environment variables
cd backend
cp .env.example .env
# Edit .env with your database credentials
```

**Example `.env` configuration:**
```
PORT=3001
DATABASE_URL="postgresql://username:password@localhost:5432/task_management_dev"
LOG_LEVEL=debug
CORS_ORIGIN=http://localhost:3000
NODE_ENV=development
```

### 4. Run Database Migrations

```bash
cd backend

# Generate Prisma Client
npx prisma generate

# Run migrations to create tables
npx prisma migrate dev --name init
```

## Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Server runs at `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```
Application opens at `http://localhost:3000`

### Verify Setup

Backend health check:
```bash
curl http://localhost:3001/health
# Expected: {"status":"ok","timestamp":"..."}
```

### Production Build

```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
# Serve the build folder with a static server
```

## Testing

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for comprehensive testing procedures.

### Quick Test Commands

#### Backend Tests
```bash
cd backend
npm test              # Run all tests
npm test -- --watch   # Watch mode
npm test -- --coverage # Coverage report
npm run lint          # ESLint check
npm run format        # Prettier format
npm run type-check    # TypeScript check
```

#### Frontend Tests
```bash
cd frontend
npm test              # Run all tests (watch mode)
npm test -- --coverage --watchAll=false # Coverage report
npm run lint          # ESLint check
npm run format        # Prettier format
npm run type-check    # TypeScript check
```

### Test Coverage

Current coverage targets:
- Backend API: >80% coverage
- Frontend Components: >70% coverage
- Contract Tests: 100% of API endpoints

## Project Structure

```
assignment/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   ├── src/
│   │   ├── api/
│   │   │   ├── middleware/        # Express middleware (error, validation)
│   │   │   ├── routes/            # API route handlers
│   │   │   └── schemas/           # Zod validation schemas
│   │   ├── services/              # Business logic (board, task services)
│   │   ├── utils/
│   │   │   └── logger.ts          # Winston logger with requestId
│   │   ├── app.ts                 # Express app configuration
│   │   └── index.ts               # Server entry point
│   ├── tests/
│   │   └── contract/              # Contract tests for all endpoints
│   ├── .env.example
│   ├── .eslintrc.js
│   ├── .prettierrc
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Board/             # Board components (Card, Form, Modal)
│   │   │   ├── Task/              # Task components (Card, Column, Forms)
│   │   │   ├── common/            # Reusable UI components
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Spinner.tsx    # Loading spinner
│   │   │   │   ├── ErrorBoundary.tsx  # Error boundary
│   │   │   │   ├── Toast.tsx      # Toast notifications
│   │   │   │   └── ToastContainer.tsx
│   │   │   └── layout/            # Layout components (Header, Container)
│   │   ├── context/               # React contexts (Board, Task, Theme)
│   │   ├── hooks/                 # Custom hooks
│   │   │   ├── useBoards.ts       # Board management hook
│   │   │   ├── useTasks.ts        # Task management hook
│   │   │   ├── useDragDrop.ts     # Drag and drop logic
│   │   │   ├── useTheme.ts        # Theme management
│   │   │   └── useToast.ts        # Toast notifications
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx      # Board list view
│   │   │   └── BoardView.tsx      # Task board view with drag-drop
│   │   ├── services/
│   │   │   ├── api.ts             # Axios API client
│   │   │   ├── boardService.ts    # Board API calls
│   │   │   └── taskService.ts     # Task API calls
│   │   ├── styles/
│   │   │   ├── global.css         # CSS design tokens
│   │   │   └── themes/            # Light and dark themes
│   │   ├── types/                 # TypeScript type definitions
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── .eslintrc.js
│   ├── .prettierrc
│   ├── package.json
│   └── tsconfig.json
│
├── specs/001-task-management-app/
│   ├── spec.md                    # Feature specification
│   ├── plan.md                    # Technical plan
│   ├── tasks.md                   # Task breakdown (140 tasks)
│   ├── data-model.md              # Database design
│   └── contracts/
│       └── openapi.yaml           # API specification
│
├── TESTING_GUIDE.md               # Comprehensive testing documentation
└── README.md
```

## API Documentation

API specification: `specs/001-task-management-app/contracts/openapi.yaml`

### Board Endpoints
- `GET /api/v1/boards` - List all boards
- `POST /api/v1/boards` - Create board
- `GET /api/v1/boards/:id` - Get board by ID
- `PUT /api/v1/boards/:id` - Update board
- `DELETE /api/v1/boards/:id` - Delete board (cascades to tasks)

### Task Endpoints
- `GET /api/v1/boards/:boardId/tasks` - List tasks for board
- `POST /api/v1/boards/:boardId/tasks` - Create task
- `GET /api/v1/tasks/:id` - Get task by ID
- `PATCH /api/v1/tasks/:id` - Update task (partial update)
- `DELETE /api/v1/tasks/:id` - Delete task

### API Features
- **Request ID Tracking**: Every request gets a unique UUID logged with Winston
- **Validation**: Zod schema validation on all inputs
- **Error Handling**: Structured error responses with proper HTTP status codes
- **Logging**: Winston logger with request context and stack traces for errors

## Database Schema

### Board
- `id` (UUID, PK)
- `name` (VARCHAR 255, NOT NULL)
- `createdAt` (TIMESTAMP)
- `updatedAt` (TIMESTAMP)

### Task
- `id` (UUID, PK)
- `boardId` (UUID, FK → boards.id, CASCADE DELETE)
- `title` (VARCHAR 255, NOT NULL)
- `description` (TEXT, nullable)
- `status` (ENUM: TODO, IN_PROGRESS, DONE)
- `position` (INTEGER, NOT NULL)
- `createdAt` (TIMESTAMP)
- `updatedAt` (TIMESTAMP)

### Key Features
- **Cascade Delete**: Deleting a board automatically deletes all its tasks
- **Position Management**: Tasks maintain order within each status column
- **Indexed Fields**: UUID primary keys with automatic indexing

## Architecture Highlights

### Frontend Architecture
- **Component-Based**: Modular React components following single responsibility principle
- **Context API**: Global state management for boards, tasks, and theme
- **Custom Hooks**: Reusable logic for data fetching, drag-drop, and UI state
- **CSS Modules**: Scoped styling preventing conflicts
- **TypeScript**: Full type safety across the application

### Backend Architecture
- **Service Layer**: Business logic separated from route handlers
- **Middleware Pattern**: Request logging, error handling, and validation
- **Repository Pattern**: Prisma ORM for database abstraction
- **Error Handling**: Centralized error handling with custom AppError class

### Drag and Drop Algorithm

**Position Calculation Logic**:
1. User drags task to new column/position
2. Frontend calculates target position index
3. Backend receives: `{ status, position }`
4. Backend recalculates all positions in target column sequentially (0, 1, 2, ...)
5. If status changed, also recalculates source column positions
6. Frontend refreshes to get server-calculated positions

This ensures consistent positioning across clients and handles edge cases.

## Development Guidelines

See `.specify/memory/constitution.md` for project principles:

1. **Code Quality First**: Custom React components only, no external UI libraries
2. **Small Commits**: Max 5 files per commit
3. **Test-First Development**: TDD mandatory (Red-Green-Refactor)
4. **API Design Standards**: RESTful conventions with proper status codes
5. **Responsive UI**: Mobile-first approach (375px+)
6. **State Management**: React hooks (useState, useEffect, useContext)
7. **Observability**: Winston logging with request IDs
8. **Error Handling**: Comprehensive error boundaries and user feedback

## Code Quality

### ESLint & Prettier
Both backend and frontend are configured with:
- TypeScript ESLint for type checking
- Prettier for code formatting
- Pre-configured rules for consistent code style

Run quality checks:
```bash
# Backend
cd backend && npm run lint && npm run format && npm run type-check

# Frontend
cd frontend && npm run lint && npm run format && npm run type-check
```

### TypeScript
- Strict mode enabled
- No implicit any (warnings allowed for Express Request types)
- Full type coverage across both projects

## Troubleshooting

### Database Connection Issues
```bash
# Verify PostgreSQL is running
pg_isready

# Check database exists
psql -l | grep task_management

# Test connection
psql -d task_management_dev -c "SELECT 1"
```

### Port Already in Use
```bash
# Find process using port 3001 (backend)
lsof -i :3001

# Find process using port 3000 (frontend)
lsof -i :3000

# Kill process if needed
kill -9 <PID>
```

### Prisma Client Issues
```bash
cd backend

# Regenerate Prisma Client
npx prisma generate

# Reset database (warning: deletes all data)
npx prisma migrate reset
```

### Frontend Build Errors
```bash
cd frontend

# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear build cache
rm -rf build
```

### ESLint/TypeScript Errors
```bash
# Regenerate and format all code
cd backend
npm run format
cd ../frontend
npm run format

# Run type checks
cd backend && npm run type-check
cd ../frontend && npm run type-check
```

## Contributing

1. Create feature branch from `001-task-management-app`
2. Follow constitution principles (see `.specify/memory/constitution.md`)
3. Write tests first (TDD)
4. Keep commits small (max 5 files)
5. Run linters and tests before committing:
   ```bash
   npm run lint && npm test && npm run type-check
   ```
6. Ensure all tests pass before PR

## Performance Targets

### Backend
- API response time: <200ms (95th percentile)
- Database queries: <100ms
- Request logging: Every request tracked with UUID

### Frontend
- Initial load: <3 seconds
- Time to Interactive (TTI): <2.5 seconds
- First Contentful Paint (FCP): <1.5 seconds
- Subsequent navigation: <1 second

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile Safari (iOS 14+)
- Mobile Chrome (Android 10+)

## Accessibility

- WCAG AA compliance
- Keyboard navigation support
- Screen reader compatible
- ARIA labels on interactive elements
- Focus management in modals
- Color contrast >4.5:1

## Future Enhancements

Potential features for future iterations:
- User authentication and multi-user support
- Real-time collaboration with WebSockets
- Task assignments and due dates
- File attachments
- Search and filtering
- Archive completed boards
- Export/import functionality
- Email notifications
- Mobile native apps

## License

[Specify License]

## Support

For issues and questions:
1. Check [TESTING_GUIDE.md](./TESTING_GUIDE.md)
2. Review troubleshooting section above
3. Check existing issues in repository
4. Create new issue with reproduction steps

---

**Built with**: React, TypeScript, Express, PostgreSQL, Prisma
**Developed with**: Test-Driven Development, Clean Architecture, SOLID principles
