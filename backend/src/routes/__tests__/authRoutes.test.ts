import request from 'supertest';
import app from '../../app';
import mongoose from 'mongoose';
import User from '../../models/User'; // Keep this import for type information and direct mocking
import RFP from '../../models/RFP'; // Import RFP model to mock it
import ResponseModel from '../../models/Response'; // Import Response model to mock it
import jwt from 'jsonwebtoken';
import logger from '../../utils/logger';

// Mock external dependencies
jest.mock('../../models/RFP'); // Mock the RFP model
jest.mock('../../models/Response'); // Mock the Response model
jest.mock('jsonwebtoken');
jest.mock('../../utils/logger');

// Use the global mock for mongoose (though its effectiveness is questionable here)
jest.mock('mongoose', () => ({
  Schema: jest.fn().mockImplementation(() => ({
    methods: {},
    pre: jest.fn(),
  })),
  model: jest.fn((name, schema) => {
    // This is the mock for the User model
    const MockUser = {
      findOne: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
      // Add other methods that your User model might have
      // Ensure comparePassword is on the prototype or directly on the instance
      comparePassword: jest.fn(),
      // Mock the schema methods if they are accessed directly
      schema: {
        methods: {
          comparePassword: jest.fn(),
        },
      },
    };
    // If the schema has methods, ensure they are accessible on the mock
    if (schema && schema.methods) {
      Object.assign(MockUser.schema.methods, schema.methods);
    }
    return MockUser;
  }),
  connect: jest.fn().mockResolvedValue(null),
}));

describe('Auth API', () => {
  beforeAll(async () => {
    // Set up mock environment variables
    process.env.JWT_SECRET = 'test_jwt_secret';
    process.env.MONGO_URI = 'mongodb://localhost:27017/testdb';

    // Ensure mongoose.connect is mocked before any code tries to connect
    (mongoose.connect as jest.Mock).mockResolvedValue(null);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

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
      expect(res.body).toHaveProperty('_id', 'mockUserId'); // Fix: Check directly on res.body
      expect(res.body).toHaveProperty('email', userData.email); // Fix: Check directly on res.body
      expect(res.body).toHaveProperty('role', userData.role); // Fix: Check directly on res.body
      expect(User.findOne).toHaveBeenCalledWith({ email: userData.email });
      expect(User.create).toHaveBeenCalledWith(userData);
      expect(logger.info).toHaveBeenCalledWith(expect.stringContaining('User registered successfully'));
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
      expect(User.findOne).toHaveBeenCalledWith({ email: userData.email });
      expect(User.create).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('Registration failed: User with email existing@example.com already exists.'));
    });

    it('should return 400 for invalid user data', async () => {
      const userData = {
        email: 'invalid@example.com',
        password: 'password123',
        role: 'Buyer',
      };

      (User.findOne as jest.Mock).mockResolvedValue(null);
      (User.create as jest.Mock).mockResolvedValue(null); // Simulate invalid data leading to null user

      const res = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('message', 'Invalid user data');
      expect(User.create).toHaveBeenCalledWith(userData);
      expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('Registration failed: Invalid user data'));
    });

    it('should return 500 on server error', async () => {
      const userData = {
        email: 'error@example.com',
        password: 'password123',
        role: 'Buyer',
      };

      const errorMessage = 'Database connection error'; // Define expected error message
      (User.findOne as jest.Mock).mockRejectedValue(new Error(errorMessage));

      const res = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(res.statusCode).toEqual(500);
      expect(res.body).toHaveProperty('message', 'Server error'); // The original code returns 'Server error' for 500
      expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('Registration server error'), expect.any(Error));
    });
  });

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
      expect(User.findOne).toHaveBeenCalledWith({ email: userData.email });
      expect(mockUser.comparePassword).toHaveBeenCalledWith(userData.password);
      expect(logger.info).toHaveBeenCalledWith(expect.stringContaining('User logged in successfully'));
    });

    it('should return 400 for invalid credentials (user not found)', async () => {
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
      expect(User.findOne).toHaveBeenCalledWith({ email: userData.email });
      expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('Login failed: User with email nonexistent@example.com not found.'));
    });

    it('should return 400 for invalid credentials (incorrect password)', async () => {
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
      expect(User.findOne).toHaveBeenCalledWith({ email: userData.email });
      expect(mockUser.comparePassword).toHaveBeenCalledWith(userData.password);
      expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('Login failed: Invalid password for user test@example.com.'));
    });

    it('should return 500 on server error', async () => {
      const userData = {
        email: 'error@example.com',
        password: 'password123',
      };

      const errorMessage = 'Database connection error'; // Define expected error message
      (User.findOne as jest.Mock).mockRejectedValue(new Error(errorMessage));

      const res = await request(app)
        .post('/api/auth/login')
        .send(userData);

      expect(res.statusCode).toEqual(500);
      expect(res.body).toHaveProperty('message', errorMessage); // Fix: Expect the actual error message
      expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('Login server error'), expect.any(Error));
    });
  });
});