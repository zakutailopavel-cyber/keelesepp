import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLaterReload } from './useLaterReload.js';

describe('useLaterReload', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('a row of calls ends in one reload, a moment after the last call', () => {
    const reload = vi.fn();
    const { result } = renderHook(() => useLaterReload(reload, 1000));
    act(() => { result.current(); vi.advanceTimersByTime(900); result.current(); vi.advanceTimersByTime(900); result.current(); });
    expect(reload).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('nothing is reloaded after the page is left', () => {
    const reload = vi.fn();
    const { result, unmount } = renderHook(() => useLaterReload(reload, 1000));
    act(() => { result.current(); });
    unmount();
    vi.advanceTimersByTime(5000);
    expect(reload).not.toHaveBeenCalled();
  });
});
