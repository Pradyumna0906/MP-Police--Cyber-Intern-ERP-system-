const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mp-police-erp';

const adminSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: 'super_admin' },
  department: { type: String, default: 'Cyber Headquarters' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const bcrypt = require('bcryptjs');

adminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

const Admin = mongoose.model('Admin', adminSchema);

const seedAdmin = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const existingAdmin = await Admin.findOne({ role: 'super_admin' });
    if (existingAdmin) {
      console.log('Super admin already exists:');
      console.log(`  Email: ${existingAdmin.email}`);
      console.log('  Skipping seed.');
      process.exit(0);
    }

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@mpcyberpolice.gov.in';
    const adminPassword = process.env.ADMIN_PASSWORD || 'CyberHQ@2026!Secure';

    const admin = await Admin.create({
      name: 'Cyber HQ Administrator',
      email: adminEmail,
      password: adminPassword,
      role: 'super_admin',
      department: 'Cyber Headquarters, MP Police',
    });

    console.log('Super Admin created successfully:');
    console.log(`  Name: ${admin.name}`);
    console.log(`  Email: ${admin.email}`);
    console.log(`  Role: ${admin.role}`);
    console.log(`  Password: ${adminPassword}`);
    console.log('\nIMPORTANT: Change this password immediately after first login!');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedAdmin();
