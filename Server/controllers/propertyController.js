import Property from '../models/Property.js';
import { logAudit } from '../utils/audit.js';

const computeFairness = (property) => {
  const avg = property.neighborhoodInsights?.avgAreaRent || property.rentAmount;
  if (!avg || property.adType === 'Sale') {
    return { label: 'Market Verified', deltaPct: 0 };
  }
  const deltaPct = Math.round(((property.rentAmount - avg) / avg) * 100);
  if (deltaPct <= -6) return { label: 'Great Deal', deltaPct };
  if (deltaPct >= 10) return { label: 'Premium', deltaPct };
  return { label: 'Fair Market', deltaPct };
};

export const getProperties = async (req, res, next) => {
  try {
    const {
      q,
      city,
      propertyType,
      adType,
      furnishing,
      minRent,
      maxRent,
      bedrooms,
      amenities,
      availableOnly,
      sort = 'newest',
    } = req.query;

    const filter = {};

    if (q && q.trim()) {
      const rx = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: rx }, { address: rx }, { city: rx }, { locality: rx }, { description: rx }];
    }

    if (city && city !== 'All') filter.city = new RegExp(`^${city.trim()}$`, 'i');
    if (propertyType && propertyType !== 'All') filter.propertyType = propertyType;
    if (adType && adType !== 'All') filter.adType = adType;
    if (furnishing && furnishing !== 'All') filter.furnishing = furnishing;
    if (availableOnly === 'true') filter.isAvailable = true;

    if (minRent || maxRent) {
      filter.rentAmount = {};
      if (minRent && Number(minRent) > 0) filter.rentAmount.$gte = Number(minRent);
      if (maxRent && Number(maxRent) > 0) filter.rentAmount.$lte = Number(maxRent);
    }

    if (bedrooms && Number(bedrooms) > 0) {
      filter.bedrooms = { $gte: Number(bedrooms) };
    }

    if (amenities && amenities.trim()) {
      const list = amenities
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);
      if (list.length > 0) {
        filter.amenities = { $all: list };
      }
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { rentAmount: 1 };
    if (sort === 'price_desc') sortObj = { rentAmount: -1 };
    if (sort === 'popular') sortObj = { viewsCount: -1 };

    const properties = await Property.find(filter).sort(sortObj).lean();
    const enriched = properties.map((p) => ({
      ...p,
      marketFairness: computeFairness(p),
    }));

    res.json({ success: true, count: enriched.length, properties: enriched });
  } catch (err) {
    next(err);
  }
};

