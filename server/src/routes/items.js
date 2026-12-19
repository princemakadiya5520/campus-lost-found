import express from 'express';
import mongoose from 'mongoose';
import Item from '../models/Item.js';
import { escapeRegex, parseReportDate } from '../utils/validators.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// GET /api/items?search=...&type=lost|found
router.get('/', async (req, res, next) => {
  try {
    const { search = '', type = '' } = req.query;
    const filter = {};

    if (typeof search === 'string' && search.trim().length > 0) {
      const safeTerm = escapeRegex(search.trim().slice(0, 100));
      filter.itemName = { $regex: safeTerm, $options: 'i' };
    }

    if (typeof type === 'string') {
      const normalizedType = type.trim().toLowerCase();
      if (normalizedType === 'lost' || normalizedType === 'found') {
        filter.type = normalizedType;
      } else if (normalizedType && normalizedType !== 'all') {
        return res.status(400).json({
          error: 'Invalid type filter. Allowed values are "all", "lost", or "found".',
        });
      }
    }

    const [items, countsAgg] = await Promise.all([
      Item.find(filter).sort({ date: -1, createdAt: -1 }).lean(),
      Item.aggregate([
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const stats = { total: 0, lost: 0, found: 0 };
    for (const row of countsAgg) {
      if (row._id === 'lost') stats.lost = row.count;
      if (row._id === 'found') stats.found = row.count;
    }
    stats.total = stats.lost + stats.found;

    return res.json({ items, stats });
  } catch (err) {
    return next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid report ID format.' });
    }

    const item = await Item.findById(id).lean();
    if (!item) {
      return res.status(404).json({ error: 'Report not found.' });
    }

    return res.json({ item });
  } catch (err) {
    return next(err);
  }
});

// POST /api/items (protected)
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { itemName, description, location, date, type } = req.body || {};

    const fields = {};
    if (typeof itemName !== 'string' || !itemName.trim()) {
      fields.itemName = 'Item name is required.';
    }
    if (typeof description !== 'string' || !description.trim()) {
      fields.description = 'Description is required.';
    }
    if (typeof location !== 'string' || !location.trim()) {
      fields.location = 'Location is required.';
    }
    const parsedDate = parseReportDate(date);
    if (!parsedDate) {
      fields.date = 'Please provide a valid date (YYYY-MM-DD).';
    }
    const normalizedType = typeof type === 'string' ? type.trim().toLowerCase() : '';
    if (normalizedType !== 'lost' && normalizedType !== 'found') {
      fields.type = 'Please select whether the item is lost or found.';
    }

    if (Object.keys(fields).length > 0) {
      const firstMessage = Object.values(fields)[0];
      return res.status(400).json({ error: firstMessage, fields });
    }

    const newItem = await Item.create({
      itemName: itemName.trim(),
      description: description.trim(),
      location: location.trim(),
      date: parsedDate,
      type: normalizedType,
      createdBy: req.user.id,
      reporterName: req.user.name,
    });

    return res.status(201).json({
      message: `${normalizedType === 'lost' ? 'Lost' : 'Found'} item report submitted successfully.`,
      item: newItem,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/items/:id (protected)
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid report ID format.' });
    }

    const deleted = await Item.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Report not found or already removed.' });
    }

    return res.json({
      message: `"${deleted.itemName}" report has been removed.`,
      deletedId: deleted._id,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
