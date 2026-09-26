// Seeds the local database with a couple of demo users and listings so the
// app has something to show right after cloning. Run with: npm run seed
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';
import { db } from './db.js';

async function seed() {
  if (db.data.users.length > 0 || db.data.listings.length > 0) {
    console.log('Database already has data — skipping seed. Delete src/data/db.json to reset.');
    return;
  }

  const passwordHash = await bcrypt.hash('password123', 10);

  const priya = {
    id: nanoid(),
    name: 'Priya Sharma',
    email: 'priya@example.com',
    city: 'Pune',
    passwordHash,
    verified: true,
    verificationMethod: 'aadhaar',
    createdAt: new Date().toISOString(),
  };

  const rahul = {
    id: nanoid(),
    name: 'Rahul Traders',
    email: 'rahul@example.com',
    city: 'Pune',
    passwordHash,
    verified: true,
    verificationMethod: 'gst',
    createdAt: new Date().toISOString(),
  };

  db.data.users.push(priya, rahul);

  db.data.listings.push(
    {
      id: nanoid(),
      title: 'Bosch Cordless Drill',
      description: 'Well-maintained drill with two batteries and a full bit set. Great for weekend projects.',
      type: 'rent',
      category: 'Tools',
      price: 150,
      priceUnit: 'per day',
      location: 'Kothrud, Pune',
      image: '',
      ownerId: rahul.id,
      createdAt: new Date().toISOString(),
    },
    {
      id: nanoid(),
      title: 'Study Table with Drawer',
      description: 'Solid wood study table, barely used for a year. Selling because I am relocating.',
      type: 'resell',
      category: 'Furniture',
      price: 2200,
      priceUnit: 'total',
      location: 'Baner, Pune',
      image: '',
      ownerId: priya.id,
      createdAt: new Date().toISOString(),
    },
    {
      id: nanoid(),
      title: 'Home AC Deep Cleaning',
      description: 'Split AC servicing and deep cleaning at your home. Verified technician, own equipment.',
      type: 'service',
      category: 'Home Services',
      price: 599,
      priceUnit: 'per visit',
      location: 'Viman Nagar, Pune',
      image: '',
      ownerId: rahul.id,
      createdAt: new Date().toISOString(),
    }
  );

  await db.write();
  console.log('Seeded 2 users and 3 listings.');
  console.log('Log in with priya@example.com / rahul@example.com, password: password123');
}

seed();
