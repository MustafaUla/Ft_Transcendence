FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

COPY ./src/user/default_photo /app/dist/user/default_photo

CMD [ "npm", "start" ]