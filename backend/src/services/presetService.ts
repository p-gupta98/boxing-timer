import { createPreset, listAllPresetsForUser,findPresetByUserIdAndId, updatePreset, deletePreset } from "../repositories/presetRepository";
import { Preset, NewPreset } from "../types/preset";
import { NotFoundError } from '../types/errors';

/**
 * Lists all presets that belong to the given user.
 */
export async function listAllPresets(userId: string): Promise<Preset[]>{
  return await listAllPresetsForUser(userId);
}

/**
 * Creates a preset for the given user. No extra rules beyond validation.
 */
export async function addPreset(userId: string, preset: NewPreset): Promise<Preset>{
  return await createPreset(userId, preset);
}

/**
 * Replaces a preset's fields, only if it exists and belongs to the user.
 * Throws NotFoundError otherwise (both cases look the same to the client).
 */
export async function editPreset(userId: string, presetId: string, preset: NewPreset): Promise<Preset>{
  const updated =  await updatePreset(userId, presetId, preset);
  if (!updated) {
    throw new NotFoundError('Preset not found');
  }
  return updated;
}

/**
 * Deletes a preset, only if it exists and belongs to the user.
 * Throws NotFoundError otherwise.
 */
export async function removePreset(userId: string, presetId: string): Promise<void>{
  const deleted =  await deletePreset(userId, presetId)

  if (!deleted) {
    throw new NotFoundError('Preset not found');
  }
}