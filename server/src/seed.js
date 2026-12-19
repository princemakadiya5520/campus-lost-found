import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Item from './models/Item.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus_lost_found';

const sampleItems = [
  {
    itemName: 'Blue Hydro Flask Bottle',
    description: '32oz matte navy insulated bottle with a small mountain sticker near the bottom and a black straw lid.',
    location: 'Central Library, 2nd Floor Study Area',
    date: new Date('2026-12-17T12:00:00Z'),
    type: 'lost',
  },
  {
    itemName: 'Casio Scientific Calculator',
    description: 'FX-991EX ClassWiz in a dark grey slide cover. Initials "R.K." written faintly on the back.',
    location: 'Engineering Block, Room B-204',
    date: new Date('2026-12-18T12:00:00Z'),
    type: 'found',
  },
  {
    itemName: 'Black Leather Wallet',
    description: 'Slim bi-fold wallet containing a student transit pass and a few receipts. Handed in to the main desk.',
    location: 'North Cafeteria, Outdoor Seating',
    date: new Date('2026-12-16T12:00:00Z'),
    type: 'found',
  },
  {
    itemName: 'Silver MacBook USB-C Charger',
    description: '67W Apple power adapter with a braided white charging cable wrapped around a velcro tie.',
    location: 'Computer Science Lab 3',
    date: new Date('2026-12-15T12:00:00Z'),
    type: 'lost',
  },
  {
    itemName: 'Student ID Card Holder',
    description: 'Clear vertical lanyard badge with a woven navy college strap and a locker key attached.',
    location: 'Sports Complex, Badminton Court',
    date: new Date('2026-12-18T12:00:00Z'),
    type: 'found',
  },
  {
    itemName: 'Wireless Earbuds Case (White)',
    description: 'White charging case with a tiny scratch on the hinge. Left earbud inside, right side empty.',
    location: 'Main Auditorium, Row F',
    date: new Date('2026-12-14T12:00:00Z'),
    type: 'lost',
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    const existingCount = await Item.countDocuments();
    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} report(s). Skipping seed.`);
      await mongoose.connection.close();
      return;
    }
    const inserted = await Item.insertMany(sampleItems);
    console.log(`Seeded ${inserted.length} sample lost-and-found reports.`);
    await mongoose.connection.close();
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
