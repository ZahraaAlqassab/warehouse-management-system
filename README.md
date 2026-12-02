# Warehouse Management System

A full-stack warehouse management application designed to manage products, monitor inventory levels, track stock movements, and identify products that require replenishment.

The application combines a Java Spring Boot REST API with a responsive React frontend and a PostgreSQL database.

The entire application is containerized using Docker and Docker Compose, allowing users to run the system without manually installing Java, Maven, Node.js, or PostgreSQL.

## Docker Quick Start

The easiest and recommended way to run the application is with Docker.

### Prerequisites

- Git
- Docker Desktop
- Docker Compose

Make sure Docker Desktop is running before starting the application.

### 1. Clone the Repository

```bash
git clone https://github.com/ZahraaAlqassab/warehouse-management-system.git
cd warehouse-management-system
```

### 2. Build and Start the Application

```bash
docker compose up --build -d
```

Docker Compose automatically:

- Downloads the required Docker images.
- Creates the PostgreSQL database container.
- Builds the Spring Boot backend.
- Applies database migrations using Flyway.
- Builds the React frontend.
- Configures Nginx as a reverse proxy.
- Creates an internal Docker network.
- Creates a persistent database volume.

The first build may take a few minutes.

### 3. Open the Application

Once the containers have started, open:

http://localhost:3000

No additional configuration is required for the local Docker environment.

### 4. Check Container Status

```bash
docker compose ps
```

The following services should be running:

| Service | Technology | Port |
|---|---|---|
| frontend | React and Nginx | 3000 (host), 80 (container) |
| backend | Spring Boot | 8080 (internal) |
| database | PostgreSQL 18 | 5432 (internal) |

The backend and database communicate through the internal Docker network and are not directly exposed to the host machine.

### 5. Stop the Application

```bash
docker compose down
```

### 6. Restart the Application

```bash
docker compose up -d
```

## Project Overview

The purpose of this project is to demonstrate practical full-stack software development skills, with a particular focus on backend development, REST API design, database management, business logic, automated testing, and application containerization.

The system provides a centralized interface for managing warehouse operations and monitoring inventory availability.

## Features

### Inventory Dashboard

- Total number of products.
- Total stock quantity.
- Low stock product statistics.
- Out-of-stock product statistics.
- Interactive inventory distribution chart.

### Product Management

- Create new products.
- View existing products.
- Update product information.
- Delete products without stock or movement history.
- Search products by name, SKU, or description.
- Prevent duplicate SKUs.
- Configure individual low stock thresholds.
- Automatically create inventory records for new products.

### Inventory Management

- View current stock quantities.
- Add stock to products.
- Remove stock from products.
- Prevent negative stock quantities.
- Validate stock operations.
- Search products and filter by stock status.

### Stock Movement History

- Automatically record incoming and outgoing stock.
- Track movement quantities and timestamps.
- View transaction history for individual products.
- Filter movements by IN and OUT.
- Display stock movement summaries.

### Low Stock Alerts

- Identify products at or below their low stock threshold.
- Identify out-of-stock products.
- Calculate minimum replenishment quantities.
- Search products requiring replenishment.

### Docker Containerization

- Multi-stage Docker builds.
- Independent frontend, backend, and database containers.
- Docker Compose orchestration.
- PostgreSQL database health checks.
- Automatic database migrations.
- Persistent database storage.
- Internal container networking.
- Environment-based database configuration.
- Nginx reverse proxy.
- React Router support through Nginx.
- Non-root backend container user.
- Single-command application startup.

## Technology Stack

### Backend

- Java 21+
- Spring Boot
- Spring Web
- Spring Data JPA
- Hibernate
- Maven
- Flyway
- PostgreSQL

### Frontend

- React
- JavaScript
- Vite
- Bootstrap
- Axios
- React Router
- Recharts
- HTML5
- CSS3

### Containerization and Infrastructure

- Docker
- Docker Compose
- Nginx
- Eclipse Temurin JDK 21
- Eclipse Temurin JRE 21
- Node.js 22
- PostgreSQL 18
- Docker Volumes
- Docker Networks

### Testing

