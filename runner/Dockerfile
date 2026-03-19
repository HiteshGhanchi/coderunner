FROM node:20-bookworm-slim

RUN apt-get update && apt-get install -y \
    g++ \
    python3 \
    default-jdk \
    sudo \
    && rm -rf /var/lib/apt/lists/*

# create non-root user, 1st is for running the app, 2nd is for sandbox so user code
RUN useradd -m -u 1001 coderunner 
RUN useradd -m -u 1002 sandbox

# allow coderunner to run ANY command as sandbox without password
RUN echo "coderunner ALL=(sandbox) NOPASSWD: ALL" >> /etc/sudoers

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN chown -R coderunner:coderunner /app && chmod -R 750 /app
USER coderunner

EXPOSE 3001

CMD ["node", "index.js"]
