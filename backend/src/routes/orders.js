import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import { readDb, writeDb } from '../utils/store.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { services } from './services.js';

const router = Router();
const statuses = ['Order Placed', 'Picked Up', 'Washing', 'Ready', 'Out for Delivery', 'Delivered'];

router.post('/', requireAuth, async (req, res) => {
  const { serviceId, quantity, pickupDate, address, notes } = req.body || {};
  const service = services.find(s => s.id === serviceId);
  const qty = Number(quantity);
  if (!service || !Number.isFinite(qty) || qty <= 0 || qty > 1000 || !pickupDate || !address?.trim())
    return res.status(400).json({ message: 'Please provide a valid service, quantity, pickup date and address.' });
  const order = {
    id: uuid(), userId: req.user.id, customerName: req.user.name, customerEmail: req.user.email,
    serviceId, serviceName: service.name, quantity: qty, unit: service.unit,
    unitPrice: service.price, total: service.price * qty, pickupDate, address: address.trim(),
    notes: String(notes || '').slice(0, 500), status: 'Order Placed',
    paymentStatus: 'Pay on delivery (demo)', createdAt: new Date().toISOString()
  };
  const db = await readDb(); db.orders.unshift(order); await writeDb(db);
  res.status(201).json(order);
});

router.get('/mine', requireAuth, async (req, res) => {
  const db = await readDb();
  res.json(db.orders.filter(o => o.userId === req.user.id));
});

router.get('/', requireAuth, requireAdmin, async (_req, res) => {
  const db = await readDb(); res.json(db.orders);
});

router.patch('/:id/status', requireAuth, requireAdmin, async (req, res) => {
  const { status } = req.body || {};
  if (!statuses.includes(status)) return res.status(400).json({ message: 'Invalid order status.' });
  const db = await readDb();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  order.status = status; order.updatedAt = new Date().toISOString();
  await writeDb(db); res.json(order);
});

export default router;
