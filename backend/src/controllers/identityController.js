import asyncHandler from 'express-async-handler';
import DigitalID from '../models/DigitalID.js';
import User from '../models/User.js';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger.js';

// @desc    Create or update a digital ID
// @route   POST /api/v1/identity
// @access  Private
export const createOrUpdateDigitalID = asyncHandler(async (req, res) => {
  const { documentType, documentNumber, documentImage, selfieImage, metadata } = req.body;
  const userId = req.user.id;

  // Validate required fields
  if (!documentType || !documentNumber || !documentImage || !selfieImage) {
    res.status(400);
    throw new Error('Please provide all required fields: documentType, documentNumber, documentImage, selfieImage');
  }

  // Verify the document (in a real app, this would call an external verification service)
  const verificationResult = await DigitalID.verifyDocument(
    documentNumber,
    documentType,
    documentImage,
    selfieImage
  );

  if (!verificationResult.verified) {
    res.status(400);
    throw new Error('Document verification failed. Please check your documents and try again.');
  }

  // Check if user already has a digital ID
  let digitalID = await DigitalID.findOne({ user: userId });
  let isNew = false;

  // Calculate expiration date (1 year from now)
  const expiresAt = new Date();
  expiresAt.setFullYear(expiresAt.getFullYear() + 1);

  if (digitalID) {
    // Update existing digital ID
    digitalID.documentType = documentType;
    digitalID.documentNumber = documentNumber;
    digitalID.documentImage = documentImage;
    digitalID.selfieImage = selfieImage;
    digitalID.metadata = { ...digitalID.metadata, ...metadata };
    digitalID.status = 'pending'; // Reset status to pending for re-verification
    digitalID.expiresAt = expiresAt;
    digitalID.isActive = true;
  } else {
    // Generate a new DID
    const did = `did:touristsafety:${uuidv4()}`;
    
    // Create new digital ID
    digitalID = new DigitalID({
      user: userId,
      did,
      documentType,
      documentNumber,
      documentImage,
      selfieImage,
      metadata,
      expiresAt,
      status: 'pending',
      isActive: true,
    });
    isNew = true;
  }

  // Save the digital ID
  await digitalID.save();

  // Update user's digital ID reference
  await User.findByIdAndUpdate(userId, { digitalId: digitalID._id });

  // In a real app, you would trigger verification workflow (manual or automated)
  // For this example, we'll auto-approve with a simulated delay
  setTimeout(async () => {
    try {
      digitalID.status = 'verified';
      digitalID.verifiedAt = new Date();
      digitalID.verifiedBy = 'system'; // In a real app, this would be an admin user ID
      await digitalID.save();
      
      // Emit real-time update via Socket.IO
      if (req.app.get('io')) {
        req.app.get('io').to(`user_${userId}`).emit('digital_id_verified', digitalID);
      }
      
      logger.info(`Digital ID ${digitalID._id} verified successfully`);
    } catch (error) {
      logger.error(`Error verifying digital ID: ${error.message}`);
    }
  }, 5000); // Simulate 5 second verification delay

  res.status(isNew ? 201 : 200).json({
    success: true,
    data: digitalID,
    message: isNew ? 'Digital ID created successfully' : 'Digital ID updated successfully',
  });
});

// @desc    Get current user's digital ID
// @route   GET /api/v1/identity/me
// @access  Private
export const getMyDigitalID = asyncHandler(async (req, res) => {
  const digitalID = await DigitalID.findOne({ user: req.user.id });
  
  if (!digitalID) {
    res.status(404);
    throw new Error('No digital ID found for this user');
  }
  
  res.status(200).json({
    success: true,
    data: digitalID,
  });
});

// @desc    Get digital ID by ID (admin/authority only)
// @route   GET /api/v1/identity/:id
// @access  Private/Admin/Authority
export const getDigitalID = asyncHandler(async (req, res) => {
  const digitalID = await DigitalID.findById(req.params.id)
    .populate('user', 'name email phone')
    .populate('verifiedBy', 'name email');
  
  if (!digitalID) {
    res.status(404);
    throw new Error('Digital ID not found');
  }
  
  // Only allow access to the user's own digital ID or admin/authority
  if (digitalID.user._id.toString() !== req.user.id && 
      !['admin', 'authority'].includes(req.user.role)) {
    res.status(401);
    throw new Error('Not authorized to access this digital ID');
  }
  
  res.status(200).json({
    success: true,
    data: digitalID,
  });
});

