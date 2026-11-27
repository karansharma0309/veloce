import mongoose from "mongoose";
const meetingSchema = new Schema(
  {
    user_id: {
      type: String,
    },
    meetingCode: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamp: true },
);
const Meeting = mongoose.model("Meeting", meetingSchema);

export { Meeting };
