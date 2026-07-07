FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /workspace/backend

COPY backend/pom.xml .
RUN mvn -q -DskipTests dependency:go-offline

COPY backend/src ./src
RUN mvn -q -DskipTests package

FROM eclipse-temurin:17-jre

WORKDIR /app

RUN useradd -r -u 1001 appuser

COPY --from=build /workspace/backend/target/trade-backend-0.1.0.jar /app/app.jar

ENV JAVA_OPTS="-Xms128m -Xmx512m"

EXPOSE 8080

USER appuser

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
