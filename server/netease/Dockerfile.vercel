FROM node:20-alpine
WORKDIR /opt/netease-api
RUN apk add --no-cache git \
 && git clone --depth 1 https://gitlab.com/Binaryify/NeteaseCloudMusicApi.git . \
 && npm ci --omit=dev
ENV PORT=3000
EXPOSE 3000
CMD ["node", "app.js"]
