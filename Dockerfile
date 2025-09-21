FROM node:22-slim

# Create app directory
WORKDIR /usr/src/app

COPY package*.json ./

RUN yarn install --no-cache --update

COPY . .

RUN yarn build:css

EXPOSE 80
CMD [ "yarn", "start" ]