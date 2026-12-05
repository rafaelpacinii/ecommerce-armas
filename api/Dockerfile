# Stage 1: Build Quarkus application using Maven + JDK 17
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /project

COPY pom.xml ./
RUN --mount=type=cache,target=/root/.m2 mvn -B -Prelease dependency:go-offline

COPY src src
RUN --mount=type=cache,target=/root/.m2 mvn -B -Prelease clean package -DskipTests

# Stage 2: Slim non-root UBI9 OpenJDK 17 runtime
FROM registry.access.redhat.com/ubi9/openjdk-17-runtime:1.24
ENV LANGUAGE='en_US:en'

USER root
RUN mkdir -p /var/lib/ecommerce-armas/uploads && chown -R 185:0 /var/lib/ecommerce-armas && chmod -R 0775 /var/lib/ecommerce-armas

COPY --chown=185:0 --from=build /project/target/quarkus-app/lib/ /deployments/lib/
COPY --chown=185:0 --from=build /project/target/quarkus-app/*.jar /deployments/
COPY --chown=185:0 --from=build /project/target/quarkus-app/app/ /deployments/app/
COPY --chown=185:0 --from=build /project/target/quarkus-app/quarkus/ /deployments/quarkus/

EXPOSE 8080
USER 185
ENV JAVA_OPTS_APPEND="-Dquarkus.http.host=0.0.0.0 -Djava.util.logging.manager=org.jboss.logmanager.LogManager"
ENV JAVA_APP_JAR="/deployments/quarkus-run.jar"

HEALTHCHECK --interval=10s --timeout=5s --start-period=25s --retries=12 \
  CMD bash -c 'exec 3<>/dev/tcp/127.0.0.1/8080 && printf "GET /q/health/ready HTTP/1.0\r\nHost: localhost\r\n\r\n" >&3 && grep -Eq "\"status\":[[:space:]]*\"UP\"" <&3'

ENTRYPOINT [ "/opt/jboss/container/java/run/run-java.sh" ]
