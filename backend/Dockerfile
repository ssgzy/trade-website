# syntax=docker/dockerfile:1
# 后端生产镜像（多阶段，目标 linux/arm64 → Pi 5）。

# ---- 构建：Maven + JDK17 打可执行 jar（.m2 用 BuildKit 缓存挂载，跨构建复用依赖） ----
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn -q -B -DskipTests package

# ---- 运行：精简 JRE，限堆，非 root ----
FROM eclipse-temurin:17-jre AS run
WORKDIR /app
RUN useradd -r -u 1001 appuser
COPY --from=build /app/target/*.jar app.jar
# 树莓派 8GB：限制堆，防吃爆内存（部署可用 env 覆盖）
ENV JAVA_OPTS="-Xms128m -Xmx512m"
# 生产连接/密钥/admin 口令全走 env（application.yml 已是 ${DB_URL}/${DB_USER}/${DB_PASSWORD}/${JWT_SECRET}；
# ADMIN_PASSWORD 由 DataSeeder 读取）。部署期注入真值。
EXPOSE 8080
USER appuser
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
