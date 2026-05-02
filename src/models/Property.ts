import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const PropertySchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    location: { type: String, required: true, trim: true },
    listingType: { type: String, enum: ["BUY", "RENT"], required: true },
    category: {
      type: String,
      enum: ["FLAT", "HOUSE", "PLOT", "COMMERCIAL", "PG"],
      required: true,
    },
    images: [{ type: String }],
    amenities: [{ type: String }],
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
    },
    bedrooms: { type: Number, default: null },
    bathrooms: { type: Number, default: null },
    areaSqft: { type: Number, default: null },
  },
  { timestamps: true }
);

PropertySchema.index({ status: 1, listingType: 1, location: 1, price: 1 });

export type PropertyDoc = InferSchemaType<typeof PropertySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Property: Model<PropertyDoc> =
  mongoose.models?.Property ?? mongoose.model<PropertyDoc>("Property", PropertySchema);
