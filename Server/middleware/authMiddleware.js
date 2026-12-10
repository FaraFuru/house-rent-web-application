import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401);
      return next(new Error('Not authorized — missing Bearer token'));
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      res.status(401);
      return next(new Error('Not authorized — user account no longer exists'));
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401);
    next(new Error('Not authorized — invalid or expired token'));
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      return next(new Error(`Access denied — requires role: ${roles.join(' or ')}`));
    }
    next();
  };
};

export const requireApprovedOwner = (req, res, next) => {
  if (!req.user) {
    res.status(401);
    return next(new Error('Authentication required'));
  }
  if (req.user.role === 'admin') return next();
  if (req.user.role !== 'owner') {
    res.status(403);
    return next(new Error('Only property owners can perform this action'));
  }
  if (req.user.ownerStatus !== 'granted') {
    res.status(403);
    return next(
      new Error(
        `Your owner account status is '${req.user.ownerStatus}'. Admin approval is required before managing properties.`
      )
    );
  }
  next();
};
