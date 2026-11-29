import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    token: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const user = mongoose.model("User", userSchema);

export { user };
