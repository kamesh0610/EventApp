import { Service } from '../models/Service.js';

export async function listServices(req, res) {
  const { q, category, minPrice, maxPrice, page = 1, limit = 20 } = req.query;
  const filter = { isActive: true };
  if (category) filter.category = category;
  if (minPrice || maxPrice) filter.price = { ...(minPrice ? { $gte: Number(minPrice) } : {}), ...(maxPrice ? { $lte: Number(maxPrice) } : {}) };
  if (q) filter.$text = { $search: q };

  const pageNum = Number(page);
  const pageSize = Number(limit);

  const [items, total] = await Promise.all([
    Service.find(filter)
      .sort(q ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
      .skip((pageNum - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    Service.countDocuments(filter),
  ]);

  res.json({ items, total, page: pageNum, pageSize });
}

export async function getServiceById(req, res) {
  const service = await Service.findById(req.params.id).lean();
  if (!service) return res.status(404).json({ message: 'Service not found' });
  res.json({ service });
}

export async function createService(req, res) {
  const { title, description, category, price, images = [], videos = [], latitude, longitude, serviceRadiusKm = 10 } = req.body;
  if (!title || !price) return res.status(400).json({ message: 'Title and price are required' });

  const service = await Service.create({
    provider: req.user._id || req.user.id,
    title,
    description,
    category,
    price,
    images,
    videos,
    location: latitude && longitude ? { type: 'Point', coordinates: [Number(longitude), Number(latitude)] } : undefined,
    serviceRadiusKm,
  });

  res.status(201).json({ service });
}