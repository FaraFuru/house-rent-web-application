import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { logAudit } from '../utils/audit.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  ownerStatus: user.ownerStatus,
  currentLocation: user.currentLocation,
  avatar: user.avatar,
  savedProperties: user.savedProperties || [],
  savedSearches: user.savedSearches || [],
  createdAt: user.createdAt,
});

export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone = '', role = 'renter', currentLocation = 'Bengaluru' } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      return next(new Error('Name, email, and password are required'));
    }

    const normalizedRole = ['renter', 'owner'].includes(role) ? role : 'renter';
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      res.status(409);
      return next(new Error('An account with this email already exists'));
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone.trim(),
      role: normalizedRole,
      ownerStatus: normalizedRole === 'owner' ? 'pending' : 'n/a',
      currentLocation: currentLocation.trim() || 'Bengaluru',
    });

    await logAudit({
      actor: user,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user._id,
      details: `Registered new ${normalizedRole} account (${user.email})`,
    });

    res.status(201).json({
      success: true,
      message:
        normalizedRole === 'owner'
          ? 'Owner account created. Awaiting Admin approval to publish listings.'
          : 'Registration successful! Welcome to HouseHunt.',
      token: signToken(user._id),
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400);
      return next(new Error('Email and password are required'));
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token: signToken(user._id),
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) {
      res.status(400);
      return next(new Error('Email and new password are required'));
    }
    if (newPassword.length < 6) {
      res.status(400);
      return next(new Error('New password must be at least 6 characters'));
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      res.status(404);
      return next(new Error('No account found with that email address'));
    }

    user.password = newPassword;
    await user.save();

    await logAudit({
      actor: user,
      action: 'PASSWORD_RESET',
      entityType: 'User',
      entityId: user._id,
      details: `Password updated for ${user.email}`,
    });

    res.json({
      success: true,
      message: 'Password updated successfully. You can now sign in with your new credentials.',
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('savedProperties');
    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, currentLocation } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }
    if (name && name.trim().length >= 2) user.name = name.trim();
    if (typeof phone === 'string') user.phone = phone.trim();
    if (typeof currentLocation === 'string' && currentLocation.trim()) {
      user.currentLocation = currentLocation.trim();
    }
    await user.save();
    res.json({ success: true, message: 'Profile updated', user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

export const toggleSavedProperty = async (req, res, next) => {
  try {
    const { propertyId } = req.params;
    const user = await User.findById(req.user._id);
    const exists = user.savedProperties.some((id) => String(id) === String(propertyId));

    if (exists) {
      user.savedProperties = user.savedProperties.filter((id) => String(id) !== String(propertyId));
    } else {
      user.savedProperties.push(propertyId);
    }

    await user.save();
    res.json({
      success: true,
      saved: !exists,
      savedProperties: user.savedProperties,
    });
  } catch (err) {
    next(err);
  }
};

export const saveSearch = async (req, res, next) => {
  try {
    const { name, location, propertyType, adType, furnishing, maxRent, bedrooms, amenities } = req.body;
    if (!name || !name.trim()) {
      res.status(400);
      return next(new Error('Search name is required'));
    }
    const user = await User.findById(req.user._id);
    user.savedSearches.unshift({
      name: name.trim(),
      location: location || '',
      propertyType: propertyType || 'All',
      adType: adType || 'All',
      furnishing: furnishing || 'All',
      maxRent: Number(maxRent) || 0,
      bedrooms: Number(bedrooms) || 0,
      amenities: Array.isArray(amenities) ? amenities : [],
    });
    if (user.savedSearches.length > 10) {
      user.savedSearches = user.savedSearches.slice(0, 10);
    }
    await user.save();
    res.status(201).json({ success: true, savedSearches: user.savedSearches });
  } catch (err) {
    next(err);
  }
};

export const deleteSavedSearch = async (req, res, next) => {
  try {
    const { searchId } = req.params;
    const user = await User.findById(req.user._id);
    user.savedSearches = user.savedSearches.filter((s) => String(s._id) !== String(searchId));
    await user.save();
    res.json({ success: true, savedSearches: user.savedSearches });
  } catch (err) {
    next(err);
  }
};