// @desc    Verify digital ID (admin/authority only)
// @route   PUT /api/v1/identity/:id/verify
// @access  Private/Admin/Authority
export const verifyDigitalID = asyncHandler(async (req, res) => {
  const { status, rejectionReason } = req.body;
  
  if (!['verified', 'rejected'].includes(status)) {
    res.status(400);
    throw new Error('Status must be either "verified" or "rejected"');
  }
  
  if (status === 'rejected' && !rejectionReason) {
    res.status(400);
    throw new Error('Please provide a reason for rejection');
  }
  
  const digitalID = await DigitalID.findById(req.params.id);
  
  if (!digitalID) {
    res.status(404);
    throw new Error('Digital ID not found');
  }
  
  // Update status and verification info
  digitalID.status = status;
  digitalID.verifiedAt = new Date();
  digitalID.verifiedBy = req.user.id;
  
  if (status === 'rejected') {
    digitalID.rejectionReason = rejectionReason;
  }
  
  await digitalID.save();
  
  // Emit real-time update via Socket.IO
  if (req.app.get('io')) {
    req.app.get('io').to(`user_${digitalID.user}`).emit('digital_id_status_updated', {
      id: digitalID._id,
      status: digitalID.status,
      verifiedAt: digitalID.verifiedAt,
      rejectionReason: digitalID.rejectionReason,
    });
  }
  
  res.status(200).json({
    success: true,
    data: digitalID,
    message: `Digital ID ${status === 'verified' ? 'verified' : 'rejected'} successfully`,
  });
});

// @desc    Revoke digital ID (admin only)
// @route   PUT /api/v1/identity/:id/revoke
// @access  Private/Admin
export const revokeDigitalID = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  
  const digitalID = await DigitalID.findById(req.params.id);
  
  if (!digitalID) {
    res.status(404);
    throw new Error('Digital ID not found');
  }
  
  // Update status
  digitalID.status = 'revoked';
  digitalID.isActive = false;
  digitalID.revokedAt = new Date();
  digitalID.revokedBy = req.user.id;
  digitalID.revocationReason = reason;
  
  await digitalID.save();
  
  // Emit real-time update via Socket.IO
  if (req.app.get('io')) {
    req.app.get('io').to(`user_${digitalID.user}`).emit('digital_id_revoked', {
      id: digitalID._id,
      revokedAt: digitalID.revokedAt,
      revocationReason: digitalID.revocationReason,
    });
  }
  
  res.status(200).json({
    success: true,
    data: digitalID,
    message: 'Digital ID revoked successfully',
  });
});

// @desc    Get all digital IDs (admin/authority only)
// @route   GET /api/v1/identity
// @access  Private/Admin/Authority
export const getDigitalIDs = asyncHandler(async (req, res) => {
  // Copy req.query
  const reqQuery = { ...req.query };
  
  // Fields to exclude
  const removeFields = ['select', 'sort', 'page', 'limit'];
  
  // Loop over removeFields and delete them from reqQuery
  removeFields.forEach(param => delete reqQuery[param]);
  
  // Create query string
  let queryStr = JSON.stringify(reqQuery);
  
  // Create operators ($gt, $gte, etc)
  queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
  
  // Finding resource
  let query = DigitalID.find(JSON.parse(queryStr))
    .populate('user', 'name email phone')
    .populate('verifiedBy', 'name email');
  
  // Select Fields
  if (req.query.select) {
    const fields = req.query.select.split(',').join(' ');
    query = query.select(fields);
  }
  
  // Sort
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }
  
  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 25;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await DigitalID.countDocuments(JSON.parse(queryStr));
  
  query = query.skip(startIndex).limit(limit);
  
  // Executing query
  const digitalIDs = await query;
  
  // Pagination result
  const pagination = {};
  
  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit,
    };
  }
  
  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit,
    };
  }
  
  res.status(200).json({
    success: true,
    count: digitalIDs.length,
    pagination,
    data: digitalIDs,
  });
});

// @desc    Get digital ID statistics
// @route   GET /api/v1/identity/stats
// @access  Private/Admin/Authority
export const getDigitalIDStats = asyncHandler(async (req, res) => {
  const stats = await DigitalID.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$count' },
        statuses: { $push: { status: '$_id', count: '$count' } },
      },
    },
  ]);
  
  // Get digital IDs by document type
  const byDocumentType = await DigitalID.aggregate([
    {
      $group: {
        _id: '$documentType',
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);
  
  // Get verification activity over time
  const verificationActivity = await DigitalID.aggregate([
    {
      $match: {
        verifiedAt: { $exists: true },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$verifiedAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $limit: 30 }, // Last 30 days
  ]);
  
  res.status(200).json({
    success: true,
    data: {
      total: stats[0]?.total || 0,
      byStatus: stats[0]?.statuses || [],
      byDocumentType,
      verificationActivity,
    },
  });
});
