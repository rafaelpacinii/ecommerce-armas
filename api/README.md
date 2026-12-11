# EcommerceArmas API (`api/`)

Quarkus 3.40 REST API (Java 17, Hibernate ORM with Panache, Flyway, PostgreSQL 16, Keycloak OIDC and the Stripe SDK). The local payment integration runs in test mode. See the [current system state](../docs/SYSTEM_STATE.md#catalog-orders-and-test-payments).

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
