import { describe, it, expect, vi, beforeEach } from 'vitest';
import { updatePreset, deletePreset } from '../../src/repositories/presetRepository';
import { editPreset, removePreset } from '../../src/services/presetService';
import { NotFoundError } from '../../src/types/errors'; 

// Replace the real repository with fake functions, so no database is used
vi.mock('../../src/repositories/presetRepository');

const mockedUpdate = vi.mocked(updatePreset);
const mockedDelete = vi.mocked(deletePreset);

const ownerId = 'user-1';
const otherUserId = 'user-2';
const presetId = 'preset-1';
const presetData = { name: 'Sparring', fight_duration: 180, rest_duration: 60, total_rounds: 5 };
const savedPreset = { id: presetId, ...presetData };

beforeEach(() => {
  vi.resetAllMocks();
});

describe('editPreset', () => {
  it('updates the preset when it belongs to the user', async () => {
    mockedUpdate.mockResolvedValue(savedPreset);

    const result = await editPreset(ownerId, presetId, presetData);

    expect(result).toEqual(savedPreset);
    expect(mockedUpdate).toHaveBeenCalledWith(ownerId, presetId, presetData);
  });

  it('throws NotFoundError when the preset belongs to another user', async () => {
    mockedUpdate.mockResolvedValue(null);

    await expect(editPreset(otherUserId, presetId, presetData)).rejects.toThrow(NotFoundError);
    // The repository must be asked with the requesting user's id, not the owner's
    expect(mockedUpdate).toHaveBeenCalledWith(otherUserId, presetId, presetData);
  });

  it("throws NotFoundError when the preset doesn't exist", async () => {
    mockedUpdate.mockResolvedValue(null);

    await expect(editPreset(ownerId, 'missing-id', presetData)).rejects.toThrow(NotFoundError);
  });
});

describe('removePreset', () => {
  it('deletes the preset when it belongs to the user', async () => {
    mockedDelete.mockResolvedValue(savedPreset);

    await expect(removePreset(ownerId, presetId)).resolves.toBeUndefined();
    expect(mockedDelete).toHaveBeenCalledWith(ownerId, presetId);
  });

  it('throws NotFoundError when the preset belongs to another user', async () => {
    mockedDelete.mockResolvedValue(null);

    await expect(removePreset(otherUserId, presetId)).rejects.toThrow(NotFoundError);
    expect(mockedDelete).toHaveBeenCalledWith(otherUserId, presetId);
  });

  it("throws NotFoundError when the preset doesn't exist", async () => {
    mockedDelete.mockResolvedValue(null);

    await expect(removePreset(ownerId, 'missing-id')).rejects.toThrow(NotFoundError);
  });
});