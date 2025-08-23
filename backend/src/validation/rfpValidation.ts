import Joi from 'joi';

export const createRfpSchema = Joi.object({
  title: Joi.string().required().messages({
    'string.empty': 'Title is required',
    'any.required': 'Title is required',
  }),
  description: Joi.string().required().messages({
    'string.empty': 'Description is required',
    'any.required': 'Description is required',
  }),
  documentUrl: Joi.string().required().messages({
    'string.empty': 'Document URL is required',
    'any.required': 'Document URL is required',
  }),
});

export const updateRfpSchema = Joi.object({
  title: Joi.string().optional(),
  description: Joi.string().optional(),
  documentUrl: Joi.string().optional()
});

export const updateRfpStatusSchema = Joi.object({
  status: Joi.string().valid('Draft', 'Published', 'Response Submitted', 'Under Review', 'Approved', 'Rejected').required().messages({
    'any.only': 'Invalid RFP status',
    'string.empty': 'Status is required',
    'any.required': 'Status is required',
  }),
});

export const searchRfpsSchema = Joi.object({
  q: Joi.string().required().messages({
    'string.empty': 'Search query is required',
    'any.required': 'Search query is required',
  }),
});