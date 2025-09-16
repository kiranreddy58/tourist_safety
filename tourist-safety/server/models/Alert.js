const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  // Alert Identification
  alertId: {
    type: String,
    unique: true,
    required: true
  },
  
  // Alert Type and Severity
  type: {
    type: String,
    enum: [
      'SOS', 'MEDICAL_EMERGENCY', 'SECURITY_THREAT', 'NATURAL_DISASTER',
      'TRAFFIC_ACCIDENT', 'LOST_TOURIST', 'WEATHER_WARNING', 'AREA_RESTRICTION',
      'CRIME_ALERT', 'HEALTH_ADVISORY', 'GENERAL_WARNING'
    ],
    required: [true, 'Alert type is required']
  },
  
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    required: [true, 'Alert severity is required']
  },
  
  // User Information
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: function() {
      return ['SOS', 'MEDICAL_EMERGENCY', 'LOST_TOURIST'].includes(this.type);
    }
  },
  
  // Location Information
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: [true, 'Location coordinates are required'],
      index: '2dsphere'
    },
    address: String,
    city: String,
    state: String,
    country: String,
    landmark: String
  },
  
  // Alert Content
  title: {
    type: String,
    required: [true, 'Alert title is required'],
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  
  description: {
    type: String,
    required: [true, 'Alert description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  
  // Media Attachments
  media: [{
    type: {
      type: String,
      enum: ['image', 'video', 'audio'],
      required: true
    },
    url: {
      type: String,
      required: true
    },
    filename: String,
    size: Number,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Alert Status and Response
  status: {
    type: String,
    enum: ['ACTIVE', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED'],
    default: 'ACTIVE'
  },
  
  priority: {
    type: Number,
    min: 1,
    max: 10,
    default: 5
  },
  
  // Response Information
  responders: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['POLICE', 'MEDICAL', 'FIRE', 'RESCUE', 'SECURITY', 'GUIDE']
    },
    acknowledgedAt: {
      type: Date,
      default: Date.now
    },
    estimatedArrival: Date,
    status: {
      type: String,
      enum: ['ASSIGNED', 'EN_ROUTE', 'ON_SCENE', 'COMPLETED'],
      default: 'ASSIGNED'
    }
  }],
  
  // Timeline
  timeline: [{
    action: {
      type: String,
      required: true
    },
    description: String,
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Affected Area
  affectedRadius: {
    type: Number, // in meters
    default: 1000
  },
  
  // Notification Settings
  notificationsSent: [{
    type: {
      type: String,
      enum: ['EMAIL', 'SMS', 'PUSH', 'BROADCAST']
    },
    recipients: [String],
    sentAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['SENT', 'DELIVERED', 'FAILED'],
      default: 'SENT'
    }
  }],
  
  // Resolution
  resolvedAt: Date,
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolutionNotes: String,
  
  // Metadata
  source: {
    type: String,
    enum: ['USER_REPORT', 'SYSTEM_GENERATED', 'AUTHORITY_ISSUED', 'SENSOR_DATA'],
    default: 'USER_REPORT'
  },
  
  isPublic: {
    type: Boolean,
    default: true
  },
  
  tags: [String],
  
  // Analytics
  viewCount: {
    type: Number,
    default: 0
  },
  
  responseTime: Number, // in seconds
  
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
alertSchema.index({ 'location.coordinates': '2dsphere' });
alertSchema.index({ type: 1, status: 1 });
alertSchema.index({ severity: 1, createdAt: -1 });
alertSchema.index({ userId: 1, createdAt: -1 });
alertSchema.index({ status: 1, createdAt: -1 });

// Pre-save middleware to generate alert ID
alertSchema.pre('save', function(next) {
  if (!this.alertId) {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const time = new Date().toTimeString().slice(0, 8).replace(/:/g, '');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.alertId = `ALERT-${date}-${time}-${random}`;
  }
  next();
});

// Pre-save middleware to add timeline entry
alertSchema.pre('save', function(next) {
  if (this.isNew) {
    this.timeline.push({
      action: 'ALERT_CREATED',
      description: `${this.type} alert created with ${this.severity} severity`,
      performedBy: this.userId
    });
  }
  next();
});

// Virtual for age of alert
alertSchema.virtual('age').get(function() {
  return Date.now() - this.createdAt.getTime();
});

// Virtual for human readable age
alertSchema.virtual('ageFormatted').get(function() {
  const minutes = Math.floor(this.age / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
});

// Instance method to add timeline entry
alertSchema.methods.addTimelineEntry = function(action, description, performedBy) {
  this.timeline.push({
    action,
    description,
    performedBy,
    timestamp: new Date()
  });
  return this.save();
};

// Instance method to assign responder
alertSchema.methods.assignResponder = function(userId, role) {
  const existingResponder = this.responders.find(r => r.userId.toString() === userId.toString());
  
  if (!existingResponder) {
    this.responders.push({
      userId,
      role,
      acknowledgedAt: new Date(),
      status: 'ASSIGNED'
    });
    
    this.addTimelineEntry(
      'RESPONDER_ASSIGNED',
      `${role} responder assigned to alert`,
      userId
    );
  }
  
  return this.save();
};

// Instance method to update responder status
alertSchema.methods.updateResponderStatus = function(userId, status, estimatedArrival = null) {
  const responder = this.responders.find(r => r.userId.toString() === userId.toString());
  
  if (responder) {
    responder.status = status;
    if (estimatedArrival) {
      responder.estimatedArrival = estimatedArrival;
    }
    
    this.addTimelineEntry(
      'RESPONDER_STATUS_UPDATED',
      `Responder status updated to ${status}`,
      userId
    );
  }
  
  return this.save();
};

// Static method to find nearby alerts
alertSchema.statics.findNearby = function(coordinates, maxDistance = 10000, activeOnly = true) {
  const query = {
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coordinates
        },
        $maxDistance: maxDistance
      }
    }
  };
  
  if (activeOnly) {
    query.status = { $in: ['ACTIVE', 'ACKNOWLEDGED', 'IN_PROGRESS'] };
  }
  
  return this.find(query).populate('userId', 'name touristId phone');
};

// Static method to get active alerts by type
alertSchema.statics.getActiveByType = function(type) {
  return this.find({
    type,
    status: { $in: ['ACTIVE', 'ACKNOWLEDGED', 'IN_PROGRESS'] }
  }).populate('userId', 'name touristId phone');
};

// Static method to get critical alerts
alertSchema.statics.getCriticalAlerts = function() {
  return this.find({
    severity: 'CRITICAL',
    status: { $in: ['ACTIVE', 'ACKNOWLEDGED', 'IN_PROGRESS'] }
  }).populate('userId', 'name touristId phone').sort({ createdAt: -1 });
};

module.exports = mongoose.model('Alert', alertSchema);