- JUnit 5
- Mockito
- Spring Boot Test
- ESLint
- Manual integration testing
- Docker integration testing
- Data persistence testing

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Docker Desktop

## System Architecture

The application follows a layered architecture that separates presentation, business logic, and data access responsibilities.

```mermaid
flowchart TD
    A[React Frontend] -->|HTTP REST API| B[Spring Boot Controllers]
    B --> C[Service Layer]
    C --> D[Repository Layer]
    D -->|JPA and Hibernate| E[(PostgreSQL Database)]
    F[Flyway] -->|Database Migrations| E
```

### Presentation Layer

The React frontend provides the user interface and communicates with the backend through REST API requests using Axios.

### Controller Layer

Spring Boot REST controllers expose endpoints for products, inventory, stock movements, and dashboard statistics.

### Service Layer

The service layer contains business logic, validation, transaction management, and inventory operations.

### Repository Layer

Spring Data JPA repositories provide database access and persistence operations.

### Database Layer

PostgreSQL stores application data, while Flyway manages database schema migrations.

## Docker Architecture

The Docker environment consists of three independent services connected through an internal Docker network.

```mermaid
flowchart TD
    U[User Browser] -->|localhost:3000| F

    subgraph Docker Network
        F[React and Nginx Container]
        B[Spring Boot Container]
        D[(PostgreSQL Container)]
        V[(Persistent Docker Volume)]

        F -->|REST API - Port 8080| B
        B -->|JDBC - Port 5432| D
        D --> V
    end
```

### Frontend Container

The frontend uses a multi-stage Docker build.

The first stage:

- Uses Node.js 22.
- Installs dependencies using npm ci.
- Builds the React application using Vite.

The second stage:

- Uses Nginx.
- Serves the compiled React application.
- Supports client-side routing.
- Forwards API requests to the backend.

The frontend is accessible at:

http://localhost:3000

### Backend Container

The backend uses a multi-stage Docker build.

The first stage:

- Uses Eclipse Temurin JDK 21.
- Downloads Maven dependencies.
- Compiles and packages the Spring Boot application.

The second stage:

- Uses Eclipse Temurin JRE 21.
- Copies the generated executable JAR file.
- Runs the application as a non-root user.
- Exposes port 8080 within the Docker network.

The backend connects to PostgreSQL using environment variables provided by Docker Compose.

### Database Container

The database container uses the official PostgreSQL 18 image.

Responsibilities include:

- Storing product information.
- Storing inventory quantities.
- Storing stock movement history.
- Providing persistent database storage.
- Reporting database readiness through a health check.

The backend starts after the database passes its health check.

Flyway automatically applies database migrations when the backend starts.

### Docker Networking

Docker Compose creates an internal network that allows services to communicate using their service names.

The frontend communicates with the backend using:

```text
http://backend:8080
```

The backend communicates with PostgreSQL using:

```text
jdbc:postgresql://database:5432/warehouse_db
```

Only the frontend port is published to the host machine.

### Nginx Reverse Proxy

Nginx serves the React production build and forwards requests beginning with `/api/` to the Spring Boot backend.

This allows the frontend and backend API to be accessed through the same origin.

Example:

```text
http://localhost:3000/api/products
```

Nginx also supports React Router navigation by returning the application's index.html file for client-side routes.

## Data Persistence

PostgreSQL uses a named Docker volume:

```text
postgres_data
```

The volume preserves database information independently of the database container.

The following information remains available after stopping and restarting the application:

- Products.
- Inventory quantities.
- Stock movement history.
- Low stock thresholds.
- Database schema and migration history.

The Docker database is separate from any PostgreSQL database installed locally on the host machine.

### Stop Without Removing Data

```bash
docker compose down
```

### Restart With Existing Data

```bash
docker compose up -d
```

### Remove All Docker Database Data

```bash
docker compose down -v
```

**Warning:** This command permanently removes the Docker database volume and all application data stored in it.

Only use this command when a completely fresh database is required.

## Useful Docker Commands

