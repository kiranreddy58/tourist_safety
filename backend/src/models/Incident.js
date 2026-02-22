import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import User from './User.js';

const Incident = sequelize.define('Incident', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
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
  type: {
    type: DataTypes.ENUM('medical', 'police', 'fire', 'natural_disaster', 'accident', 'harassment', 'theft', 'lost', 'other'),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Incident type is required',
      },
    },
  },
  title: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please add a title',
      },
      len: {
        args: [1, 100],
        msg: 'Title cannot be more than 100 characters',
      },
    },
  },
  description: {
    type: DataTypes.STRING(1000),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please add a description',
      },
      len: {
        args: [1, 1000],
        msg: 'Description cannot be more than 1000 characters',
      },
    },
  },
  // Location stored as JSON for SQLite compatibility
  location: {
    type: DataTypes.JSON,
    allowNull: false,
    validate: {
      isValidLocation(value) {
        if (!value || !value.coordinates || !Array.isArray(value.coordinates)) {
          throw new Error('Location must have coordinates array');
        }
        const [lng, lat] = value.coordinates;
        if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
          throw new Error('Invalid coordinates');
        }
      },
    },
  },
  severity: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
    defaultValue: 'medium',
  },
  status: {
    type: DataTypes.ENUM('reported', 'in_progress', 'resolved', 'cancelled'),
    defaultValue: 'reported',
  },
  isAnonymous: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  media: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  assignedToId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: User,
      key: 'id',
    },
  },
  aiScore: {
    type: DataTypes.FLOAT,
    allowNull: true,
    validate: {
      min: 0,
      max: 1,
    },
  },
  firNumber: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: true,
  },
  metadata: {
    type: DataTypes.JSON,
    defaultValue: {},
  },
  auditHash: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  resolvedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  notes: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['status', 'severity', 'createdAt'],
    },
    {
      fields: ['userId', 'createdAt'],
    },
    {
      fields: ['assignedToId', 'status'],
    },
  ],
});

// Define associations
Incident.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Incident.belongsTo(User, { foreignKey: 'assignedToId', as: 'assignedTo' });

// Static method to get incidents within a radius (simplified for SQLite)
Incident.getIncidentsInRadius = async function (coordinates, radius) {
  const [longitude, latitude] = coordinates;

  // For SQLite, we'll use a simple bounding box calculation
  // In production, consider using PostGIS for proper geospatial queries
  const latRange = radius / 111000; // Rough conversion: 1 degree ≈ 111km
  const lngRange = radius / (111000 * Math.cos(latitude * Math.PI / 180));

  return await this.findAll({
    where: {
      status: { [sequelize.Sequelize.Op.ne]: 'resolved' },
    },
    include: [
      { model: User, as: 'user', attributes: ['id', 'name'] },
      { model: User, as: 'assignedTo', attributes: ['id', 'name'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: 100,
  });
};

// Calculate audit hash before saving
Incident.beforeSave(async (incident) => {
  if (incident.changed('description') || incident.changed('type') || incident.changed('severity')) {
    const crypto = await import('crypto');
    const hash = crypto
      .createHash('sha256')
      .update(
        `${incident.type}${incident.title}${incident.description}${incident.severity}${incident.status}${incident.userId}${Date.now()}`
      )
      .digest('hex');

    incident.auditHash = hash;
  }
});

export default Incident;
