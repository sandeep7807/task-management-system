# Secure Task Management System

A full-stack task management application with role-based access control (RBAC) built using NX monorepo, NestJS, Angular, and TailwindCSS.

## 🚀 Quick Start

#### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

#### Installation

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials
```

#### Database Setup

```bash
# Create PostgreSQL database
createdb task_management

# Run database seeding (creates roles, permissions, organizations, and test users)
npm run db:seed
```

#### Running the Application

```bash
# Terminal 1: Start the backend API
npm run api:dev

# Terminal 2: Start the frontend dashboard (once implemented)
npm run dashboard:dev
```

The API will be available at `http://localhost:3000/api`
The dashboard will be available at `http://localhost:4200`

### Test Users

After seeding, you can login with these test accounts:

| Email           | Password    | Role   | Organization |
| --------------- | ----------- | ------ | ------------ |
| owner@acme.com  | password123 | Owner  | Acme Corp    |
| admin@acme.com  | password123 | Admin  | Acme Corp    |
| viewer@acme.com | password123 | Viewer | Acme Corp    |

## 📁 Architecture Overview

### NX Monorepo Structure

```
task-management-system/
├── apps/
│   ├── api/                    # NestJS backend application
│   │   └── src/
│   │       ├── auth/           # Authentication module (JWT, login, register)
│   │       ├── tasks/          # Task management module
│   │       ├── audit/          # Audit logging module
│   │       ├── database/       # TypeORM entities and seeds
│   │       ├── app.module.ts   # Main application module
│   │       └── main.ts         # Application entry point
│   │
│   └── dashboard/              # Angular frontend application
│       └── src/
│           ├── app/
│           │   ├── auth/       # Authentication components
│           │   ├── tasks/      # Task management components
│           │   └── shared/     # Shared components and services
│           └── main.ts
│
├── libs/
│   ├── data/                   # Shared TypeScript interfaces and DTOs
│   │   └── src/lib/
│   │       ├── interfaces/     # User, Task, Role, Organization interfaces
│   │       └── dtos/           # Request/Response DTOs
│   │
│   └── auth/                   # Reusable RBAC decorators and utilities
│       └── src/lib/
│           └── decorators/     # @Roles(), @Auth() decorators
│
├── .env                        # Environment configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies and scripts
```

**Rationale:**

- **NX Monorepo**: Chosen to provide a unified build system, shared configuration, and easy code sharing between frontend and backend.
- **Shared Libraries**: `libs/data` ensures Type Safety across the stack by sharing interfaces/DTOs. `libs/auth` promotes DRY by sharing authorization logic.

### Technology Stack

**Backend:**

- NestJS - Progressive Node.js framework
- TypeORM - ORM for database management
- PostgreSQL - Relational database
- JWT - JSON Web Tokens for authentication
- Passport - Authentication middleware
- Bcrypt - Password hashing

**Frontend:**

- Angular - Frontend framework
- TailwindCSS - Utility-first CSS framework
- RxJS - Reactive programming
- Angular CDK - Drag-and-drop functionality

**Shared:**

- TypeScript - Type-safe development
- NX - Monorepo management and build system

## 🗄️ Data Model

### Entity Relationship Diagram

```
┌─────────────────┐
│   Organization  │
│─────────────────│
│ id (PK)         │
│ name            │
│ parentId (FK)   │◄───┐
└─────────────────┘    │ Self-referencing
         ▲             │ (2-level hierarchy)
         │             │
         │             │
         │        ┌────┴────────────┐
         │        │   Organization  │
         │        │   (child)       │
         │        └─────────────────┘
         │
         │
    ┌────┴─────┐
    │   User   │
    │──────────│
    │ id (PK)  │
    │ email    │
    │ password │
    │ orgId    │
    │ roleId   │
    └──────────┘
         │
         │
         ▼
    ┌──────────┐
    │   Task   │
    │──────────│
    │ id (PK)  │
    │ title    │
    │ status   │
    │ category │
    │ userId   │
    │ orgId    │
    └──────────┘

┌──────────────┐       ┌────────────────┐
│     Role     │◄─────►│   Permission   │
│──────────────│       │────────────────│
│ id (PK)      │       │ id (PK)        │
│ name         │       │ resource       │
│              │       │ action         │
└──────────────┘       └────────────────┘
```

### Entities

**User**

- `id`: UUID primary key
- `email`: Unique email address
- `password`: Bcrypt hashed password
- `organizationId`: Foreign key to Organization
- `roleId`: Foreign key to Role
- `createdAt`, `updatedAt`: Timestamps

**Organization**

- `id`: UUID primary key
- `name`: Organization name
- `parentId`: Self-referencing foreign key (nullable) for 2-level hierarchy

**Role**

- `id`: UUID primary key
- `name`: 'Owner', 'Admin', or 'Viewer'
- `permissions`: Many-to-many relationship with Permission

