import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ownerName: {
      type: String,
      required: true,
      trim: true,
    },
    ownerContact: {
      type: String,
      required: [true, 'Owner contact number is required'],
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Property description is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Property address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      index: true,
    },
    locality: {
      type: String,
      required: [true, 'Locality is required'],
      trim: true,
      index: true,
    },
    propertyType: {
      type: String,
      enum: ['Residential', 'Commercial', 'Studio', 'Villa', 'PG / Co-living'],
      default: 'Residential',
      index: true,
    },
    adType: {
      type: String,
      enum: ['Rent', 'Lease', 'Sale'],
      default: 'Rent',
      index: true,
    },
    furnishing: {
      type: String,
      enum: ['Furnished', 'Semi-Furnished', 'Unfurnished'],
      default: 'Furnished',
    },
    bedrooms: {
      type: Number,
      default: 2,
      min: 0,
    },
    bathrooms: {
      type: Number,
      default: 2,
      min: 1,
    },
    areaSqFt: {
      type: Number,
      default: 1050,
      min: 100,
    },
    rentAmount: {
      type: Number,
      required: [true, 'Rent or property amount is required'],
      min: [1, 'Amount must be greater than 0'],
      index: true,
    },
    depositAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    virtualTourUrl: {
      type: String,
      default: '',
    },
    neighborhoodInsights: {
      transitScore: { type: Number, default: 85, min: 0, max: 100 },
      schoolRating: { type: Number, default: 4.4, min: 0, max: 5 },
      safetyScore: { type: Number, default: 88, min: 0, max: 100 },
      avgAreaRent: { type: Number, default: 25000 },
      appreciationPct: { type: Number, default: 8.5 },
      nearbyLandmarks: { type: [String], default: [] },
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['Available', 'Booked', 'Unavailable'],
      default: 'Available',
    },
    verified: {
      type: Boolean,
      default: true,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

propertySchema.index({ title: 'text', address: 'text', city: 'text', locality: 'text', description: 'text' });

const Property = mongoose.model('Property', propertySchema);
export default Property;