export const getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewsCount: 1 } },
      { new: true }
    )
      .populate('ownerId', 'name email phone currentLocation')
      .lean();

    if (!property) {
      res.status(404);
      return next(new Error('Property not found'));
    }

    res.json({
      success: true,
      property: {
        ...property,
        marketFairness: computeFairness(property),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getOwnerProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ ownerId: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({
      success: true,
      count: properties.length,
      properties: properties.map((p) => ({ ...p, marketFairness: computeFairness(p) })),
    });
  } catch (err) {
    next(err);
  }
};

export const createProperty = async (req, res, next) => {
  try {
    const {
      title,
      description,
      address,
      city,
      locality,
      propertyType = 'Residential',
      adType = 'Rent',
      furnishing = 'Furnished',
      bedrooms = 2,
      bathrooms = 2,
      areaSqFt = 1100,
      rentAmount,
      depositAmount,
      ownerContact,
      amenities,
      imageUrls,
      virtualTourUrl = '',
      avgAreaRent,
    } = req.body;

    if (!title || !address || !city || !locality || !rentAmount || !ownerContact) {
      res.status(400);
      return next(new Error('Title, address, city, locality, rent amount, and owner contact are required'));
    }

    const parsedRent = Number(rentAmount);
    if (Number.isNaN(parsedRent) || parsedRent <= 0) {
      res.status(400);
      return next(new Error('Rent amount must be a positive number'));
    }

    const uploadedImages = (req.files || []).map((file) => `/uploads/${file.filename}`);
    let parsedImageUrls = [];
    if (Array.isArray(imageUrls)) {
      parsedImageUrls = imageUrls.filter(Boolean);
    } else if (typeof imageUrls === 'string' && imageUrls.trim()) {
      parsedImageUrls = imageUrls
        .split(',')
        .map((u) => u.trim())
        .filter(Boolean);
    }

    const images = [...uploadedImages, ...parsedImageUrls];
    if (images.length === 0) {
      images.push('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80');
    }

    let parsedAmenities = [];
    if (Array.isArray(amenities)) {
      parsedAmenities = amenities;
    } else if (typeof amenities === 'string' && amenities.trim()) {
      parsedAmenities = amenities
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);
    }

    const property = await Property.create({
      ownerId: req.user._id,
      ownerName: req.user.name,
      ownerContact: ownerContact.trim(),
      title: title.trim(),
      description: (description || 'Well-maintained modern rental property with verified documentation.').trim(),
      address: address.trim(),
      city: city.trim(),
      locality: locality.trim(),
      propertyType,
      adType,
      furnishing,
      bedrooms: Number(bedrooms) || 1,
      bathrooms: Number(bathrooms) || 1,
      areaSqFt: Number(areaSqFt) || 950,
      rentAmount: parsedRent,
      depositAmount: depositAmount !== undefined ? Number(depositAmount) : parsedRent * 2,
      amenities: parsedAmenities,
      images,
      virtualTourUrl: virtualTourUrl.trim(),
      neighborhoodInsights: {
        transitScore: 86,
        schoolRating: 4.5,
        safetyScore: 90,
        avgAreaRent: Number(avgAreaRent) || Math.round(parsedRent * 1.05),
        appreciationPct: 9.2,
        nearbyLandmarks: [`${locality.trim()} Metro / Transit Hub`, `${city.trim()} Tech Corridor`],
      },
      isAvailable: true,
      status: 'Available',
    });

    await logAudit({
      actor: req.user,
      action: 'PROPERTY_CREATED',
      entityType: 'Property',
      entityId: property._id,
      details: `Listed "${property.title}" in ${property.locality}, ${property.city} at ₹${property.rentAmount}`,
    });

    res.status(201).json({
      success: true,
      message: 'Property listed successfully',
      property,
    });
  } catch (err) {
    next(err);
  }
};

export const updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      res.status(404);
      return next(new Error('Property not found'));
    }

    if (req.user.role !== 'admin' && String(property.ownerId) !== String(req.user._id)) {
      res.status(403);
      return next(new Error('Not authorized to edit this property'));
    }

    const updatableFields = [
      'title',
      'description',
      'address',
      'city',
      'locality',
      'propertyType',
      'adType',
      'furnishing',
      'bedrooms',
      'bathrooms',
      'areaSqFt',
      'rentAmount',
      'depositAmount',
      'ownerContact',
      'virtualTourUrl',
      'isAvailable',
      'status',
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        property[field] = req.body[field];
      }
    }

    if (req.body.status === 'Available') property.isAvailable = true;
    if (req.body.status === 'Booked' || req.body.status === 'Unavailable') property.isAvailable = false;

    if (req.body.amenities !== undefined) {
      property.amenities = Array.isArray(req.body.amenities)
        ? req.body.amenities
        : String(req.body.amenities)
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean);
    }

    if (req.body.imageUrls !== undefined) {
      const urls = Array.isArray(req.body.imageUrls)
        ? req.body.imageUrls
        : String(req.body.imageUrls)
            .split(',')
            .map((u) => u.trim())
            .filter(Boolean);
      if (urls.length > 0) property.images = urls;
    }

    await property.save();

    await logAudit({
      actor: req.user,
      action: 'PROPERTY_UPDATED',
      entityType: 'Property',
      entityId: property._id,
      details: `Updated "${property.title}" (Status: ${property.status}, Rent: ₹${property.rentAmount})`,
    });

    res.json({ success: true, message: 'Property updated successfully', property });
  } catch (err) {
    next(err);
  }
};

export const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      res.status(404);
      return next(new Error('Property not found'));
    }

    if (req.user.role !== 'admin' && String(property.ownerId) !== String(req.user._id)) {
      res.status(403);
      return next(new Error('Not authorized to delete this property'));
    }

    const title = property.title;
    await property.deleteOne();

    await logAudit({
      actor: req.user,
      action: 'PROPERTY_DELETED',
      entityType: 'Property',
      entityId: req.params.id,
      details: `Removed property listing "${title}"`,
    });

    res.json({ success: true, message: 'Property deleted successfully' });
  } catch (err) {
    next(err);
  }
};
