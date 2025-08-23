import { Router } from 'express';
import { createRFP, getRFPById, getRFPs, searchRFPs, updateRFP, updateRFPStatus } from '../controllers/rfpController';
import { protect, authorize } from '../middleware/authMiddleware';
import { validate } from '../middleware/validationMiddleware';
import { createRfpSchema, updateRfpSchema, updateRfpStatusSchema, searchRfpsSchema } from '../validation/rfpValidation';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: RFPs
 *   description: RFP management
 */

/**
 * @swagger
 * /api/rfps:
 *   post:
 *     summary: Create a new RFP
 *     tags: [RFPs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - documentUrl
 *               - fileName
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               documentUrl:
 *                 type: string
 *               fileName:
 *                 type: string
 *     responses:
 *       201:
 *         description: RFP created successfully
 *       500:
 *         description: Server error
 *   get:
 *     summary: Get all RFPs
 *     tags: [RFPs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of RFPs
 *       500:
 *         description: Server error
 */
router.route('/').post(protect, authorize('buyer'), validate(createRfpSchema), createRFP).get(protect, getRFPs);

/**
 * @swagger
 * /api/rfps/search:
 *   get:
 *     summary: Search for RFPs
 *     tags: [RFPs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         required: true
 *         description: Search query
 *     responses:
 *       200:
 *         description: A list of RFPs matching the search query
 *       500:
 *         description: Server error
 */
router.route('/search').get(protect, validate(searchRfpsSchema), searchRFPs);


/**
 * @swagger
 * /api/rfps/{id}:
 *   get:
 *     summary: Get RFP by ID
 *     tags: [RFPs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: RFP ID
 *     responses:
 *       200:
 *         description: RFP details
 *       404:
 *         description: RFP not found
 *       500:
 *         description: Server error
 *   put:
 *     summary: Update an RFP
 *     tags: [RFPs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: RFP ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               documentUrl:
 *                 type: string
 *               fileName:
 *                 type: string
 *     responses:
 *       200:
 *         description: RFP updated successfully
 *       401:
 *         description: Not authorized
 *       404:
 *         description: RFP not found
 *       500:
 *         description: Server error
 */
router.route('/:id').get(protect, getRFPById).put(protect, authorize('buyer'), validate(updateRfpSchema), updateRFP);


/**
 * @swagger
 * /api/rfps/{id}/status:
 *   patch:
 *     summary: Update RFP status
 *     tags: [RFPs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: RFP ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [Draft, Published, Response Submitted, Under Review, Approved, Rejected]
 *     responses:
 *       200:
 *         description: RFP status updated
 *       401:
 *         description: Not authorized
 *       404:
 *         description: RFP not found
 *       500:
 *         description: Server error
 */
router.patch('/:id/status', protect, authorize('buyer'), validate(updateRfpStatusSchema), updateRFPStatus);



export default router;
