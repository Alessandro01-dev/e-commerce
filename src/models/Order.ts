import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
} from "mongoose";

const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "product", required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "user", required: true },
    items: [orderItemSchema],
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "paid", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    shippingAddress: {
      address: { type: String },
      city: { type: String },
      zipCode: { type: String },
    },
    paymentIntentId: { type: String },
  },
  { timestamps: true, strict: true },
);

export type OrderDoc = InferSchemaType<typeof orderSchema>;

export const Order =
  (models.order as Model<OrderDoc>) ||
  model<OrderDoc>("order", orderSchema, "orders");
