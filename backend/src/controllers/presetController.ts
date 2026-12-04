import { Request, Response, NextFunction } from 'express';
import { listAllPresets, addPreset, editPreset, removePreset } from '../services/presetService';
import { NotFoundError } from '../types/errors';
import { NewPreset } from '../types/preset';

/**
 * GET /presets: sends all presets that belong to the logged-in user.
 */
export async function getPresetsHandler(req: Request, res: Response, next: NextFunction) {
  try{
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Missing or invalid token' });
    }
    const presets = await listAllPresets(userId);
    return res.status(200).json(presets);
  } catch(err) {
    next(err);
  }
}

/**
 * POST /presets: creates a preset for the logged-in user.
 * The body has already been checked by the validation middleware.
 */
export async function createPresetHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Missing or invalid token' });
    }

    const preset: NewPreset = req.body;
    const created = await addPreset(userId, preset);
    return res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /presets/:id: replaces a preset that belongs to the logged-in user.
 * Sends 404 if the preset doesn't exist or belongs to someone else.
 */
export async function updatePresetHandler(req: Request<{ id: string }>, res: Response, next: NextFunction) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Missing or invalid token' });
    }

    const presetId = req.params.id;
    const preset: NewPreset = req.body;
    const updated = await editPreset(userId, presetId, preset);
    return res.status(200).json(updated);
  } catch (err) {
    if (err instanceof NotFoundError) {
      return res.status(404).json({ message: err.message });
    }
    next(err);
  }
}

/**
 * DELETE /presets/:id: deletes a preset that belongs to the logged-in user.
 * Sends 204 with no body, or 404 if the preset doesn't exist or belongs to someone else.
 */
export async function deletePresetHandler(req: Request<{ id: string }>, res: Response, next: NextFunction) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Missing or invalid token' });
    }

    const presetId = req.params.id;
    await removePreset(userId, presetId);
    return res.status(204).send();
  } catch (err) {
    if (err instanceof NotFoundError) {
      return res.status(404).json({ message: err.message });
    }
    next(err);
  }
}