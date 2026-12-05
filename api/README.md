# EcommerceArmas API (`api/`)

Quarkus 3.40 REST API (`Java 17`, Hibernate ORM Panache, Flyway `V1`–`V4`, PostgreSQL 16, SmallRye JWT RSA PKCS#8, PBKDF2-SHA256 600k iterations, Stripe SDK).

## Development Setup

1. Copy `src/main/resources/application.properties.example` to `src/main/resources/application.properties` (gitignored) and point `quarkus.datasource.*` to a local PostgreSQL 16 instance.
2. Start Quarkus dev mode:
   ```bash
   ./mvnw quarkus:dev
   ```
   Swagger UI / OpenAPI is served at `http://localhost:8080/q/swagger-ui` and `http://localhost:8080/q/openapi`.

## Testing & Release Packaging

```bash
./mvnw -B -Prelease test
./mvnw -B -Prelease clean package -DskipTests
```

See [root instructions](../AGENTS.md), [business rules](../docs/BUSINESS_RULES.md), and [VPS deployment](../docs/DEPLOY_VPS_LOCAL.md).
