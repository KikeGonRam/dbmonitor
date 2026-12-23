FROM node:26-bullseye

WORKDIR /app

COPY backend-node/package*.json ./
RUN npm install

COPY backend-node/ .
COPY shared/ /shared/

EXPOSE 4000

CMD ["npm", "run", "dev"]