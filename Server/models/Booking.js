import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tenantName: {
      type: String,
      required: [true, 'Tenant name is required'],
      trim: true,
    },
    tenantEmail: {
      type: String,
      required: true,
      trim: true,
    },
    tenantPhone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    bookingType: {
      type: String,
      enum: ['Rental Booking', 'Site Visit', 'Video Tour'],
      default: 'Rental Booking',
    },
    moveInDate: {
      type: Date,
      required: [true, 'Preferred move-in or visit date is required'],
    },
    leaseMonths: {
      type: Number,
      default: 11,
      min: 1,
      max: 60,
    },
    monthlyRent: {
      type: Number,
      required: true,
      min: 0,
    },
    depositAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalInitialPayment: {
      type: Number,
      required: true,
      min: 0,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'booked', 'completed', 'cancelled', 'rejected'],
      default: 'pending',
      index: true,
    },
    agreementSigned: {
      type: Boolean,
      default: false,
    },
    agreementCode: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
