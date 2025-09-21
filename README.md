# Raspi System Status Server

A dashboard server for monitoring Raspberry Pi system status, built with Node.js and Express.

## Features

- Real-time CPU, memory, and disk usage monitoring
- Network statistics

## Prerequisites

- [Docker](https://www.docker.com/get-started)
- [Docker Compose](https://docs.docker.com/compose/)

## Installation
1. Create a directory for the project and navigate into it:
```bash
mkdir raspi-system-status-server
cd raspi-system-status-server
```
2. Create a `docker-compose.yml` file with the following content:
```yaml
version: '3.8'

services:
  system-status:
    image: ycy10/raspi-system-status
    container_name: raspi-system-status
    ports:
      - "3000:80"
    restart: unless-stopped
```
3. Start the server using Docker Compose:
```bash
docker-compose up -d
```

## Stopping the Server

```bash
docker-compose down
```

## License

MIT License  
```bash
docker-compose down
```

## License

MIT License  