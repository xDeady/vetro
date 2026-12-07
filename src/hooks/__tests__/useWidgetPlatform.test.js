import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useWidgetPlatform from '../useWidgetPlatform';

// Mock extensionStorage
vi.mock('../../utils/extensionStorage', () => ({
  extensionStorage: {
    get: vi.fn().mockResolvedValue({ widgetPlatform: null }),
    set: vi.fn().mockResolvedValue(undefined),
  },
}));

import { extensionStorage } from '../../utils/extensionStorage';

beforeEach(() => {
  vi.clearAllMocks();
  extensionStorage.get.mockResolvedValue({ widgetPlatform: null });
});

describe('useWidgetPlatform', () => {
  it('returns default state on first load', async () => {
    const { result } = renderHook(() => useWidgetPlatform());
    await act(async () => {});
    expect(result.current.widgetPlatform.mode).toBe('intabs');
    expect(result.current.widgetPlatform.enabled).toEqual([]);
  });

  it('loads persisted state from storage', async () => {
    extensionStorage.get.mockResolvedValue({
      widgetPlatform: { mode: 'sidebar', enabled: ['todo'], layout: {} },
    });
    const { result } = renderHook(() => useWidgetPlatform());
    await act(async () => {});
    expect(result.current.widgetPlatform.mode).toBe('sidebar');
    expect(result.current.widgetPlatform.enabled).toEqual(['todo']);
  });

  it('merges defaults into configs saved by older versions (no pinned key)', async () => {
    extensionStorage.get.mockResolvedValue({
      widgetPlatform: { mode: 'sidebar', enabled: ['todo'], layout: {} },
    });
    const { result } = renderHook(() => useWidgetPlatform());
    await act(async () => {});
    expect(result.current.widgetPlatform.pinned).toEqual([]);
  });

  it('updateWidgetPlatform merges and persists changes', async () => {
    const { result } = renderHook(() => useWidgetPlatform());
    await act(async () => {});
    act(() => {
      result.current.updateWidgetPlatform({ mode: 'dashboard' });
    });
    expect(result.current.widgetPlatform.mode).toBe('dashboard');
    expect(extensionStorage.set).toHaveBeenCalledWith(
      expect.objectContaining({ widgetPlatform: expect.objectContaining({ mode: 'dashboard' }) })
    );
  });
});
