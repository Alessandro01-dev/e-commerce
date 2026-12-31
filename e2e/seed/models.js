const mongoose = require("mongoose");

const { Schema } = mongoose;

const CartItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "product", required: true },
    quantity: { type: Number, default: 1, min: 1 },
  },
  { _id: false },
);

const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    surname: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    dob: { type: Date },
    avatar: { type: String },
    isSeller: { type: Boolean, default: false },
    cart: [CartItemSchema],
    wishlist: [{ type: Schema.Types.ObjectId, ref: "product" }],
  },
  { timestamps: true, strict: true },
);

const ProductSchema = new Schema(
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

const OrderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "product", required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const OrderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "user", required: true },
    items: [OrderItemSchema],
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

const ReviewSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "user", required: true },
    product: { type: Schema.Types.ObjectId, ref: "product", required: true },
    comment: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
  },
  { timestamps: true, strict: true },
);

ReviewSchema.index({ user: 1, product: 1 }, { unique: true });

module.exports = {
  User: mongoose.model("user", UserSchema, "users"),
  Product: mongoose.model("product", ProductSchema, "products"),
  Order: mongoose.model("order", OrderSchema, "orders"),
  Review: mongoose.model("review", ReviewSchema, "reviews"),
};
