import { Response } from 'express';
import ResponseModel from '../models/Response';
import RFP from '../models/RFP';

import { broadcast } from '../utils/socket';
import { sendEmail } from '../utils/emailService';
import { AuthRequest } from '../middleware/authMiddleware';
import { elasticClient } from '../utils/elasticsearch'; // Import Elasticsearch client
import { extractTextFromFile } from '../utils/documentParser'; // Import document parser
import path from 'path'; // Import path module
import logger from '../utils/logger';

export const createResponse = async (req: AuthRequest, res: Response) => {
    const { rfp, documentUrl, notes } = req.body;
    const supplier = req.user!.id;

    try {
        const response = await ResponseModel.create({
            rfp,
            supplier,
            documentUrl,
            notes,
        });

        // Index document in Elasticsearch after Response is created
        let esDocId: string | undefined;
        try {
            const fileName = path.basename(response.documentUrl); // Extract filename from documentUrl
            const extractedText = await extractTextFromFile(fileName); // Pass filename to parser

            const indexResponse = await elasticClient.index({
                index: 'documents', // Index for all documents
                id: (
                    response._id as string | { toString(): string }
                ).toString(), // Use Response ID as Elasticsearch document ID
                document: {
                    responseId: (
                        response._id as string | { toString(): string }
                    ).toString(),
                    rfpId: response.rfp.toString(), // Link to RFP
                    supplierId: response.supplier.toString(), // Link to Supplier
                    documentUrl: response.documentUrl,
                    notes: response.notes,
                    extractedText: extractedText,
                    type: 'response', // Document type
                },
            });
            esDocId = indexResponse._id;

            // Update Response with esDocId
            response.esDocId = esDocId;
            await response.save();

            logger.info('Response document indexed in Elasticsearch:', esDocId);
        } catch (esErr: any) {
            logger.error(
                'Error indexing Response document in Elasticsearch:',
                esErr
            );
            // Log error, but don't block Response creation
        }

        const rfpDoc = await RFP.findById(rfp).populate('buyer', 'email');
        if (rfpDoc) {
            sendEmail({
                to: (rfpDoc.buyer as any).email,
                subject: 'New Response Submitted',
                text: `A new response has been submitted for your RFP: ${rfpDoc.title}`,
            });
        }

        await RFP.findByIdAndUpdate(rfp, { status: 'Response Submitted' });

        res.status(201).json(response);
        broadcast('NEW_RESPONSE', RFP);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const getResponsesForRFP = async (req: AuthRequest, res: Response) => {
    const { rfpId } = req.params;
    const userId = req.user!.id;

    try {
        const rfp = await RFP.findById(rfpId);
        if (!rfp) {
            return res.status(404).json({ message: 'RFP not found' });
        }

        if (rfp.buyer.toString() !== userId) {
            return res
                .status(403)
                .json({ message: 'Not authorized to view these responses' });
        }

        const responses = await ResponseModel.find({ rfp: rfpId }).populate(
            'supplier',
            'email'
        );
        res.json(responses);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const approveResponse = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.user!.id;

    try {
        const response = await ResponseModel.findById(id).populate(
            'supplier',
            'email'
        );
        if (!response) {
            return res.status(404).json({ message: 'Response not found' });
        }

        const rfp = await RFP.findById(response.rfp);
        if (!rfp) {
            return res
                .status(404)
                .json({ message: 'RFP not found for this response' });
        }

        if (rfp.buyer.toString() !== userId) {
            return res
                .status(403)
                .json({ message: 'Not authorized to approve this response' });
        }

        await RFP.findByIdAndUpdate(response.rfp, { status: 'Approved' });

        sendEmail({
            to: (response.supplier as any).email,
            subject: 'Response Approved',
            text: `Your response for the RFP has been approved.`,
        });

        res.json({ message: 'Response approved successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const rejectResponse = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const userId = req.user!.id;

    try {
        const response = await ResponseModel.findById(id).populate(
            'supplier',
            'email'
        );
        if (!response) {
            return res.status(404).json({ message: 'Response not found' });
        }

        const rfp = await RFP.findById(response.rfp);
        if (!rfp) {
            return res
                .status(404)
                .json({ message: 'RFP not found for this response' });
        }

        if (rfp.buyer.toString() !== userId) {
            return res
                .status(403)
                .json({ message: 'Not authorized to reject this response' });
        }

        await RFP.findByIdAndUpdate(response.rfp, { status: 'Rejected' });

        sendEmail({
            to: (response.supplier as any).email,
            subject: 'Response Rejected',
            text: `Your response for the RFP has been rejected.`,
        });

        res.json({ message: 'Response rejected successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
