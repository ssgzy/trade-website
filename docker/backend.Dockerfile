FROM eclipse-temurin:17-jre

WORKDIR /app

RUN useradd -r -u 1001 appuser

COPY docker-recovery/backend-app.jar /app/app.jar

ENV JAVA_OPTS="-Xms128m -Xmx512m"

EXPOSE 8080

USER appuser

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]

