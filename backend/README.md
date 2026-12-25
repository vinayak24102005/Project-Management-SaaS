# Backend

This directory contains the REST API for the Project Management SaaS application. It is built with Node.js, Express, and MongoDB/Mongoose.

## Technology stack

- Node.js
- Express 5
- MongoDB with Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- bcrypt password hashing
- CORS
- dotenv

## Architecture

The API follows a route -> middleware -> controller -> model flow:

```text
HTTP request
  -> Express route
  -> authentication/authorization middleware
  -> controller
  -> Mongoose model
  -> MongoDB
```

| Directory | Responsibility |
| --- | --- |
| `config/` | MongoDB connection setup |
| `controllers/` | Request validation, business logic, and response creation |
| `middleware/` | Authentication, workspace/project/task access, and errors |
| `models/` | Mongoose schemas and database relationships |
| `routes/` | API endpoint definitions |
| `server.js` | Express configuration and application startup |

## Prerequisites

- Node.js 18 or newer
- npm
- A running MongoDB instance or MongoDB Atlas connection

## Setup

From this directory:

```bash
npm install
cp .env.example .env
```

Set the values in `.env`, then start the API:

```bash
npm run dev
```

The development command uses nodemon. For a normal process:

```bash
npm start
```

The default server URL is `http://localhost:5000`.

## Environment variables

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | HTTP server port | `5000` |
| `NODE_ENV` | Runtime environment | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/project-management` |
| `JWT_SECRET` | Secret used to sign and verify JWTs | A long random string |
| `JWT_EXPIRES_IN` | JWT lifetime | `1d`, `7d`, or `30d` |
| `CLIENT_URL` | Allowed frontend origin(s), separated by commas | `http://localhost:5173` |

Create a local `.env` file based on `.env.example`. Never commit real credentials or secrets.

## Authentication

Register and login responses include a JWT:

```json
{
  "token": "<jwt>"
}
```

Send this token in subsequent requests:

```http
Authorization: Bearer <jwt>
```

The login and registration controllers also set an HTTP-only `token` cookie. The authentication middleware can read a token from either the bearer header or `req.cookies.token`; bearer authorization is the simplest integration unless cookie parsing and CORS cookie settings are configured on the client.

User passwords are hashed with bcrypt before saving. Password changes and email changes require the current password in the `confirm` field.

## API endpoints

All endpoints are prefixed with `/api` unless noted otherwise.

### Health

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Confirm the server is running |

### Authentication

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a user |
| `POST` | `/api/auth/login` | Public | Login and receive a JWT |
| `POST` | `/api/auth/logout` | Public | Clear the authentication cookie |
| `GET` | `/api/auth/me` | Authenticated | Get the current user |
| `PUT` | `/api/auth/updateme` | Authenticated | Update name, email, or password |

### Workspaces

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/workspace/createworkspace` | Authenticated | Create a workspace |
| `GET` | `/api/workspace/listworkspace` | Authenticated | List accessible workspaces |
| `GET` | `/api/workspace/getworkspace/:workspaceId` | Workspace member | Get workspace details |
| `PUT` | `/api/workspace/updateworkspace/:workspaceId` | Owner/admin | Update a workspace |
| `DELETE` | `/api/workspace/deleteworkspace/:workspaceId` | Owner | Delete a workspace |
| `GET` | `/api/workspace/listmembers/:workspaceId` | Workspace member | List members |
| `POST` | `/api/workspace/addmember/:workspaceId` | Owner/admin | Add a member |
| `PUT` | `/api/workspace/changememberrole/:workspaceId/:membershipId` | Owner/admin | Change a member role |
| `DELETE` | `/api/workspace/removemember/:workspaceId/:membershipId` | Owner/admin | Remove a member |

### Projects

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/project/createProject/:workspaceId` | Workspace owner/admin | Create a project |
| `GET` | `/api/project/listProjects/:workspaceId` | Workspace member | List projects |
| `GET` | `/api/project/getProject/:workspaceId/:projectId` | Workspace member | Get project details |
| `PUT` | `/api/project/updateProject/:workspaceId/:projectId` | Workspace owner/admin | Update a project |
| `PUT` | `/api/project/updateProjectStatus/:workspaceId/:projectId` | Workspace owner/admin | Change project status |
| `PUT` | `/api/project/archiveProject/:workspaceId/:projectId` | Workspace owner/admin | Archive a project |

### Tasks

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/task/:projectId/create` | Workspace member | Create a task |
| `GET` | `/api/task/:projectId/list` | Workspace member | List tasks |
| `GET` | `/api/task/:projectId/:taskId` | Workspace member | Get task details |
| `PATCH` | `/api/task/:projectId/:taskId` | Workspace member | Update a task |
| `DELETE` | `/api/task/:projectId/:taskId` | Workspace member | Archive/delete a task |
| `PATCH` | `/api/task/:projectId/:taskId/status` | Workspace member | Change task status |
| `PATCH` | `/api/task/:projectId/:taskId/assignee` | Workspace member | Change task assignee |

Task list endpoints support pagination and filtering; for example, `page`, `limit`, `status`, `priority`, `assignee`, `dueBefore`, `dueAfter`, `sortBy`, and `order` may be accepted by the task controller.

### Collaboration and dashboard

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/collaboration/tasks/:taskId/comments` | Workspace member | Add a comment |
| `GET` | `/api/collaboration/tasks/:taskId/comments` | Workspace member | List task comments |
| `PUT` | `/api/collaboration/comments/:commentId` | Workspace member | Edit a comment |
| `DELETE` | `/api/collaboration/comments/:commentId` | Workspace member | Delete a comment |
| `GET` | `/api/collaboration/activities/:workspaceId` | Workspace member | Read workspace activity |
| `GET` | `/api/collaboration/notifications` | Authenticated | List notifications |
| `PUT` | `/api/collaboration/notifications/read-all` | Authenticated | Mark all notifications read |
| `PUT` | `/api/collaboration/notifications/:notificationId/read` | Authenticated | Mark one notification read |
| `GET` | `/api/workspace/:workspaceId/dashboard` | Workspace member | Get workspace dashboard metrics |

## Data model

- **User**: account identity and password; one email per account.
- **Workspace**: shared organization/container owned by a user.
- **Membership**: links a user to a workspace with `owner`, `admin`, or `member` role and active/inactive status.
- **Project**: belongs to one workspace and is created by a user.
- **Task**: belongs to a project and workspace, with status, priority, assignee, and due date.
- **Comment**: belongs to a task and is authored by a user.
- **Activity**: workspace event/audit record.
- **Notification**: user-targeted event with read state.

Unique membership and indexes prevent duplicate workspace membership and improve lookups for projects and tasks.

## Authorization model

Authentication verifies the JWT and loads the user.

Workspace routes use `AuthWorkspace` to verify that the current user has an active membership and that the workspace exists and is not archived. `protectWorkspace(...)` then checks allowed workspace roles.

Project and task routes verify that the resource belongs to the caller's workspace and that the caller is an active member. Invalid or inaccessible IDs may return `404` to reduce resource discovery.

## Error responses

Errors use the centralized `errorMiddleware`. JSON responses normally have this shape:

```json
{
  "message": "A human-readable error message"
}
```

The middleware maps Mongoose validation and cast errors, duplicate keys, and JWT failures to appropriate `400`, `409`, or `401` responses. Stack traces are included outside production.

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the API with Node.js |
| `npm run dev` | Start with nodemon for local development |
| `npm test` | No test suite is currently configured |
