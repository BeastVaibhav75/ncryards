import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const InquirySchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", default: null },
    type: {
      type: String,
      enum: ["ENQUIRE", "VISIT", "PHOTOSHOOT", "CONTACT"],
      required: true,
    },
    message: { type: String, required: true, trim: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: "" },
    status: {
      type: String,
      enum: ["NEW", "CONTACTED", "CLOSED"],
      default: "NEW",
    },
  },
  { timestamps: true }
);

export type InquiryDoc = InferSchemaType<typeof InquirySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Inquiry: Model<InquiryDoc> =
  mongoose.models?.Inquiry ?? mongoose.model<InquiryDoc>("Inquiry", InquirySchema);