**Permission**

- `id`: UUID primary key
- `resource`: Resource type (e.g., 'task', 'audit')
- `action`: Action type ('create', 'read', 'update', 'delete')
- `name`: Unique identifier (e.g., 'task:create')

**Task**

- `id`: UUID primary key
- `title`: Task title
- `description`: Optional description
- `status`: 'todo', 'in_progress', 'done'
- `category`: 'work', 'personal', 'shopping', 'other'
- `priority`: 'low', 'medium', 'high'
- `order`: Integer for drag-and-drop ordering
- `userId`: Foreign key to User (task owner)
- `organizationId`: Foreign key to Organization
- `createdAt`, `updatedAt`: Timestamps

**AuditLog**

- `id`: UUID primary key
- `userId`: Foreign key to User
- `action`: Action performed ('create', 'update', 'delete')
- `resource`: Resource type ('task', 'user')
- `resourceId`: ID of the affected resource
- `metadata`: JSON object with additional context
- `timestamp`: When the action occurred

## 🔐 Access Control Implementation

### Role Hierarchy

1. **Owner** - Full access to organization and child organizations
   - Can view/create/update/delete all tasks in their org hierarchy
   - Can view audit logs
   - Has all permissions

2. **Admin** - Full access within their organization
   - Can view/create/update/delete tasks in their organization
   - Can view audit logs
   - Cannot access parent or sibling organizations

3. **Viewer** - Read-only access to own tasks
   - Can view and create their own tasks
   - Can update their own tasks
   - Cannot delete tasks
   - Cannot view audit logs

### Dashboard Features

- **Task Management**:
  - Create, view, update (status, details), and delete tasks.
  - Drag-and-drop interface for status changes.
  - Filtering by category and sorting by date, title, or priority.
  - **Task Progress Visualization**: Visual bar chart showing completion percentage.
  - **Dark Mode**: Toggle between light and dark themes (persisted in local storage).
  - **Keyboard Shortcuts**:
    - `Shift + N`: Focus "Create New Task" title input.
    - `Shift + T`: Toggle Dark/Light mode.
    - `Esc`: Cancel task editing.
- **Audit Logging**:
  - View detailed logs of user actions.
  - Accessible only to Owners and Admins via the header link.

### Organization Hierarchy

The system supports a 2-level organization hierarchy:

- **Parent Organization** (e.g., "Acme Corp")
- **Child Organizations** (e.g., "Acme Engineering", "Acme Sales")

**Access Rules:**

- Owners can access tasks in their organization AND all child organizations
- Admins can only access tasks in their specific organization
- Viewers can only access their own tasks

### JWT Authentication Flow

1. User submits email/password to `POST /api/auth/login`
2. Backend validates credentials and generates JWT token
3. JWT token contains user ID and email
4. Frontend stores token in localStorage
5. All subsequent requests include token in `Authorization: Bearer <token>` header
6. Backend validates token and loads user with role/organization
7. RBAC guards check user permissions before allowing access

### Permission Checking

The system uses a combination of decorators and guards:

```typescript
@Controller("tasks")
@UseGuards(AuthGuard("jwt"), RolesGuard)
export class TasksController {
  @Post()
  @Roles("Owner", "Admin", "Viewer")
  create(@Body() dto: CreateTaskDto, @Request() req) {
    // Only authenticated users with specified roles can access
    // Additional business logic checks in service layer
  }
}
```

### Audit Logging

All security-sensitive operations are logged:

- Task creation, updates, deletions
- User authentication
- Permission changes

Audit logs include:

- Who performed the action (userId)
- What action was performed (create/update/delete)
- Which resource was affected (task ID)
- When it occurred (timestamp)
- Additional metadata (changes made)

## 📡 API Documentation

### Authentication Endpoints

#### POST /api/auth/register

Register a new user account.

**Request:**

```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "organizationId": "uuid-of-organization",
  "roleId": "uuid-of-role"
}
```

