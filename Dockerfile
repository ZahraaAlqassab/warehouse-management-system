# Stage 1: Build the Spring Boot application
FROM eclipse-temurin:21-jdk AS build

WORKDIR /app

# Copy Maven Wrapper and project configuration
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./

RUN chmod +x mvnw

# Download project dependencies
RUN ./mvnw dependency:go-offline -B

# Copy application source code
COPY src/ src/

# Build the application
RUN ./mvnw clean package -DskipTests -B

# Stage 2: Run the Spring Boot application
FROM eclipse-temurin:21-jre

WORKDIR /app

# Copy the generated JAR file
COPY --from=build /app/target/*.jar app.jar

# Create a non-root application user
RUN groupadd --system spring && \
    useradd --system --gid spring spring

USER spring

# Expose the backend port
EXPOSE 8080

# Start the application
ENTRYPOINT ["java", "-jar", "app.jar"]