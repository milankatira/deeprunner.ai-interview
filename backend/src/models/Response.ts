import mongoose, { Document, Schema } from 'mongoose';

export interface IResponse extends Document {
  rfp: mongoose.Schema.Types.ObjectId;
  supplier: mongoose.Schema.Types.ObjectId;
  documentUrl: string;
  notes: string;
  esDocId?: string;
}

const ResponseSchema: Schema = new Schema({
  rfp: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RFP',
    required: true,
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  documentUrl: {
    type: String,
    required: true,
  },
  notes: {
    type: String,
  },
  esDocId: { type: String },
}, { timestamps: true });

export default mongoose.model<IResponse>('Response', ResponseSchema);
