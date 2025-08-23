import mongoose, { Document, Schema } from 'mongoose';

export interface IRFP extends Document {
    title: string;
    description: string;
    status:
        | 'Draft'
        | 'Published'
        | 'Response Submitted'
        | 'Under Review'
        | 'Approved'
        | 'Rejected';
    buyer: mongoose.Schema.Types.ObjectId;
    documentUrl: string;
    documentUpdatedAt: Date;
    documentVersion: number;
    createdAt: Date;
    updatedAt: Date;
    responses?: mongoose.Types.Array<mongoose.Types.ObjectId>;
    esDocId?: string; // Add this line
}

const RFPSchema: Schema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: {
        type: String,
        enum: [
            'Draft',
            'Published',
            'Response Submitted',
            'Under Review',
            'Approved',
            'Rejected',
        ],
        default: 'Draft',
    },
    buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    documentUrl: { type: String, required: true },
    documentUpdatedAt: { type: Date, default: Date.now },
    documentVersion: { type: Number, default: 1 },
    esDocId: { type: String },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

// Add a text index for searching
RFPSchema.index({ title: 'text', description: 'text' });

RFPSchema.pre<IRFP>('save', function (next) {
    this.updatedAt = new Date();
    next();
});

export default mongoose.model<IRFP>('RFP', RFPSchema);
