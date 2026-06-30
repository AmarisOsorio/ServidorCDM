FROM node:20-alpine

WORKDIR /app

# Copiar dependencias primero (aprovecha caché de Docker)
COPY package.json ./
RUN npm install

# Copiar el resto del código
COPY . .

EXPOSE 3001

CMD ["npm", "run", "dev"]