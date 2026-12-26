import { Router } from 'express';
const router = Router();
export const services = [
  { id: 'wash-fold', name: 'Wash & Fold', description: 'Everyday clothes washed, dried and neatly folded.', price: 79, unit: 'kg', icon: '🧺' },
  { id: 'dry-clean', name: 'Dry Cleaning', description: 'Careful cleaning for suits, dresses and delicate wear.', price: 149, unit: 'item', icon: '👔' },
  { id: 'iron', name: 'Ironing', description: 'Crisp, wrinkle-free clothes ready to wear.', price: 29, unit: 'item', icon: '♨️' },
  { id: 'premium-care', name: 'Premium Care', description: 'Extra gentle treatment for special garments.', price: 199, unit: 'item', icon: '✨' }
];
router.get('/', (_req, res) => res.json(services));
export default router;
