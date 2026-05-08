require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Budget = require('../models/Budget');
const Announcement = require('../models/Announcement');

async function seedDatabase() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB for seeding');

        // Create admin user if doesn't exist
        const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL });
        if (!adminExists) {
            const admin = new User({
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD,
                name: process.env.ADMIN_NAME,
                role: 'admin'
            });
            await admin.save();
            console.log('Admin user created');
        }

        // Create initial budget if doesn't exist
        const currentYear = new Date().getFullYear();
        const budgetExists = await Budget.findOne({ fiscalYear: currentYear.toString() });
        if (!budgetExists) {
            const budget = new Budget({
                fiscalYear: currentYear.toString(),
                totalBudget: 10000000, // 1 Crore initial budget
                allocations: [
                    { category: 'sanitation', amount: 2000000 },
                    { category: 'electrical', amount: 2000000 },
                    { category: 'road_maintenance', amount: 2500000 },
                    { category: 'water_supply', amount: 2000000 },
                    { category: 'sewage', amount: 1500000 }
                ],
                status: 'active'
            });
            await budget.save();
            console.log('Initial budget created');
        }

        // Create welcome announcement if none exist
        const announcements = await Announcement.countDocuments();
        if (announcements === 0) {
            const welcome = new Announcement({
                title: 'Welcome to Municipal Complaint System',
                type: 'general',
                content: 'We are now accepting complaints and job applications for various municipal works.',
                priority: 'high',
                status: 'published',
                createdBy: (await User.findOne({ role: 'admin' }))._id
            });
            await welcome.save();

            // Add job postings for each category
            const categories = [
                { role: 'sanitation', title: 'Sanitation Workers Needed', positions: 5 },
                { role: 'electrical', title: 'Electricians Required', positions: 3 },
                { role: 'road_maintenance', title: 'Road Work Supervisors', positions: 2 },
                { role: 'water_supply', title: 'Water Supply Technicians', positions: 4 },
                { role: 'sewage', title: 'Sewage Maintenance Staff', positions: 3 }
            ];

            for (const cat of categories) {
                const jobPost = new Announcement({
                    title: cat.title,
                    type: 'job_posting',
                    content: `We are hiring ${cat.positions} ${cat.role} workers. Experience preferred.`,
                    priority: 'medium',
                    status: 'published',
                    jobDetails: {
                        role: cat.role,
                        positions: cat.positions,
                        salary: {
                            min: 15000,
                            max: 25000
                        },
                        requirements: ['Valid ID', 'Local resident', 'Related experience']
                    },
                    createdBy: (await User.findOne({ role: 'admin' }))._id,
                    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
                });
                await jobPost.save();
            }
            console.log('Initial announcements created');
        }

        console.log('Database seeded successfully');
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
}

seedDatabase();