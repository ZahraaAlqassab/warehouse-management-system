
# Warehouse Management System

A full-stack warehouse management application designed to manage products, monitor inventory levels, track stock movements, and identify products that require replenishment.

The application combines a Java Spring Boot REST API with a responsive React frontend and a PostgreSQL database.

## Project Overview

The purpose of this project is to demonstrate practical full-stack software development skills, with a particular focus on backend development, REST API design, database management, business logic, and automated testing.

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

- Identify products below or at their low stock threshold.
- Identify out-of-stock products.
- Calculate minimum replenishment quantities.
- Search products requiring replenishment.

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

### Testing

- JUnit 5
- Mockito
- Spring Boot Test
- ESLint
- Manual integration testing

### Development Tools

- Visual Studio Code
- Git
- GitHub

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
│   ├── package.json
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

Base URL:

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

### Create a Product

```bash
curl -X POST http://localhost:8080/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Wireless Keyboard",
    "sku": "KEY-001",
    "description": "Bluetooth wireless keyboard",
    "price": 499.00,
    "lowStockThreshold": 10
  }'
```

### Add Stock

Replace the product ID with an existing product ID.

```bash
curl -X POST \
  "http://localhost:8080/api/inventory/1/add?quantity=30"
```

### Remove Stock

```bash
curl -X POST \
  "http://localhost:8080/api/inventory/1/remove?quantity=5"
```

### Retrieve Dashboard Statistics

```bash
curl http://localhost:8080/api/dashboard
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

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- Java JDK 21 or compatible newer version
- PostgreSQL
- Node.js compatible with the project's Vite version
- npm
- Git

The project includes the Maven Wrapper, so a separate Maven installation is not required.

### 1. Clone the Repository

```bash
git clone https://github.com/ZahraaAlqassab/warehouse-management-system.git
```

```bash
cd warehouse-management-system
```

### 2. Configure PostgreSQL

Create a PostgreSQL database named:

```sql
CREATE DATABASE warehouse_db;
```

Configure the database connection in the Spring Boot application configuration.

Example configuration:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/warehouse_db
spring.datasource.username=YOUR_DATABASE_USERNAME
spring.datasource.password=YOUR_DATABASE_PASSWORD
```

Replace the placeholder values with your local PostgreSQL credentials.

Do not commit real database passwords to version control.

Flyway applies the database migrations when the backend starts.

### 3. Start the Backend

From the project root:

```bash
./mvnw spring-boot:run
```

On Windows:

```bash
mvnw.cmd spring-boot:run
```

The backend is available at:

```text
http://localhost:8080
```

### 4. Start the Frontend

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

The Vite development proxy forwards API requests to the Spring Boot backend.

Both the backend and frontend must be running during local development.

## Testing

### Backend Tests

Run the automated backend tests from the project root:

```bash
./mvnw test
```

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

## Application Screenshots

Screenshots of the following application pages will be added:

- Dashboard
- Product Management
- Inventory Management
- Stock Movement History
- Low Stock Alerts

## Development Workflow

The project was developed incrementally using Git feature branches and GitHub pull requests.

Main feature branches:

- feature/products
- feature/inventory
- feature/stock-movement
- feature/low-stock-alert
- feature/inventory-dashboard
- feature/react-frontend

Each major feature was developed, tested, and merged into the main branch.

## Known Limitations

- Authentication and role-based authorization are not implemented.
- Inventory retrieval currently requires individual requests for products.
- The frontend production build reports a JavaScript bundle size warning.
- Production deployment and hosting are not configured.

## Future Improvements

- Implement Spring Security and JWT authentication.
- Introduce role-based access control.
- Add pagination and server-side filtering.
- Optimize inventory retrieval through a consolidated API endpoint.
- Implement frontend automated tests.
- Add Swagger and OpenAPI documentation.
- Introduce lazy loading and code splitting.
- Containerize the application using Docker.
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
- Git version control and pull request workflows.

## Author

**Zahraa Alqassab**

Software Developer | Backend & Full-Stack Development

Bachelor's degree in Computer Systems Development, Malmö University.

GitHub: [ZahraaAlqassab](https://github.com/ZahraaAlqassab)

---

Developed as a personal portfolio project to demonstrate practical software engineering and full-stack development skills.