| Command | Description |
|---|---|
| `docker compose up --build -d` | Build and start all services |
| `docker compose up -d` | Start services using existing images |
| `docker compose down` | Stop and remove containers while preserving data |
| `docker compose ps` | Display container status |
| `docker compose logs` | Display logs from all services |
| `docker compose logs -f backend` | Follow backend logs |
| `docker compose logs -f frontend` | Follow frontend logs |
| `docker compose logs -f database` | Follow database logs |
| `docker compose restart` | Restart all services |
| `docker compose config --quiet` | Validate the Compose configuration |
| `docker compose down -v` | Remove containers and database volume |

## Project Structure

```text
warehouse-management-system/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/warehouse/
│   │   │       └── warehouse_management_system/
│   │   │           ├── controller/
│   │   │           ├── service/
│   │   │           ├── repository/
│   │   │           ├── model/
│   │   │           └── dto/
│   │   └── resources/
│   │       ├── db/migration/
│   │       └── application.properties
│   └── test/
│
├── .mvn/
├── Dockerfile
├── .dockerignore
├── compose.yaml
├── pom.xml
├── mvnw
├── mvnw.cmd
├── .gitignore
└── README.md
```

## Database Design

The database consists of three primary entities.

```mermaid
erDiagram
    PRODUCT ||--|| INVENTORY : has
    PRODUCT ||--o{ STOCK_MOVEMENT : records

    PRODUCT {
        bigint id PK
        string name
        string sku UK
        string description
        decimal price
        int low_stock_threshold
    }

    INVENTORY {
        bigint id PK
        bigint product_id FK
        int quantity
    }

    STOCK_MOVEMENT {
        bigint id PK
        bigint product_id FK
        string movement_type
        int quantity
        timestamp created_at
    }
```

### Product

Stores product information, including its unique SKU, price, description, and low stock threshold.

### Inventory

Stores the current stock quantity associated with a product.

### Stock Movement

Stores incoming and outgoing inventory transactions, including quantities and timestamps.

## Business Rules

- Every newly created product receives an inventory record.
- Each product must have a unique SKU.
- Stock quantities cannot become negative.
- Stock operations require positive quantities.
- Products with existing stock cannot be deleted.
- Products with stock movement history cannot be deleted.
- Low stock thresholds cannot be negative.
- Stock movements are recorded automatically.
- Inventory updates and stock movement creation are managed transactionally.

### Stock Status

| Status | Condition |
|---|---|
| In Stock | Quantity is above the low stock threshold |
| Low Stock | Quantity is greater than zero and at or below the threshold |
| Out of Stock | Quantity is zero |

## REST API Documentation

### Base URLs

When running with Docker:

```text
http://localhost:3000/api
```

When running locally without Docker:

```text
http://localhost:8080/api
```

### Product Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /products | Retrieve all products |
| GET | /products/{id} | Retrieve a product by ID |
| POST | /products | Create a product |
| PUT | /products/{id} | Update a product |
| DELETE | /products/{id} | Delete a product |

### Inventory Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /inventory/{productId} | Retrieve product inventory |
| POST | /inventory/{productId}/add?quantity=10 | Add stock |
| POST | /inventory/{productId}/remove?quantity=5 | Remove stock |
| GET | /inventory/low-stock | Retrieve low stock inventory |
| GET | /inventory/out-of-stock | Retrieve out-of-stock inventory |

### Stock Movement Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /stock-movements/{productId} | Retrieve stock movement history |

### Dashboard Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /dashboard | Retrieve inventory statistics |

## Example API Requests

The following examples use the Docker environment.

For local development without Docker, replace port 3000 with port 8080.

### Create a Product

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Wireless Keyboard",
    "sku": "KEY-001",
    "description": "Bluetooth wireless keyboard",
    "price": 499.00,
    "lowStockThreshold": 10
  }'
```

### Retrieve All Products

```bash
curl http://localhost:3000/api/products
```

### Add Stock

Replace the product ID with an existing product ID.

```bash
curl -X POST \
  "http://localhost:3000/api/inventory/1/add?quantity=30"
```

### Remove Stock

```bash
curl -X POST \
  "http://localhost:3000/api/inventory/1/remove?quantity=5"
