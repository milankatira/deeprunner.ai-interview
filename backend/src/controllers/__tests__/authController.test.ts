import { Request, Response } from 'express';
import { register } from '../authController';
import User from '../../models/User';
import jwt from 'jsonwebtoken';
import logger from '../../utils/logger';

// Mock the User model
jest.mock('../../models/User', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
}));

// Mock jsonwebtoken
jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(() => 'mocked_jwt_token'),
}));

// Mock logger
jest.mock('../../utils/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}));

// Mock process.env.JWT_SECRET
process.env.JWT_SECRET = 'test_secret';

describe('authController', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    mockRequest = {
      body: {},
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      mockRequest.body = {
        email: 'test@example.com',
        password: 'password123',
        role: 'Buyer',
      };

      (User.findOne as jest.Mock).mockResolvedValue(null);
      (User.create as jest.Mock).mockResolvedValue({
        _id: 'someId',
        id: 'someId',
        email: 'test@example.com',
        role: 'Buyer',
      });

      await register(mockRequest as Request, mockResponse as Response);

      expect(User.findOne).toHaveBeenCalledWith({ email: 'test@example.com' });
      expect(User.create).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        role: 'Buyer',
      });
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        _id: 'someId',
        email: 'test@example.com',
        token: 'mocked_jwt_token',
        user: { id: 'someId', email: 'test@example.com', role: 'Buyer' },
      });
      expect(logger.info).toHaveBeenCalledWith('User registered successfully: test@example.com (Buyer)');
    });

    it('should return 400 if user already exists', async () => {
      mockRequest.body = {
        email: 'existing@example.com',
        password: 'password123',
        role: 'Buyer',
      };

      (User.findOne as jest.Mock).mockResolvedValue({ email: 'existing@example.com' });

      await register(mockRequest as Request, mockResponse as Response);

      expect(User.findOne).toHaveBeenCalledWith({ email: 'existing@example.com' });
      expect(User.create).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({ message: 'User already exists' });
      expect(logger.warn).toHaveBeenCalledWith('Registration failed: User with email existing@example.com already exists.');
    });

    it('should return 400 if invalid user data', async () => {
      mockRequest.body = {
        email: 'invalid@example.com',
        password: 'password123',
        role: 'Buyer',
      };

      (User.findOne as jest.Mock).mockResolvedValue(null);
      (User.create as jest.Mock).mockResolvedValue(null); // Simulate invalid user data

      await register(mockRequest as Request, mockResponse as Response);

      expect(User.findOne).toHaveBeenCalledWith({ email: 'invalid@example.com' });
      expect(User.create).toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Invalid user data' });
      expect(logger.error).toHaveBeenCalledWith('Registration failed: Invalid user data for email invalid@example.com');
    });

    it('should return 500 on server error', async () => {
      mockRequest.body = {
        email: 'error@example.com',
        password: 'password123',
        role: 'Buyer',
      };

      const errorMessage = 'Database connection error';
      (User.findOne as jest.Mock).mockRejectedValue(new Error(errorMessage));

      await register(mockRequest as Request, mockResponse as Response);

      expect(User.findOne).toHaveBeenCalledWith({ email: 'error@example.com' });
      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({ message: 'Server error' });
      expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('Registration server error for email error@example.com'), expect.any(Error));
    });
  });
});