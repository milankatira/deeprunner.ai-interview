import Joi from 'joi';

export const createResponseSchema = Joi.object({
  rfp: Joi.string().required().messages({
    'string.empty': 'RFP ID is required',
    'any.required': 'RFP ID is required',
  }),
  documentUrl: Joi.string().required().messages({
    'string.empty': 'Document URL is required',
    'any.required': 'Document URL is required',
  }),
  notes: Joi.string().allow('', null).optional(),
});