FROM node:20-bullseye

WORKDIR /app

COPY frontend/package*.json ./
RUN npm install --legacy-peer-deps

COPY frontend/ .
COPY shared/ ../shared/

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]