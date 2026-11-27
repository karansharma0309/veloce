import mongoose from "mongoose";
const userSchema = new Schema(
  {
    Name: {
      type: String,
      required: true,
    },
    Username: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    token: {
      type: String,
    },
  },
  { timestamp: true },
);
const user = mongoose.model("user", userSchema);

export { user };
