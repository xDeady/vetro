import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useWidgetStorage from '../useWidgetStorage';

vi.mock('../../utils/extensionStorage', () => ({
  extensionStorage: {
    get: vi.fn().mockResolvedValue({}),
    set: vi.fn().mockResolvedValue(undefined),
  },
}));

import { extensionStorage } from '../../utils/extensionStorage';

beforeEach(() => vi.clearAllMocks());

describe('useWidgetStorage', () => {
  it('starts with defaultState when storage is empty', async () => {
    extensionStorage.get.mockResolvedValue({ widget_todo: null });
    const { result } = renderHook(() =>
      useWidgetStorage('widget_todo', { tasks: [] })
    );
    await act(async () => {});
    expect(result.current[0]).toEqual({ tasks: [] });
  });

  it('loads persisted state from storage', async () => {
    extensionStorage.get.mockResolvedValue({ widget_todo: { tasks: ['Buy milk'] } });
    const { result } = renderHook(() =>
      useWidgetStorage('widget_todo', { tasks: [] })
    );
    await act(async () => {});
    expect(result.current[0].tasks).toEqual(['Buy milk']);
  });

  it('update(object) merges and persists', async () => {
    extensionStorage.get.mockResolvedValue({ widget_todo: null });
    const { result } = renderHook(() =>
      useWidgetStorage('widget_todo', { tasks: [], done: 0 })
    );
    await act(async () => {});
    act(() => result.current[1]({ done: 5 }));
    expect(result.current[0].done).toBe(5);
    expect(extensionStorage.set).toHaveBeenCalledWith(
      expect.objectContaining({ widget_todo: expect.objectContaining({ done: 5 }) })
    );
  });

  it('update(fn) receives previous state', async () => {
    extensionStorage.get.mockResolvedValue({ widget_todo: { tasks: ['a'] } });
    const { result } = renderHook(() =>
      useWidgetStorage('widget_todo', { tasks: [] })
    );
    await act(async () => {});
    act(() => result.current[1]((prev) => ({ tasks: [...prev.tasks, 'b'] })));
    expect(result.current[0].tasks).toEqual(['a', 'b']);
  });
});
