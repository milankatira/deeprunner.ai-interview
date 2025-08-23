import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import logger from '../../utils/logger';
import mongoose from 'mongoose';
import User from '../../models/User';
import app from '../../app';

jest.mock('../../utils/elasticsearch', () => ({
  elasticClient: {
    index: jest.fn(),
    search: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

// -----------------------------------------------------------------------------
// Mock external dependencies
// -----------------------------------------------------------------------------
jest.mock('../../models/RFP');
jest.mock('../../models/Response');
jest.mock('jsonwebtoken');
jest.mock('../../utils/logger');

// Create a consistent mongoose mock

// Mock mongoose for testing
jest.mock('mongoose', () => {
  const mockSchema = jest.fn(function() {
    this.methods = {};
    this.pre = jest.fn();
    this.index = jest.fn();
  });

  // Explicitly cast to any to allow adding properties
  (mockSchema as any).Types = {
    ObjectId: jest.fn(),
  };

  const mockUserModel = {
    findOne: jest.fn(),
    create: jest.fn(),
  };

  return {
    connect: jest.fn(),
    connection: {
      close: jest.fn(),
      on: jest.fn(),
      once: jest.fn(),
    },
    Schema: mockSchema,
    model: jest.fn((name: string) => {
      if (name === 'User') {
        return mockUserModel;
      }
      // Return a generic mock for other models if needed
      return {
        findOne: jest.fn(),
        create: jest.fn(),
        // Add other common model methods as needed
      };
    }),
    Types: {
      ObjectId: jest.fn(),
    },
  };
});


describe('Auth API', () => {
  beforeAll(async () => {
    process.env.JWT_SECRET = 'test_jwt_secret';
    process.env.MONGO_URI = 'mongodb://localhost:27017/testdb';

    (mongoose.connect as jest.Mock).mockResolvedValue(null);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ---------------------------------------------------------------------------
  // REGISTER TESTS
  // ---------------------------------------------------------------------------
  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        role: 'Buyer',
      };

      (User.findOne as jest.Mock).mockResolvedValue(null);
      (User.create as jest.Mock).mockResolvedValue({
        _id: 'mockUserId',
        id: 'mockUserId',
        email: userData.email,
        role: userData.role,
        comparePassword: jest.fn().mockResolvedValue(true),
      });
      (jwt.sign as jest.Mock).mockReturnValue('mockToken');

      const res = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(res.statusCode).toEqual(201);
      expect(res.body).toHaveProperty('token', 'mockToken');
      expect(res.body).toHaveProperty('_id', 'mockUserId');
      expect(res.body).toHaveProperty('email', userData.email);
      expect(User.findOne).toHaveBeenCalledWith({ email: userData.email });
      expect(User.create).toHaveBeenCalledWith(userData);
      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining('User registered successfully')
      );
    });

    it('should return 400 if user already exists', async () => {
      const userData = {
        email: 'existing@example.com',
        password: 'password123',
        role: 'Buyer',
      };

      (User.findOne as jest.Mock).mockResolvedValue({ email: userData.email });

      const res = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('message', 'User already exists');
      expect(User.create).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining(
          `Registration failed: User with email ${userData.email} already exists.`
        )
      );
    });

    it('should return 400 for invalid user data', async () => {
      const userData = {
        email: 'invalid@example.com',
        password: 'password123',
        role: 'Buyer',
      };

      (User.findOne as jest.Mock).mockResolvedValue(null);
      (User.create as jest.Mock).mockResolvedValue(null); // simulate failure

      const res = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('message', 'Invalid user data');
      expect(logger.error).toHaveBeenCalledWith(
        expect.stringContaining('Registration failed: Invalid user data')
      );
    });

    it('should return 500 on server error', async () => {
      const userData = {
        email: 'error@example.com',
        password: 'password123',
        role: 'Buyer',
      };

      const errorMessage = 'Database connection error';
      (User.findOne as jest.Mock).mockRejectedValue(new Error(errorMessage));

      const res = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(res.statusCode).toEqual(500);
      expect(res.body).toHaveProperty('message', 'Server error');
      expect(logger.error).toHaveBeenCalledWith(
        expect.stringContaining('Registration server error'),
        expect.any(Error)
      );
    });
  });

  // ---------------------------------------------------------------------------
  // LOGIN TESTS
  // ---------------------------------------------------------------------------
  describe('POST /api/auth/login', () => {
    it('should log in a user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockUser = {
        _id: 'mockUserId',
        id: 'mockUserId',
        email: userData.email,
        role: 'Buyer',
        comparePassword: jest.fn().mockResolvedValue(true),
      };

      (User.findOne as jest.Mock).mockResolvedValue(mockUser);
      (jwt.sign as jest.Mock).mockReturnValue('mockToken');

      const res = await request(app)
        .post('/api/auth/login')
        .send(userData);

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('token', 'mockToken');
      expect(res.body.user).toHaveProperty('email', userData.email);
      expect(mockUser.comparePassword).toHaveBeenCalledWith(userData.password);
      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining('User logged in successfully')
      );
    });

    it('should return 400 if user not found', async () => {
      const userData = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      (User.findOne as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post('/api/auth/login')
        .send(userData);

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('message', 'Invalid credentials');
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining(
          `Login failed: User with email ${userData.email} not found.`
        )
      );
    });

    it('should return 400 if incorrect password', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      const mockUser = {
        _id: 'mockUserId',
        id: 'mockUserId',
        email: userData.email,
        role: 'Buyer',
        comparePassword: jest.fn().mockResolvedValue(false),
      };

      (User.findOne as jest.Mock).mockResolvedValue(mockUser);

      const res = await request(app)
        .post('/api/auth/login')
        .send(userData);

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('message', 'Invalid credentials');
      expect(mockUser.comparePassword).toHaveBeenCalledWith(userData.password);
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining(`Login failed: Invalid password for user ${userData.email}.`)
      );
    });

    it('should return 500 on server error', async () => {
      const userData = {
        email: 'error@example.com',
        password: 'password123',
      };

      const errorMessage = 'Database connection error';
      (User.findOne as jest.Mock).mockRejectedValue(new Error(errorMessage));

      const res = await request(app)
        .post('/api/auth/login')
        .send(userData);

      expect(res.statusCode).toEqual(500);
      expect(res.body).toHaveProperty('message', errorMessage); // API returns actual error message for login failures
      expect(logger.error).toHaveBeenCalledWith(
        expect.stringContaining('Login server error'),
        expect.any(Error)
      );
    });
  });
});