```

### Retrieve Stock Movement History

```bash
curl http://localhost:3000/api/stock-movements/1
```

### Retrieve Low Stock Products

```bash
curl http://localhost:3000/api/inventory/low-stock
```

### Retrieve Out-of-Stock Products

```bash
curl http://localhost:3000/api/inventory/out-of-stock
```

### Retrieve Dashboard Statistics

```bash
curl http://localhost:3000/api/dashboard
```

Example response:

```json
{
  "totalProducts": 10,
  "lowStockProducts": 2,
  "outOfStockProducts": 1,
  "totalStockQuantity": 150
}
```

## Local Development Without Docker

Docker is the recommended way to run the application. However, the frontend and backend can also be started independently for local development.

### Prerequisites

- Java JDK 21 or compatible newer version.
- PostgreSQL.
- Node.js compatible with the project's Vite version.
- npm.
- Git.

The project includes the Maven Wrapper, so a separate Maven installation is not required.

### 1. Clone the Repository

```bash
git clone https://github.com/ZahraaAlqassab/warehouse-management-system.git
cd warehouse-management-system
```

### 2. Configure PostgreSQL

Create a PostgreSQL database named:

```sql
CREATE DATABASE warehouse_db;
```

Create a PostgreSQL user named `warehouse_app` with the required permissions to access the database and manage its schema.

The default local application configuration is:

```properties
spring.application.name=warehouse-management-system

spring.datasource.url=jdbc:postgresql://localhost:5432/warehouse_db
spring.datasource.username=warehouse_app
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=true

spring.flyway.enabled=true

