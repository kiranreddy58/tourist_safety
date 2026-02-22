import asyncHandler from 'express-async-handler';
import DigitalID from '../models/DigitalID.js';
import User from '../models/User.js';
import crypto from 'crypto';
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

  // Verify the document (simulated AI verification)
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
  let digitalID = await DigitalID.findOne({ where: { userId } });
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
    await digitalID.save();
  } else {
    // Generate a new DID using the model's static method
    const did = DigitalID.generateDID(documentNumber, documentType);
    
    // Create new digital ID
    digitalID = await DigitalID.create({
      userId,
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

  // Update user's touristId reference
  await User.update({ touristId: digitalID.did }, { where: { id: userId } });

  // Simulate automated verification workflow
  setTimeout(async () => {
    try {
      const idToVerify = await DigitalID.findByPk(digitalID.id);
      if (idToVerify) {
        idToVerify.status = 'verified';
        idToVerify.verifiedAt = new Date();
        idToVerify.verifiedById = null; // System verified

        // Generate Blockchain Transaction Hash (Tamper-proof record)
        const blockData = `${idToVerify.userId}:${idToVerify.did}:${idToVerify.documentHash}:${idToVerify.verifiedAt.getTime()}`;
        idToVerify.txHash = crypto.createHash('sha256').update(blockData).digest('hex');

        await idToVerify.save();
        
        // Emit real-time update via Socket.IO
        const io = req.app.get('io');
        if (io) {
          io.to(`user:${userId}`).emit('digital_id_verified', idToVerify);
        }
        
        logger.info(`Digital ID ${idToVerify.id} verified and hashed to blockchain successfully. Hash: ${idToVerify.txHash}`);
      }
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
  const digitalID = await DigitalID.findOne({ where: { userId: req.user.id } });
  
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
  const digitalID = await DigitalID.findByPk(req.params.id, {
    include: [
      { model: User, as: 'user', attributes: ['name', 'email', 'phone'] },
      { model: User, as: 'verifiedBy', attributes: ['name', 'email'] }
    ]
  });
  
  if (!digitalID) {
    res.status(404);
    throw new Error('Digital ID not found');
  }
  
  // Only allow access to the user's own digital ID or admin/authority
  if (digitalID.userId !== req.user.id && 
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
  
  const digitalID = await DigitalID.findByPk(req.params.id);
  
  if (!digitalID) {
    res.status(404);
    throw new Error('Digital ID not found');
  }
  
  // Update status and verification info
  digitalID.status = status;
  digitalID.verifiedAt = new Date();
  digitalID.verifiedById = req.user.id;
  
  if (status === 'verified') {
    // Generate Blockchain Transaction Hash
    const blockData = `${digitalID.userId}:${digitalID.did}:${digitalID.documentHash}:${digitalID.verifiedAt.getTime()}`;
    digitalID.txHash = crypto.createHash('sha256').update(blockData).digest('hex');
  }

  if (status === 'rejected') {
    digitalID.rejectionReason = rejectionReason;
  }
  
  await digitalID.save();
  
  // Emit real-time update via Socket.IO
  const io = req.app.get('io');
  if (io) {
    io.to(`user:${digitalID.userId}`).emit('digital_id_status_updated', {
      id: digitalID.id,
      status: digitalID.status,
      verifiedAt: digitalID.verifiedAt,
      rejectionReason: digitalID.rejectionReason,
      txHash: digitalID.txHash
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
  
  const digitalID = await DigitalID.findByPk(req.params.id);
  
  if (!digitalID) {
    res.status(404);
    throw new Error('Digital ID not found');
  }
  
  // Update status
  digitalID.status = 'revoked';
  digitalID.isActive = false;
  // Note: Model doesn't have revokedAt, revokedBy, revocationReason, but we can store in metadata or add them
  digitalID.metadata = { 
    ...digitalID.metadata, 
    revokedAt: new Date(), 
    revokedBy: req.user.id,
    revocationReason: reason 
  };
  
  await digitalID.save();
  
  // Emit real-time update via Socket.IO
  const io = req.app.get('io');
  if (io) {
    io.to(`user:${digitalID.userId}`).emit('digital_id_revoked', {
      id: digitalID.id,
      revokedAt: digitalID.metadata.revokedAt,
      revocationReason: reason,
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
  const { status, documentType, page = 1, limit = 25 } = req.query;
  
  const where = {};
  if (status) where.status = status;
  if (documentType) where.documentType = documentType;

  const offset = (page - 1) * limit;
  
  const { count, rows: digitalIDs } = await DigitalID.findAndCountAll({
    where,
    include: [
      { model: User, as: 'user', attributes: ['name', 'email', 'phone'] },
      { model: User, as: 'verifiedBy', attributes: ['name', 'email'] }
    ],
    order: [['createdAt', 'DESC']],
    limit: parseInt(limit),
    offset: parseInt(offset)
  });
  
  res.status(200).json({
    success: true,
    count: digitalIDs.length,
    total: count,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    },
    data: digitalIDs,
  });
});

// @desc    Get digital ID statistics
// @route   GET /api/v1/identity/stats
// @access  Private/Admin/Authority
export const getDigitalIDStats = asyncHandler(async (req, res) => {
  // Since SQLite doesn't support complex aggregations as easily via Sequelize define models
  // We'll do some basic counts
  
  const total = await DigitalID.count();
  const verifiedCount = await DigitalID.count({ where: { status: 'verified' } });
  const pendingCount = await DigitalID.count({ where: { status: 'pending' } });
  const rejectedCount = await DigitalID.count({ where: { status: 'rejected' } });
  
  const byDocumentType = await DigitalID.findAll({
    attributes: ['documentType', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
    group: ['documentType']
  });
  
  res.status(200).json({
    success: true,
    data: {
      total,
      byStatus: [
        { status: 'verified', count: verifiedCount },
        { status: 'pending', count: pendingCount },
        { status: 'rejected', count: rejectedCount }
      ],
      byDocumentType,
    },
  });
});
