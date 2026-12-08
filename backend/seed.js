require('dotenv').config();
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');
const Parcel = require('./models/Parcel');
const { calculateCharge } = require('./utils/charge');

const SEED_HUBS = [
  {
    name: 'Changa Central Hub',
    city: 'Anand',
    pincode: '388421',
    isOperational: true,
  },
  {
    name: 'Ahmedabad West Hub',
    city: 'Ahmedabad',
    pincode: '380015',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat Maintenance Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: false,
  },
  {
    name: 'Rajkot Saurashtra Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: true,
  },
  {
    name: 'Gandhinagar Capital Hub',
    city: 'Gandhinagar',
    pincode: '382010',
    isOperational: true,
  },
  {
    name: 'Bharuch Industrial Hub',
    city: 'Bharuch',
    pincode: '392001',
    isOperational: true,
  },
  {
    name: 'Mumbai Western Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'Bhavnagar Coastal Hub',
    city: 'Bhavnagar',
    pincode: '364001',
    isOperational: false,
  },
];

async function seed() {
  await connectDB();

  let newHubsCount = 0;
  for (const hubData of SEED_HUBS) {
    const existing = await Hub.findOne({ name: hubData.name });
    if (!existing) {
      await Hub.create(hubData);
      newHubsCount += 1;
    }
  }

  const hubs = await Hub.find().sort({ name: 1 });
  console.log(`Inserted ${newHubsCount} new hubs (total hubs in DB: ${hubs.length}).`);

  const operationalHubs = hubs.filter((h) => h.isOperational);

  const agentEmail = 'agent@swiftparcel.in';
  let agent = await Customer.findOne({ email: agentEmail });
  if (!agent) {
    const hashedPassword = await bcrypt.hash('Agent@123', 10);
    agent = await Customer.create({
      name: 'SwiftParcel Agent',
      email: agentEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'agent',
    });
    console.log('Seeded agent account: agent@swiftparcel.in / Agent@123');
  } else {
    console.log('Agent account already exists.');
  }

  const customerEmail = 'customer@swiftparcel.in';
  let customer = await Customer.findOne({ email: customerEmail });
  if (!customer) {
    const hashedPassword = await bcrypt.hash('Customer@123', 10);
    customer = await Customer.create({
      name: 'Aarav Patel',
      email: customerEmail,
      password: hashedPassword,
      phone: '9898012345',
      role: 'customer',
    });
    console.log('Seeded customer account: customer@swiftparcel.in / Customer@123');
  } else {
    console.log('Customer account already exists.');
  }

  const sampleParcels = [
    {
      trackingId: 'SP2026SEED101',
      originHubId: operationalHubs[0]._id,
      destinationCity: 'Mumbai',
      weightKg: 2,
      serviceType: 'express',
      status: 'booked',
    },
    {
      trackingId: 'SP2026SEED102',
      originHubId: operationalHubs[1 % operationalHubs.length]._id,
      destinationCity: 'Pune',
      weightKg: 4.5,
      serviceType: 'standard',
      status: 'in-transit',
    },
    {
      trackingId: 'SP2026SEED103',
      originHubId: operationalHubs[2 % operationalHubs.length]._id,
      destinationCity: 'Bengaluru',
      weightKg: 1.5,
      serviceType: 'express',
      status: 'out-for-delivery',
    },
    {
      trackingId: 'SP2026SEED104',
      originHubId: operationalHubs[0]._id,
      destinationCity: 'Delhi',
      weightKg: 6,
      serviceType: 'standard',
      status: 'delivered',
    },
    {
      trackingId: 'SP2026SEED105',
      originHubId: operationalHubs[1 % operationalHubs.length]._id,
      destinationCity: 'Jaipur',
      weightKg: 3,
      serviceType: 'standard',
      status: 'cancelled',
    },
  ];

  let insertedCount = 0;
  for (const item of sampleParcels) {
    const exists = await Parcel.findOne({ trackingId: item.trackingId });
    if (!exists) {
      await Parcel.create({
        ...item,
        customerId: customer._id,
        charge: calculateCharge(item.weightKg, item.serviceType),
      });
      insertedCount += 1;
    }
  }

  console.log(`Inserted ${insertedCount} sample parcels for ${customerEmail}.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
