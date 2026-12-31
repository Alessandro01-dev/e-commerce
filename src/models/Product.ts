import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
} from "mongoose";

const productSchema = new Schema(
  {
    seller: { type: Schema.Types.ObjectId, ref: "user", required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    onSale: { type: Boolean, default: false },
    discountPrice: { type: Number, default: null },
    category: { type: String, required: true },
    brand: { type: String },
    image: { type: String, required: true },
    stock: { type: Number, default: 0, min: 0 },
    rating: {
      rate: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
  },
  { timestamps: true, strict: true },
);

export type ProductDoc = InferSchemaType<typeof productSchema>;

export const Product =
  (models.product as Model<ProductDoc>) ||
  model<ProductDoc>("product", productSchema, "products");
