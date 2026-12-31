import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
} from "mongoose";

const cartItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "product", required: true },
    quantity: { type: Number, default: 1, min: 1 },
  },
  { _id: false },
);

const userSchema = new Schema(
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
    cart: [cartItemSchema],
    wishlist: [{ type: Schema.Types.ObjectId, ref: "product" }],
  },
  { timestamps: true, strict: true },
);

export type UserDoc = InferSchemaType<typeof userSchema>;

export const User =
  (models.user as Model<UserDoc>) || model<UserDoc>("user", userSchema, "users");
