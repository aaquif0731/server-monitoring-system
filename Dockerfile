FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
ENV HOST=0.0.0.0 PORT=3000 DB_PATH=/app/data/monitor.db
EXPOSE 3000
CMD ["npm","start"]
