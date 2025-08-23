import swaggerJsdoc from 'swagger-jsdoc';
import dotenv from 'dotenv';
dotenv.config();
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'RFP Contract Management System API',
            version: '1.0.0',
            description:
                'API documentation for the RFP Contract Management System backend.',
        },
        servers: [
            {
                url: process.env.API_BASE_URL
                    ? `${process.env.API_BASE_URL}/`
                    : `http://localhost:${process.env.PORT || 8000}/`,
                description:
                    process.env.NODE_ENV === 'production'
                        ? 'Production server'
                        : 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                // Added schemas here
                User: {
                    type: 'object',
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'User ID',
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            description: 'User email',
                        },
                        role: {
                            type: 'string',
                            enum: ['Buyer', 'Supplier'],
                            description: 'User role',
                        },
                    },
                },
                RFP: {
                    type: 'object',
                    properties: {
                        _id: {
                            type: 'string',
                            description: 'RFP ID',
                        },
                        title: {
                            type: 'string',
                            description: 'Title of the RFP',
                        },
                        description: {
                            type: 'string',
                            description: 'Detailed description of the RFP',
                        },
                        status: {
                            type: 'string',
                            enum: [
                                'Draft',
                                'Published',
                                'Response Submitted',
                                'Under Review',
                                'Approved',
                                'Rejected',
                            ],
                            description: 'Current status of the RFP',
                        },
                        buyer: {
                            type: 'string',
                            description: 'ID of the buyer who created the RFP',
                        },
                        documents: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    fileName: { type: 'string' },
                                    filePath: { type: 'string' },
                                    uploadedAt: {
                                        type: 'string',
                                        format: 'date-time',
                                    },
                                },
                            },
                            description:
                                'List of documents attached to the RFP',
                        },
                        responses: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    _id: { type: 'string' },
                                    supplier: {
                                        type: 'string',
                                        description:
                                            'ID of the supplier who responded',
                                    },
                                    responseDocuments: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            properties: {
                                                fileName: { type: 'string' },
                                                filePath: { type: 'string' },
                                                uploadedAt: {
                                                    type: 'string',
                                                    format: 'date-time',
                                                },
                                            },
                                        },
                                    },
                                    submittedAt: {
                                        type: 'string',
                                        format: 'date-time',
                                    },
                                    status: {
                                        type: 'string',
                                        enum: [
                                            'Pending',
                                            'Approved',
                                            'Rejected',
                                        ],
                                    },
                                },
                            },
                            description: 'List of responses to the RFP',
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            description:
                                'Date and time when the RFP was created',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            description:
                                'Date and time when the RFP was last updated',
                        },
                    },
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    paths: {
        '/api/upload/{type}': {
            post: {
                summary: 'Upload a file (RFP document or response document)',
                description:
                    'Uploads a single file, categorizing it as either an RFP document or a response document based on the type parameter.',
                parameters: [
                    {
                        name: 'type',
                        in: 'path',
                        required: true,
                        description:
                            'Type of document to upload: "rfp" for RFP documents or "response" for response documents.',
                        schema: {
                            type: 'string',
                            enum: ['rfp', 'response'],
                        },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                properties: {
                                    file: {
                                        type: 'string',
                                        format: 'binary',
                                        description:
                                            'The file to upload (PDF, DOC, DOCX).',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'File uploaded successfully.',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        filePath: {
                                            type: 'string',
                                            description:
                                                'The path where the file is stored.',
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description:
                            'Bad request, e.g., invalid file type or no file uploaded.',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                tags: ['Upload'],
                security: [
                    {
                        bearerAuth: [],
                    },
                ],
            },
        },
    },
    apis: ['./src/routes/*.ts', './src/controllers/*.ts', './src/models/*.ts'], // Path to the API docs
};

const specs = swaggerJsdoc(options);

export default specs;
