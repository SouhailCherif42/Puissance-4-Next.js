import { app, server } from '../server';
import request from 'supertest';

describe('API Endpoints', () => {
  let token: string;

  beforeAll(async () => {
    // Créer un utilisateur pour les tests
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'password123',
        username: 'testuser',
      });

    expect(res.status).toBe(200);
    token = res.body.token;
  });

  afterAll(() => {
    server.close(); // Arrêter le serveur après les tests
  });

  it('should create a game', async () => {
    const res = await request(app)
      .post('/api/game/create')
      .set('Authorization', `Bearer ${token}`)
      .send({ playerId: 'test-player-id' });

    expect(res.status).toBe(200);
    expect(res.body.game).toBeDefined();
  });

  it('should list games', async () => {
    const res = await request(app)
      .get('/api/game/list')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.games).toBeInstanceOf(Array);
  });

  it('should join a game', async () => {
    const createRes = await request(app)
      .post('/api/game/create')
      .set('Authorization', `Bearer ${token}`)
      .send({ playerId: 'test-player-id' });

    const gameId = createRes.body.game.id;

    const joinRes = await request(app)
      .post('/api/game/join')
      .set('Authorization', `Bearer ${token}`)
      .send({ gameId, playerId: 'test-player-id-2' });

    expect(joinRes.status).toBe(200);
    expect(joinRes.body.game).toBeDefined();
  });

  it('should get game details', async () => {
    const createRes = await request(app)
      .post('/api/game/create')
      .set('Authorization', `Bearer ${token}`)
      .send({ playerId: 'test-player-id' });

    const gameId = createRes.body.game.id;

    const getRes = await request(app)
      .get(`/api/game/get?id=${gameId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(getRes.status).toBe(200);
    expect(getRes.body.game).toBeDefined();
  });
});
