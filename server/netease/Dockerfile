FROM node:22-alpine
RUN apk add --no-cache git tini
WORKDIR /opt/netease-api
RUN git clone --depth 1 https://github.com/NeteaseCloudMusicApiEnhanced/api-enhanced.git .
RUN npm install -g pnpm@9 \
 && pnpm install --frozen-lockfile --prod --ignore-scripts
ENV NODE_ENV=production PORT=3000
EXPOSE 3000
CMD ["tini", "--", "node", "app.js"]
