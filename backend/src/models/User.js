import mongoose from 'mongoose';

mongoose.Schema.Types.String.cast(false);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      cast: 'Name must be text',
      trim: true,
      required: [true, 'Enter your name'],
      maxlength: [60, 'Name cannot be longer than 60 characters'],
    },
    email: {
      type: String,
      cast: 'Enter a valid email address',
      trim: true,
      lowercase: true,
      required: [true, 'Enter your email address'],
      maxlength: [254, 'Enter a valid email address'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
      unique: true,
    },
    passwordHash: { type: String, required: true },
  },
  {
    timestamps: true,
    versionKey: false,
    // Only these fields ever leave the server.
    toJSON: { transform: (_doc, { _id, name, email }) => ({ id: String(_id), name, email }) },
  },
);

export const User = mongoose.model('User', userSchema);
