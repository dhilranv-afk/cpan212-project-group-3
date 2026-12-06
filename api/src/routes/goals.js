import { Router } from 'express';
import {
    listGoals,
    getGoal,
    createGoal,
    updateGoal,
    deleteGoal,
} from '../controllers/goalsController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Every goal operation requires an authenticated session.
router.use(requireAuth);

router.get('/', listGoals);
router.get('/:id', getGoal);
router.post('/', createGoal);
router.put('/:id', updateGoal);
router.delete('/:id', deleteGoal);

export default router;
