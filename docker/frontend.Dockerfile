FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV NEXT_TELEMETRY_DISABLED=1

COPY docker-recovery/frontend-app/package.json /app/package.json
RUN npm install --omit=dev

COPY docker-recovery/frontend-app/server.js /app/server.js
COPY docker-recovery/frontend-app/.next /app/.next
COPY docker-recovery/frontend-app/public /app/public
COPY docker-recovery/frontend-app/components /app/components

EXPOSE 3000

CMD ["node", "server.js"]

