FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN node_modules/.bin/prisma generate

EXPOSE 3000

CMD ["npm", "run", "start:dev"]
