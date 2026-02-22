import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import User from './User.js';

const GeoFence = sequelize.define('GeoFence', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please add a name for the geofence',
      },
      len: {
        args: [1, 100],
        msg: 'Name cannot be more than 100 characters',
      },
    },
  },
  description: {
    type: DataTypes.STRING(500),
    allowNull: true,
    validate: {
      len: {
        args: [0, 500],
        msg: 'Description cannot be more than 500 characters',
      },
    },
  },
  // Simplified geometry storage as JSON for SQLite
  geometry: {
    type: DataTypes.JSON,
    allowNull: false,
    validate: {
      isValidGeometry(value) {
        if (!value || !value.type || !value.coordinates) {
          throw new Error('Geometry must have type and coordinates');
        }
        if (!['Polygon', 'MultiPolygon'].includes(value.type)) {
          throw new Error('Geometry type must be Polygon or MultiPolygon');
        }
      },
    },
  },
  fenceType: {
    type: DataTypes.ENUM('safe_zone', 'restricted_area', 'high_risk', 'restricted_zone', 'tourist_spot', 'emergency_service', 'other'),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please specify the type of geofence',
      },
    },
  },
  sensitivityLevel: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
    defaultValue: 'low',
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  metadata: {
    type: DataTypes.JSON,
    defaultValue: {},
  },
  createdById: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  updatedById: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: User,
      key: 'id',
    },
  },
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['fenceType', 'isActive'],
    },
    {
      fields: ['createdById'],
    },
  ],
});

// Define associations
GeoFence.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });
GeoFence.belongsTo(User, { foreignKey: 'updatedById', as: 'updatedBy' });

// Static method to get geofences that contain a point (simplified for SQLite)
GeoFence.findContaining = async function (coordinates) {
  // For SQLite, we'll return all active geofences and let the application handle point-in-polygon checks
  return await this.findAll({
    where: {
      isActive: true,
    },
    include: [
      { model: User, as: 'createdBy', attributes: ['id', 'name'] },
    ],
  });
};

// Static method to get geofences within a radius (simplified for SQLite)
GeoFence.findNearby = async function (coordinates, maxDistance = 5000) {
  // For SQLite, return all active geofences
  return await this.findAll({
    where: {
      isActive: true,
    },
    include: [
      { model: User, as: 'createdBy', attributes: ['id', 'name'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: 20,
  });
};

export default GeoFence;
