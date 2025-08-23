import { Router } from 'express';
import { approveResponse, createResponse, getResponsesForRFP, rejectResponse } from '../controllers/responseController';
import { protect, authorize } from '../middleware/authMiddleware';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Responses
 *   description: Response management
 */

/**
 * @swagger
 * /api/responses:
 *   post:
 *     summary: Create a new response to an RFP
 *     tags: [Responses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - rfp
 *               - documentUrl
 *             properties:
 *               rfp:
 *                 type: string
 *               documentUrl:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Response created successfully
 *       500:
 *         description: Server error
 */
import { validate } from '../middleware/validationMiddleware';
import { createResponseSchema } from '../validation/responseValidation';

router.route('/').post(protect, authorize('supplier'), validate(createResponseSchema), createResponse);

/**
 * @swagger
 * /api/responses/{rfpId}:
 *   get:
 *     summary: Get all responses for a specific RFP
 *     tags: [Responses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: rfpId
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the RFP
 *     responses:
 *       200:
 *         description: A list of responses for the RFP
 *       500:
 *         description: Server error
 */
router.route('/:rfpId').get(protect, getResponsesForRFP);

/**
 * @swagger
 * /api/responses/{id}/approve:
 *   post:
 *     summary: Approve a response
 *     tags: [Responses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the response
 *     responses:
 *       200:
 *         description: Response approved successfully
 *       404:
 *         description: Response not found
 *       500:
 *         description: Server error
 */
router.route('/:id/approve').post(protect, authorize('buyer'), approveResponse);

/**
 * @swagger
 * /api/responses/{id}/reject:
 *   post:
 *     summary: Reject a response
 *     tags: [Responses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the response
 *     responses:
 *       200:
 *         description: Response rejected successfully
 *       404:
 *         description: Response not found
 *       500:
 *         description: Server error
 */
router.route('/:id/reject').post(protect, authorize('buyer'), rejectResponse);

export default router;
