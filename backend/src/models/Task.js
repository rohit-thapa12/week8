import mongoose from 'mongoose';

// Mongoose normally turns 42 into "42" and "yes" into true. Reject wrong types instead.
mongoose.Schema.Types.String.cast(false);
mongoose.Schema.Types.Boolean.cast(false);

// JavaScript reads "2026-02-31" as March 3, so the calendar day is compared with the input.
function parseDueDate(value) {
  if (value === null || value === undefined) return value;
  const date = new Date(value);
  const day = String(value).slice(0, 10);
  const isRealDay =
    /^\d{4}-\d{2}-\d{2}(T.+)?$/.test(value) &&
    !Number.isNaN(date.getTime()) &&
    new Date(day).toISOString().startsWith(day);
  return isRealDay ? date : 'invalid';
}

const taskSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: {
      type: String,
      cast: 'Title must be text',
      trim: true,
      required: [true, 'Title is required'],
      maxlength: [100, 'Title cannot be longer than 100 characters'],
    },
    description: { type: String, cast: 'Description must be text', trim: true, default: '' },
    isCompleted: {
      type: Boolean,
      cast: 'isCompleted must be true or false',
      required: [true, 'isCompleted must be true or false'],
      default: false,
    },
    dueDate: {
      type: Date,
      cast: 'Due date must be a real date such as 2026-12-31',
      set: parseDueDate,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true, // adds "id"
      transform: (_doc, json) => {
        delete json._id;
        delete json.owner;
      },
    },
  },
);

export const Task = mongoose.model('Task', taskSchema);
