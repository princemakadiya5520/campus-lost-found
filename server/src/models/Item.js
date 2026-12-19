import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: [true, 'Item name is required.'],
      trim: true,
      minlength: [2, 'Item name must be at least 2 characters long.'],
      maxlength: [100, 'Item name cannot exceed 100 characters.'],
    },
    description: {
      type: String,
      required: [true, 'Description is required.'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters long.'],
      maxlength: [1000, 'Description cannot exceed 1000 characters.'],
    },
    location: {
      type: String,
      required: [true, 'Location is required.'],
      trim: true,
      minlength: [2, 'Location must be at least 2 characters long.'],
      maxlength: [120, 'Location cannot exceed 120 characters.'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required.'],
      validate: {
        validator(value) {
          if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
            return false;
          }
          // Allow a 24-hour buffer to avoid rejecting "today" across timezones
          const maxDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
          return value <= maxDate;
        },
        message: 'Date must be valid and cannot be in the future.',
      },
    },
    type: {
      type: String,
      required: [true, 'Report type is required.'],
      enum: {
        values: ['lost', 'found'],
        message: 'Report type must be either "lost" or "found".',
      },
      lowercase: true,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reporterName: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
    },
  }
);

itemSchema.index({ itemName: 1 });
itemSchema.index({ type: 1, date: -1, createdAt: -1 });

const Item = mongoose.model('Item', itemSchema);

export default Item;
