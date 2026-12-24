FROM node:24-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_WHATSAPP_NUMBER="+91 9974057958"
ARG VITE_WHATSAPP_BUSINESS_NAME="KADENCE Studio"
ENV VITE_WHATSAPP_NUMBER=$VITE_WHATSAPP_NUMBER
ENV VITE_WHATSAPP_BUSINESS_NAME=$VITE_WHATSAPP_BUSINESS_NAME

RUN npm run build && npm prune --omit=dev && npm cache clean --force

ENV NODE_ENV=production
ENV SERVE_DIST=true

EXPOSE 4000

CMD ["node", "server/index.mjs"]
