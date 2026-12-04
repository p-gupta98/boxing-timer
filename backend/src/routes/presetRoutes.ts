import { Router } from 'express';
import { requireAuth } from '../middleware/auth'; 
import { validatePreset } from '../middleware/presetValidation';
import {
  getPresetsHandler,
  createPresetHandler,
  updatePresetHandler,
  deletePresetHandler,
} from '../controllers/presetController';

const router = Router();

// Every preset route needs a valid token
router.use(requireAuth);

router.get('/', getPresetsHandler);
router.post('/', validatePreset, createPresetHandler);
router.put('/:id', validatePreset, updatePresetHandler);
router.delete('/:id', deletePresetHandler);

export default router;