import { Request, Response } from 'express';
import RFP, { IRFP } from '../models/RFP';

import { sendEmail } from '../utils/emailService';
import User from '../models/User';
import { Document } from 'mongoose';
import { broadcast } from '../utils/socket';
import { elasticClient } from '../utils/elasticsearch';
import { extractTextFromFile } from '../utils/documentParser';
import path from 'path';
import logger from '../utils/logger';

export const createRFP = async (req: Request, res: Response) => {
    const { title, description, documentUrl } = req.body;
    const buyer = (req as any).user.id;

    try {
        const rfp = (await RFP.create({
            title,
            description,
            documentUrl,
            buyer,
        })) as IRFP & Document;

        // Index document in Elasticsearch after RFP is created
        let esDocId: string | undefined;
        try {
            const fileName = path.basename(rfp.documentUrl); // Extract filename from documentUrl
            const extractedText = await extractTextFromFile(rfp.documentUrl); // Pass filename to parser

            const indexResponse = await elasticClient.index({
                index: 'documents', // Index for all documents
                id: (
                    rfp._id as string | import('mongoose').Types.ObjectId
                ).toString(), // Use RFP ID as Elasticsearch document ID
                document: {
                    rfpId: (
                        rfp._id as unknown as import('mongoose').Types.ObjectId
                    ).toString(),
                    title: rfp.title,
                    description: rfp.description,
                    documentUrl: rfp.documentUrl,
                    extractedText: extractedText,
                    type: 'rfp', // Document type
                },
            });
            esDocId = indexResponse._id;

            // Update RFP with esDocId
            rfp.esDocId = esDocId;
            await rfp.save();

            logger.info('RFP document indexed in Elasticsearch:', esDocId);
        } catch (esErr: any) {
            logger.error(
                'Error indexing RFP document in Elasticsearch:',
                esErr
            );
            // Log error, but don't block RFP creation
        }

        const suppliers = await User.find({ role: 'Supplier' });
        suppliers.forEach((supplier) => {
            sendEmail({
                to: supplier.email,
                subject: 'New RFP Published',
                text: `A new RFP has been published: ${rfp.title}`,
            });
        });

        res.status(201).json(rfp);
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getRFPs = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        let rfps: (Document<unknown, {}, IRFP, {}, {}> &
            IRFP &
            Required<{ _id: unknown }> & { __v: number })[];

        if (user && user.role === 'Buyer') {
            rfps = await RFP.find({ buyer: user.id }).populate(
                'buyer',
                'email'
            );
        } else if (user && user.role === 'Supplier') {
            rfps = await RFP.find({ status: 'Published' }).populate(
                'buyer',
                'email'
            );
        } else {
            rfps = [];
        }

        res.json(rfps);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const getRFPById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const rfp = await RFP.findById(id).populate('buyer', 'email name role');

        if (!rfp) {
            return res.status(404).json({ message: 'RFP not found' });
        }

        res.json({
            _id: rfp._id,
            title: rfp.title,
            description: rfp.description,
            documentUrl: rfp.documentUrl,
            documentUpdatedAt: rfp.documentUpdatedAt,
            documentVersion: rfp.documentVersion,
            status: rfp.status,
            buyer: rfp.buyer,
            createdAt: rfp.createdAt,
            updatedAt: rfp.updatedAt,
        });
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const searchRFPs = async (req: Request, res: Response) => {
    const { q } = req.query;

    if (!q) {
        return res.status(400).json({ message: 'Search query is required.' });
    }

    try {
        const searchResponse = await elasticClient.search({
            index: 'documents',
            body: {
                query: {
                    multi_match: {
                        query: q as string,
                        fields: ['title^3', 'description^2', 'extractedText'],
                    },
                },
            },
        });

        const esHits = searchResponse.hits.hits;
        const esDocIds = esHits.map((hit: any) => hit._id); // Get Elasticsearch document IDs

        // Find RFPs in MongoDB based on the esDocIds
        const rfps = await RFP.find({ esDocId: { $in: esDocIds } });

        res.json(rfps);
    } catch (error: any) {
        console.error('Elasticsearch search error:', error);
        res.status(500).json({ message: 'Server error during search.' });
    }
};

export const updateRFP = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { title, description, documentUrl } = req.body;

    try {
        const rfp = await RFP.findById(id);

        if (!rfp) {
            return res.status(404).json({ message: 'RFP not found' });
        }

        if (rfp.buyer.toString() !== (req.user as any)?.id) {
            return res
                .status(401)
                .json({ message: 'Not authorized to update this RFP' });
        }

        if (title) {
            rfp.title = title;
        }

        if (description) {
            rfp.description = description;
        }

        if (documentUrl) {
            rfp.documentUrl = documentUrl;
            rfp.documentVersion += 1;
            rfp.documentUpdatedAt = new Date();
        }

        const updatedRFP = await rfp.save();

        res.json(updatedRFP);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const updateRFPStatus = async (req: Request, res: Response) => {
    const { status } = req.body;
    try {
        const rfp = await RFP.findById(req.params.id);
        if (!rfp) {
            return res.status(404).json({ message: 'RFP not found' });
        }

        // Check authorization
        if (rfp.buyer.toString() !== (req.user as any)?.id) {
            return res
                .status(401)
                .json({ message: 'Not authorized to update this RFP' });
        }

        const oldStatus = rfp.status;
        rfp.status = status;
        const updatedRFP = await rfp.save();

        // If status actually changed, send email notification
        if (oldStatus !== updatedRFP.status) {
            const buyer = await User.findById(updatedRFP.buyer);
            sendEmail({
                to: buyer?.email || 'buyer@example.com', // Fallback email
                subject: `RFP Status Updated: ${updatedRFP.title}`,
                text: `The status of your RFP "${updatedRFP.title}" has changed from ${oldStatus} to ${updatedRFP.status}.`,
            });
        }

        if (updatedRFP.status === 'Published' || oldStatus === 'Published') {
            broadcast('NEW_RFP', updatedRFP);
        }

        res.json(updatedRFP);
    } catch (error) {
        res.status(500).json({
            message: error instanceof Error ? error.message : 'Server error',
        });
    }
};
