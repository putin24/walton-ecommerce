import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';

test('GET /api/v1/health returns API health information', async () => {
    const response = await request(app).get('/api/v1/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, 'Walton API is healthy');
    assert.equal(typeof response.body.data.timestamp, 'string');
});

test('unknown API routes return a JSON 404 response', async () => {
    const response = await request(app).get('/api/v1/does-not-exist');

    assert.equal(response.status, 404);
    assert.equal(response.body.success, false);
});
