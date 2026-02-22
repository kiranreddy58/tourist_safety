import { sequelize, connectDB } from './db.js';
import User from '../models/User.js';
import GeoFence from '../models/GeoFence.js';
import logger from '../utils/logger.js';
import dotenv from 'dotenv';

dotenv.config();

const seedData = async () => {
    try {
        // Force sync database
        process.env.DB_SYNC_FORCE = 'true';
        await connectDB();

        logger.info('Seeding database...');

        // Create Admin User
        const admin = await User.create({
            name: 'System Admin',
            email: 'admin@touristsafety.com',
            password: 'password123',
            passportId: 'ADMIN-001',
            role: 'admin',
            status: 'active',
            isVerified: true
        });
        logger.info('Admin user created');

        // Create Authority User
        const police = await User.create({
            name: 'Police Station - Central',
            email: 'police@city.gov',
            password: 'password123',
            passportId: 'POLICE-HQ',
            role: 'authority',
            status: 'active',
            isVerified: true
        });
        logger.info('Authority user created');

        // Create Sample GeoFences
        await GeoFence.bulkCreate([
            {
                name: 'Safe Zone - Connaught Place',
                description: 'Highly monitored area with 24/7 patrol.',
                geometry: {
                    type: 'Polygon',
                    coordinates: [[[77.21, 28.62], [77.23, 28.62], [77.23, 28.64], [77.21, 28.64], [77.21, 28.62]]]
                },
                fenceType: 'safe_zone',
                sensitivityLevel: 'low',
                isActive: true,
                createdById: admin.id
            },
            {
                name: 'Restricted - Government Complex',
                description: 'Authorized personnel only. No photography.',
                geometry: {
                    type: 'Polygon',
                    coordinates: [[[77.20, 28.60], [77.21, 28.60], [77.21, 28.61], [77.20, 28.61], [77.20, 28.60]]]
                },
                fenceType: 'restricted_area',
                sensitivityLevel: 'high',
                isActive: true,
                createdById: admin.id
            }
        ]);
        logger.info('Sample geofences created');

        logger.info('Database seeding completed successfully');
        process.exit(0);
    } catch (error) {
        logger.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedData();