**Response:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "role": "Viewer",
    "organizationId": "org-uuid"
  }
}
```

#### POST /api/auth/login

Authenticate and receive JWT token.

**Request:**

```json
{
  "email": "owner@acme.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-uuid",
    "email": "owner@acme.com",
    "role": "Owner",
    "organizationId": "org-uuid"
  }
}
```

### Task Endpoints

All task endpoints require `Authorization: Bearer <token>` header.

#### POST /api/tasks

Create a new task.

**Permissions:** Owner, Admin, Viewer

**Request:**

```json
{
  "title": "Complete project documentation",
  "description": "Write comprehensive README",
  "status": "todo",
  "category": "work",
  "priority": "high"
}
```

**Response:**

```json
{
  "id": "task-uuid",
  "title": "Complete project documentation",
  "description": "Write comprehensive README",
  "status": "todo",
  "category": "work",
  "priority": "high",
  "userId": "user-uuid",
  "organizationId": "org-uuid",
  "order": 0,
  "createdAt": "2026-02-16T00:00:00.000Z",
  "updatedAt": "2026-02-16T00:00:00.000Z"
}
```

#### GET /api/tasks

List all accessible tasks (scoped by role and organization).

**Permissions:** Owner, Admin, Viewer

**Response:**

```json
[
  {
    "id": "task-uuid",
    "title": "Complete project documentation",
    "status": "todo",
    "category": "work",
    "priority": "high",
    "userId": "user-uuid",
    "organizationId": "org-uuid",
    "order": 0,
    "createdAt": "2026-02-16T00:00:00.000Z",
    "updatedAt": "2026-02-16T00:00:00.000Z"
  }
]
```

#### GET /api/tasks/:id

Get a single task by ID.

**Permissions:** Owner, Admin, Viewer (with access check)

#### PATCH /api/tasks/:id

Update a task.

**Permissions:** Owner, Admin, Viewer (own tasks only)

**Request:**

```json
{
  "status": "in_progress",
  "priority": "medium"
}
```

#### DELETE /api/tasks/:id

Delete a task.

**Permissions:** Owner, Admin only

### Audit Endpoints

#### GET /api/audit-log

View audit logs.

**Permissions:** Owner, Admin only

Access via the "Audit Logs" link in the dashboard header (visible only to authorized users).

**Response:**

```json
[
  {
    "id": "log-uuid",
    "userId": "user-uuid",
    "action": "create",
    "resource": "task",
    "resourceId": "task-uuid",
    "metadata": {
      "title": "Complete project documentation"
    },
    "timestamp": "2026-02-16T00:00:00.000Z",
    "user": {
      "email": "owner@acme.com"
    }
  }
]
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov
```

### Test Coverage

The project includes:

- Unit tests for authentication service
- Unit tests for RBAC guards
- Integration tests for task endpoints
- Integration tests for access control logic

## 🚀 Future Considerations

### Advanced Features

- **Role Delegation**: Allow Admins to temporarily delegate specific permissions
- **Task Templates**: Reusable task templates for common workflows
- **Task Dependencies**: Define relationships between tasks
- **Real-time Notifications**: WebSocket-based notifications for task updates
- **File Attachments**: Secure file upload and storage for tasks
- **Task Comments**: Collaborative commenting on tasks
- **Activity Feed**: Real-time activity stream for organization

### Production-Ready Security

- **JWT Refresh Tokens**: Implement token rotation for enhanced security
- **CSRF Protection**: Add CSRF tokens for state-changing operations
- **RBAC Caching**: Cache permission checks to reduce database queries for efficient scaling.
- **Efficient Scaling of Permission Checks**: Consider implementing a dedicated policy engine (e.g., OPA) for complex, high-scale authorization needs.
- **Audit Log Retention**: Implement log rotation and archival
- **Password Policies**: Enforce strong password requirements
- **2FA**: Two-factor authentication for sensitive accounts
- **API Rate Limiting**: Throttle API requests per user/IP
- **Input Sanitization**: Enhanced XSS protection
- **SQL Injection Prevention**: Parameterized queries (already implemented via TypeORM)

### Performance Optimization

- **Database Indexing**: Add indexes on frequently queried fields
- **Query Optimization**: Use eager/lazy loading strategically
- **Pagination**: Implement cursor-based pagination for large datasets
- **Caching**: Redis cache for frequently accessed data
- **CDN**: Serve static assets via CDN
- **Database Connection Pooling**: Optimize connection management
- **Query Result Caching**: Cache expensive query results

### Scalability

- **Microservices**: Split into separate services (auth, tasks, audit)
- **Message Queue**: Use RabbitMQ/Kafka for async operations
- **Database Sharding**: Shard by organization for horizontal scaling
- **Load Balancing**: Multiple API instances behind load balancer
- **Container Orchestration**: Kubernetes for deployment
- **Monitoring**: Prometheus + Grafana for metrics
- **Logging**: Centralized logging with ELK stack

## 📝 Development Notes

### Tradeoffs and Decisions

1. **Synchronize vs Migrations**: Currently using `synchronize: true` for rapid development. In production, this should be disabled and proper migrations should be used.

2. **Organization Hierarchy**: Implemented 2-level hierarchy as specified. For deeper hierarchies, recursive queries would be needed.

3. **Permission Granularity**: Using resource:action pattern for permissions. Could be extended to include field-level permissions.

4. **Audit Logging**: Currently logs to database. For high-traffic systems, consider async logging to message queue.

5. **Frontend State Management**: Planned to use NgRx Signals for lightweight, reactive state management.

## 📄 License

This project is created as a coding challenge assessment.

## 👤 Author

[Your Name] - Coding Challenge Submission
