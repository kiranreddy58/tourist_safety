import { DataTypes } from 'sequelize';
import bcrypt from 'bcryptjs';
import { sequelize } from '../config/db.js';

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please add a name',
      },
      len: {
        args: [1, 50],
        msg: 'Name cannot be more than 50 characters',
      },
    },
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
    validate: {
      isEmail: {
        msg: 'Please add a valid email',
      },
    },
    set(value) {
      this.setDataValue('email', value ? value.toLowerCase() : null);
    },
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
    validate: {
      is: {
        args: /^\+?[1-9]\d{1,14}$/,
        msg: 'Please add a valid phone number with country code',
      },
    },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      len: {
        args: [6, 255],
        msg: 'Password must be at least 6 characters long',
      },
    },
  },
  passportId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: {
        msg: 'Please add a passport/ID number',
      },
      len: {
        args: [3, 50],
        msg: 'Passport/ID number must be between 3 and 50 characters',
      },
    },
  },
  nationality: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  dateOfBirth: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  gender: {
    type: DataTypes.ENUM('male', 'female', 'other', 'prefer-not-to-say'),
    allowNull: true,
  },
  touristId: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
  },
  emergencyContact: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  role: {
    type: DataTypes.ENUM('tourist', 'authority', 'admin'),
    defaultValue: 'tourist',
    allowNull: false,
  },
  isVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  otp: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  otpExpire: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  consentGiven: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  consentTimestamp: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  lastActive: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('active', 'suspended', 'deactivated'),
    defaultValue: 'active',
  },
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['role', 'status'],
    },
    {
      fields: ['email'],
      unique: true,
      where: {
        email: {
          [sequelize.Sequelize.Op.ne]: null,
        },
      },
    },
    {
      fields: ['phone'],
      unique: true,
      where: {
        phone: {
          [sequelize.Sequelize.Op.ne]: null,
        },
      },
    },
    {
      fields: ['passportId'],
      unique: true,
    },
    {
      fields: ['touristId'],
      unique: true,
      where: {
        touristId: {
          [sequelize.Sequelize.Op.ne]: null,
        },
      },
    },
  ],
});

// Hash password before saving
User.beforeSave(async (user) => {
  if (user.changed('password') && user.password) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
  }
});

// Instance method to match password
User.prototype.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Instance method to generate OTP
User.prototype.getResetOtp = function () {
  // Generate 6 digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Set OTP and expiration
  this.otp = otp;
  this.otpExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  
  return otp;
};

// Virtual for full name
User.prototype.getFullName = function () {
  return this.name;
};

export default User;
