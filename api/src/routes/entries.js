import { Router } from 'express';
import {
  listEntries,
  getEntry,
  createEntry,
  updateEntry,
  deleteEntry,
} from '../controllers/entriesController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Every entry operation requires an authenticated session.
router.use(requireAuth);

router.get('/', listEntries);
router.get('/:id', getEntry);
router.post('/', createEntry);
router.put('/:id', updateEntry);
router.delete('/:id', deleteEntry);

export default router;
