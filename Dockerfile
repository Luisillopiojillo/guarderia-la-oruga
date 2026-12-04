FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

# Node directo (sin npm) para que se detenga limpio al reiniciar el contenedor
CMD ["node", "src/index.js"]