server.port=8080
```

Set the database password as an environment variable.

On macOS and Linux:

```bash
export DB_PASSWORD="your_database_password"
```

On Windows PowerShell:

```powershell
$env:DB_PASSWORD="your_database_password"
```

Replace the example password with your actual local database password.

Do not commit real database credentials to version control.

Flyway automatically applies the database migrations when the backend starts.

### 3. Start the Backend

From the project root:

```bash
./mvnw spring-boot:run
```

On Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend is available at:

http://localhost:8080

### 4. Start the Frontend

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open the application in your browser:

http://localhost:5173

The Vite development proxy forwards API requests to the Spring Boot backend.

Both the backend and frontend must be running during local development.

## Environment Configuration

Docker Compose provides the following database configuration for the local demonstration environment.

| Variable | Value |
|---|---|
| POSTGRES_DB | warehouse_db |
| POSTGRES_USER | warehouse_user |
| POSTGRES_PASSWORD | warehouse_password |
| SPRING_DATASOURCE_URL | jdbc:postgresql://database:5432/warehouse_db |
| SPRING_DATASOURCE_USERNAME | warehouse_user |
| SPRING_DATASOURCE_PASSWORD | warehouse_password |

Spring Boot environment variables override the default local database configuration.

The included Docker credentials are intended exclusively for local development and demonstration.

Production environments must use secure credentials and appropriate secret management.

## Testing

### Backend Tests

Run the automated backend tests from the project root:

```bash
./mvnw test
```

The local PostgreSQL database and required environment variables should be configured before running tests that load the application context.

The tests cover:

- Product creation and retrieval.
- Product updates.
- Duplicate SKU validation.
- Product deletion restrictions.
- Inventory operations.
- Stock quantity validation.
- Dashboard statistics.
- Spring Boot application context.

### Frontend Code Quality

Navigate to the frontend directory:

```bash
cd frontend
```

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

The production build is generated in the `frontend/dist` directory.

### Manual Integration Testing

The following workflows have been manually tested:

- Creating and updating products.
- Deleting products without related stock movements.
- Preventing deletion of products with existing stock.
- Adding and removing inventory quantities.
- Viewing stock movement history.
- Updating dashboard statistics.
- Displaying low stock and out-of-stock alerts.
- Searching and filtering products.

### Docker Integration Testing

The Docker environment has been manually tested to verify:

- Successful backend Docker image build.
- Successful frontend Docker image build.
- PostgreSQL container initialization.
- Database health checks.
- Backend container startup.
- Frontend container startup.
- Frontend and backend communication.
- Product creation through the frontend.
- Inventory operations.
- Stock movement history.
- Dashboard statistics.
- Database persistence after container recreation.

### Data Persistence Test

The following scenario was used to verify persistent database storage:

1. Create a product.
2. Add 30 units to its inventory.
3. Remove 25 units.
4. Verify that the remaining stock quantity is 5.
5. Verify the stock movement history.
6. Stop the Docker environment.
7. Recreate and start the containers.
8. Verify that the product, inventory, and movement history remain available.

The database information was preserved successfully.

The Docker build skips automated backend tests. These tests can be executed separately using the Maven Wrapper.

## Application Screenshots

Screenshots of the following application pages will be added:

- Dashboard.
- Product Management.
- Inventory Management.
- Stock Movement History.
- Low Stock Alerts.

## Development Workflow

The project is developed incrementally using Git feature branches and GitHub pull requests.

Main feature branches:

- feature/products
- feature/inventory
- feature/stock-movement
- feature/low-stock-alert
- feature/inventory-dashboard
- feature/react-frontend
- feature/docker

Each major feature is developed and tested independently before being merged into the main branch.

The development workflow includes:

1. Creating a feature branch.
2. Implementing the feature.
3. Writing and executing tests.
4. Reviewing the implementation.
5. Committing changes.
6. Pushing the feature branch to GitHub.
7. Creating a pull request.
8. Merging the completed feature into the main branch.

## Security Considerations

The current Docker configuration is intended for local development and portfolio demonstrations.

The following measures are currently implemented:

- The frontend is exposed only through the local host interface.
- The backend and database are not directly published to the host.
- The backend runs as a non-root container user.
- Database configuration is provided through environment variables.
- Local database passwords are not stored directly in application.properties.
- Docker ignore files exclude unnecessary files and local environment files from build contexts.
- Business logic validates inventory operations.
- Database transactions protect related inventory updates.

Authentication and role-based authorization are not yet implemented.

Before deploying the application to a production environment, additional security measures are required, including authentication, authorization, HTTPS, secure secret management, and production-specific infrastructure configuration.

## Known Limitations

- Authentication and role-based authorization are not implemented.
- Inventory retrieval currently requires individual requests for products.
- The frontend production build reports a JavaScript bundle size warning.
- Automated frontend tests are not implemented.
- Docker Compose uses demonstration database credentials.
- The backend does not currently have a dedicated Docker health check.
- The frontend may temporarily receive API errors while the backend is starting.
- Production deployment and hosting are not configured.
- The Docker database initially contains no products unless data has already been created in its persistent volume.

## Future Improvements

- Implement Spring Security and JWT authentication.
- Introduce user management.
- Introduce role-based access control for administrators and employees.
- Add Swagger and OpenAPI documentation.
- Add pagination and server-side filtering.
- Optimize inventory retrieval through a consolidated API endpoint.
- Implement frontend automated tests.
- Introduce lazy loading and code splitting.
- Add backend container health checks.
- Improve production secret management.
- Configure CI/CD pipelines with GitHub Actions.
- Deploy the application to a cloud platform.
- Add inventory reports and CSV export functionality.
- Support multiple warehouse locations.

## Learning Outcomes

This project demonstrates practical experience in:

- Object-oriented programming.
- Full-stack application development.
- RESTful API design.
- Layered software architecture.
- Relational database design.
- Database migrations.
- Business logic implementation.
- Transaction management.
- Exception handling and validation.
- Unit testing and mocking.
- React component development.
- Frontend and backend integration.
- Docker containerization.
- Multi-stage Docker builds.
- Docker Compose orchestration.
- Container networking.
- Persistent database storage.
- Environment-based application configuration.
- Nginx reverse proxy configuration.
- Git version control and pull request workflows.

## Author

**Zahraa Alqassab**

Software Developer | Backend & Full-Stack Development

Bachelor's degree in Computer Systems Development, Malmö University.

GitHub: [ZahraaAlqassab](https://github.com/ZahraaAlqassab)

---

Developed as a personal portfolio project to demonstrate practical software engineering, backend development, full-stack development, and containerization skills.