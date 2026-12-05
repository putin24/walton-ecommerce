import http from 'node:http';
import { app } from './app.js';
import { env, validateEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';

validateEnv();

const server = http.createServer(app);

async function start() {
    await connectDatabase(env.mongoUri);
    server.listen(env.port, () => {
        console.log(`Walton API listening on http://localhost:${env.port}`);
    });
}

async function shutdown(signal) {
    console.log(`${signal} received, shutting down gracefully`);
    server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
    });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

start().catch((error) => {
    console.error('Failed to start server:', error.message);
    process.exit(1);
});

