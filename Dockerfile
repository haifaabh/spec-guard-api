FROM node:22-slim
RUN apt-get update && apt-get install -y curl ca-certificates
RUN curl -sfL https://github.com/oasdiff/oasdiff/releases/download/v1.18.1/oasdiff_1.18.1_linux_amd64.tar.gz | tar xz -C /usr/local/bin oasdiff
WORKDIR /app
COPY . .
RUN npm ci && cd web && npm ci && npm run build
ENV OASDIFF_BIN=/usr/local/bin/oasdiff
ENV HOST=0.0.0.0
USER node
CMD ["npx", "tsx", "src/server.ts"]
