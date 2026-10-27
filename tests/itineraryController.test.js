const request = require('supertest');
const app = require('../backend/server.js'); // server file
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Itinerary = require('../backend/models/Itinerary.js');
const Destination = require('../backend/models/Destinations/Destination.js');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Itinerary.deleteMany();
  await Destination.deleteMany();
});

describe('Itinerary Controller', () => {
  let token;

  beforeAll(async () => {
    // Mock a user and token (simplify for test)
    const user = await mongoose.model('User').create({ email: 'test@example.com', password: 'password123' });
    token = 'mock-jwt-token'; //to be  Replaced with real token generation if needed
  });

  it('should create a new itinerary', async () => {
    const res = await request(app)
      .post('/api/itineraries')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test Trip' });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Test Trip');
  });

  it('should calculate cost correctly', async () => {
    const dest = await Destination.create({
      name: 'Lalibela',
      priceRange: { min: 100, max: 200 },
    });
    const itinerary = await Itinerary.create({ name: 'Test Trip', user: 'userId', destinations: [dest._id] });
    await require('../backend/controllers/itineraryController.js').calculateCost(itinerary);
    expect(itinerary.totalCost).toBe(150); // Average of 100 and 200
  });

  it('should add a destination', async () => {
    const itinerary = await Itinerary.create({ name: 'Test Trip', user: 'userId' });
    const dest = await Destination.create({ name: 'Axum', priceRange: { min: 50, max: 100 } });
    const res = await request(app)
      .post(`/api/itineraries/${itinerary._id}/add-destination`)
      .set('Authorization', `Bearer ${token}`)
      .send({ destinationId: dest._id });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.destinations).toContainEqual(expect.objectContaining({ name: 'Axum' }));
  });
});