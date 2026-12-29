const mongoose = require("mongoose");

const ResponseSchema = new mongoose.Schema(
  {
    author_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    author_name: { type: String, required: true },
    author_role: { type: String, enum: ["user", "lawyer", "admin"], required: true },
    message: { type: String, required: true, trim: true, minlength: 1 },
  },
  { timestamps: true }
);

const QuerySchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    lawyer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    query_id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      trim: true,
      default: "",
    },
    user_input: {
      type: String,
      required: [true, "user_input is required"],
      minlength: [10, "Query must be at least 10 characters"],
      trim: true,
    },
    detected_category: { type: String, default: "Other" },
    confidence_score: {
      type: String,
      enum: ["High", "Medium", "Low"],
      default: "Low",
    },
    urgency_level: {
      type: String,
      enum: ["high", "medium", "low"],
      default: "low",
    },
    suggested_lawyer_type: { type: String, default: "General Lawyer" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "resolved", "submitted", "analyzed", "completed"],
      default: "pending",
    },
    document_uploaded: { type: Boolean, default: false },
    advising_lawyers: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
    responses: {
      type: [ResponseSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

QuerySchema.pre("save", function (next) {
  if (!this.title && this.user_input) {
    this.title = this.user_input.slice(0, 80).trim();
  }
  next();
});

QuerySchema.index({ user_id: 1 });
QuerySchema.index({ lawyer_id: 1 });
QuerySchema.index({ status: 1 });

module.exports = mongoose.model("Query", QuerySchema);

