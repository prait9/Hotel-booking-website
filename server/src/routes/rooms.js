import { Router } from 'express';

const router = Router();

// Sample data until a database is added.
const rooms = [
  { id: 1, name: 'Standard Room', beds: 1, pricePerNight: 79, available: true },
  { id: 2, name: 'Double Room', beds: 2, pricePerNight: 109, available: true },
  { id: 3, name: 'Family Suite', beds: 3, pricePerNight: 169, available: false },
];

router.get('/', (req, res) => {
  res.json(rooms);
});

router.get('/:id', (req, res) => {
  const room = rooms.find((r) => r.id === Number(req.params.id));
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  res.json(room);
});

export default router;
