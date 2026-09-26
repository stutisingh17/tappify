import { Router } from 'express';
import { nanoid } from 'nanoid';
import { db } from '../db.js';
import { requireAuth, attachUserIfPresent } from '../middleware/auth.js';
import { publicUser } from '../utils/serialize.js';

export const listingsRouter = Router();

const LISTING_TYPES = ['rent', 'resell', 'service'];

function withOwner(listing) {
  const owner = db.data.users.find((u) => u.id === listing.ownerId);
  return { ...listing, owner: publicUser(owner) };
}

// GET /api/listings?type=rent&q=drill&category=Tools
listingsRouter.get('/', (req, res) => {
  const { type, q, category, city } = req.query;
  let results = [...db.data.listings];

  if (type) results = results.filter((l) => l.type === type);
  if (category) results = results.filter((l) => l.category.toLowerCase() === String(category).toLowerCase());
  if (city) results = results.filter((l) => l.location.toLowerCase().includes(String(city).toLowerCase()));
  if (q) {
    const needle = String(q).toLowerCase();
    results = results.filter(
      (l) => l.title.toLowerCase().includes(needle) || l.description.toLowerCase().includes(needle)
    );
  }

  results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ listings: results.map(withOwner) });
});

listingsRouter.get('/mine', requireAuth, (req, res) => {
  const results = db.data.listings
    .filter((l) => l.ownerId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ listings: results.map(withOwner) });
});

listingsRouter.get('/:id', attachUserIfPresent, (req, res) => {
  const listing = db.data.listings.find((l) => l.id === req.params.id);
  if (!listing) {
    return res.status(404).json({ error: 'That listing could not be found.' });
  }
  res.json({ listing: withOwner(listing) });
});

listingsRouter.post('/', requireAuth, async (req, res) => {
  const { title, description, type, category, price, priceUnit, location, image } = req.body || {};

  if (!title || !description || !type || !category || price === undefined) {
    return res.status(400).json({ error: 'Title, description, type, category and price are required.' });
  }
  if (!LISTING_TYPES.includes(type)) {
    return res.status(400).json({ error: `Type must be one of: ${LISTING_TYPES.join(', ')}.` });
  }
  const numericPrice = Number(price);
  if (Number.isNaN(numericPrice) || numericPrice < 0) {
    return res.status(400).json({ error: 'Price must be a positive number.' });
  }

  const listing = {
    id: nanoid(),
    title: title.trim(),
    description: description.trim(),
    type,
    category: category.trim(),
    price: numericPrice,
    priceUnit: priceUnit?.trim() || (type === 'rent' ? 'per day' : type === 'service' ? 'per visit' : 'total'),
    location: location?.trim() || req.user.city || 'Not specified',
    image: image?.trim() || '',
    ownerId: req.user.id,
    createdAt: new Date().toISOString(),
  };

  db.data.listings.push(listing);
  await db.write();
  res.status(201).json({ listing: withOwner(listing) });
});

listingsRouter.put('/:id', requireAuth, async (req, res) => {
  const listing = db.data.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'That listing could not be found.' });
  if (listing.ownerId !== req.user.id) {
    return res.status(403).json({ error: 'You can only edit your own listings.' });
  }

  const editable = ['title', 'description', 'category', 'price', 'priceUnit', 'location', 'image'];
  for (const field of editable) {
    if (req.body[field] !== undefined) listing[field] = req.body[field];
  }
  if (req.body.price !== undefined) listing.price = Number(req.body.price);

  await db.write();
  res.json({ listing: withOwner(listing) });
});

listingsRouter.delete('/:id', requireAuth, async (req, res) => {
  const listing = db.data.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'That listing could not be found.' });
  if (listing.ownerId !== req.user.id) {
    return res.status(403).json({ error: 'You can only delete your own listings.' });
  }

  db.data.listings = db.data.listings.filter((l) => l.id !== req.params.id);
  await db.write();
  res.status(204).end();
});
