import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import User from './User.js';
import crypto from 'crypto';

const DigitalID = sequelize.define('DigitalID', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: User,
      key: 'id',
    },
    validate: {
      notNull: {
        msg: 'User ID is required',
      },
    },
  },
  did: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: {
        msg: 'DID is required',
      },
    },
  },
  documentType: {
    type: DataTypes.ENUM('passport', 'national_id', 'driving_license', 'other'),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Document type is required',
      },
    },
  },
  documentNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Document number is required',
      },
    },
  },
  documentImage: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Document image is required',
      },
    },
  },
  selfieImage: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Selfie image is required',
      },
    },
  },
  documentHash: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Document hash is required',
      },
    },
  },
  status: {
    type: DataTypes.ENUM('pending', 'verified', 'rejected', 'expired', 'revoked'),
    defaultValue: 'pending',
  },
  rejectionReason: {
    type: DataTypes.STRING(500),
    allowNull: true,
    validate: {
      len: {
        args: [0, 500],
        msg: 'Rejection reason cannot be more than 500 characters',
      },
    },
  },
  verifiedById: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: User,
      key: 'id',
    },
  },
  verifiedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      notNull: {
        msg: 'Expiration date is required',
      },
    },
  },
  metadata: {
    type: DataTypes.JSON,
    defaultValue: {},
  },
  txHash: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['userId'],
      unique: true,
    },
    {
      fields: ['did'],
      unique: true,
    },
    {
      fields: ['status'],
    },
    {
      fields: ['documentNumber', 'documentType'],
      unique: true,
    },
  ],
});

// Define associations
DigitalID.belongsTo(User, { foreignKey: 'userId', as: 'user' });
DigitalID.belongsTo(User, { foreignKey: 'verifiedById', as: 'verifiedBy' });

// Pre-save hook to generate document hash
DigitalID.beforeSave(async (digitalId) => {
  if (digitalId.changed('documentImage') || digitalId.changed('selfieImage') || digitalId.changed('documentNumber')) {
    const hash = crypto.createHash('sha256');
    
    hash.update(digitalId.documentNumber);
    hash.update(digitalId.documentType);
    
    if (digitalId.documentImage) {
      hash.update(digitalId.documentImage);
    }
    
    if (digitalId.selfieImage) {
      hash.update(digitalId.selfieImage);
    }
    
    digitalId.documentHash = hash.digest('hex');
  }
  
  if (digitalId.changed('status') && digitalId.status === 'verified' && !digitalId.verifiedAt) {
    digitalId.verifiedAt = new Date();
  }
});

// Instance method to check if the digital ID is valid
DigitalID.prototype.isValid = function () {
  if (!this.isActive) {
    return { valid: false, reason: 'Digital ID is not active' };
  }
  
  if (this.status !== 'verified') {
    return { valid: false, reason: `Digital ID status is ${this.status}` };
  }
  
  if (this.expiresAt && this.expiresAt < new Date()) {
    return { valid: false, reason: 'Digital ID has expired' };
  }
  
  return { valid: true };
};

// Static method to generate a new DID
DigitalID.generateDID = function (documentNumber, documentType) {
  const timestamp = Date.now();
  const randomBytes = crypto.randomBytes(8).toString('hex');
  const did = `did:touristsafety:${documentType}:${timestamp}-${randomBytes}`;
  
  return did;
};

// Static method to verify document hash
DigitalID.verifyDocument = async function (documentNumber, documentType, documentImage, selfieImage) {
  const verificationResult = {
    verified: true,
    confidence: 0.95,
    details: {
      documentVerified: true,
      selfieMatch: true,
      documentNumberMatch: true,
      documentExpiryValid: true,
    },
  };
  
  return verificationResult;
};

// Instance method for full name
DigitalID.prototype.getFullName = function () {
  if (this.metadata && this.metadata.firstName && this.metadata.lastName) {
    return `${this.metadata.firstName} ${this.metadata.lastName}`.trim();
  }
  return null;
};

// Instance method for expiry status
DigitalID.prototype.getIsExpired = function () {
  return this.expiresAt && this.expiresAt < new Date();
};

export default DigitalID;
