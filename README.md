# Server Node Exercise

## Installation

### Local Development Setup

1. **Clone the repository**

```bash
git clone <repository-url>
cd server-node-exercise
```

2. **Install dependencies**

```bash
npm install
```

3. **Configure environment variables**

Copy the example environment file and update with your values:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
NODE_ENV=development
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_NAME=server_node_exercise
DB_USER=root
DB_PASSWORD=your_secure_password

LOG_LEVEL=info
CACHE_TTL_SECONDS=600
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=30
```

4. **Set up MySQL database**

Create the database:

```sql
CREATE DATABASE server_node_exercise;
```

5. **Run database migrations**

The application will automatically sync the database schema on startup in development mode.

6. **Seed the database** (optional)

```bash
npm run seed
```

This creates:

- 2 organizations
- 10 users
- 20 orders

7. **Start the development server**

```bash
npm run dev
```

The server will start at `http://localhost:3000`

## Docker Deployment

### Using Docker Compose (Recommended)

1. **Create a `.env` file** (or use defaults)

```bash
cp env.example .env
```

2. **Start all services**

```bash
docker-compose up -d
```

This will:

- Start MySQL container
- Build and start the application container
- Set up networking between containers
- Create persistent volumes for database data

3. **Check service status**

```bash
docker-compose ps
```

4. **View logs**

```bash
docker-compose logs -f app
```

5. **Seed the database** (optional)

```bash
docker-compose exec app npm run seed:prod
```

6. **Stop services**

```bash
docker-compose down
```

## Running Tests

### Run all tests

```bash
npm test
```

### Run tests with coverage

```bash
npm run test:coverage
```

## Development

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run test:coverage` - Run tests with coverage
- `npm run seed` - Seed database with sample data
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
