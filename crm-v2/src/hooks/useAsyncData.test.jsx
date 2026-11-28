import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { clearAsyncDataCache, useAsyncData } from './useAsyncData.js';

describe('useAsyncData', () => {
  it('mutate changes the loaded data in place; it does nothing before the first load', async () => {
    let finish;
    const { result } = renderHook(() => useAsyncData(() => new Promise((resolve) => { finish = resolve; }), []));
    act(() => result.current.mutate(() => ['never']));
    expect(result.current.data).toBeNull();
    await act(async () => { finish(['a']); });
    act(() => result.current.mutate((data) => [...data, 'b']));
    expect(result.current.data).toEqual(['a', 'b']);
  });

  it('only the newest load writes: an older one answering late does not bring old data back', async () => {
    const pending = [];
    const { result } = renderHook(() => useAsyncData(() => new Promise((resolve) => { pending.push(resolve); }), []));
    await act(async () => { pending[0](['first']); });
    let slow; let fast;
    act(() => { slow = result.current.reload(); });
    act(() => { fast = result.current.reload(); });
    await act(async () => { pending[2](['newest']); await fast; });
    await act(async () => { pending[1](['stale']); await slow; });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual(['newest']);
  });

  it('mutate with dropPending throws away a load already on its way and stops the loading state', async () => {
    const pending = [];
    const { result } = renderHook(() => useAsyncData(() => new Promise((resolve) => { pending.push(resolve); }), []));
    await act(async () => { pending[0](['first']); });
    let slow;
    act(() => { slow = result.current.reload(); });
    act(() => result.current.mutate((data) => [...data, 'mark'], { dropPending: true }));
    expect(result.current.loading).toBe(false);
    await act(async () => { pending[1](['stale']); await slow; });
    expect(result.current.data).toEqual(['first', 'mark']);
    let next;
    act(() => { next = result.current.reload(); });
    await act(async () => { pending[2](['server']); await next; });
    expect(result.current.data).toEqual(['server']);
  });

  // owner 2026-11-28: coming back to a page shows the last screen at once instead of a spinner
  it('with a cacheKey a second visit starts from the remembered data, marked stale until the load answers', async () => {
    const first = renderHook(() => useAsyncData(() => Promise.resolve(['monday']), [], { cacheKey: 'page:u1' }));
    expect(first.result.current.data).toBeNull();
    await waitFor(() => expect(first.result.current.data).toEqual(['monday']));
    act(() => first.result.current.mutate((data) => [...data, 'marked']));
    first.unmount();

    let finish;
    const second = renderHook(() => useAsyncData(() => new Promise((resolve) => { finish = resolve; }), [], { cacheKey: 'page:u1' }));
    expect(second.result.current).toMatchObject({ data: ['monday', 'marked'], stale: true, loading: true });
    await act(async () => { finish(['tuesday']); });
    expect(second.result.current).toMatchObject({ data: ['tuesday'], stale: false, loading: false });
    second.unmount();

    // another key (another user) and a cleared cache start empty
    const other = renderHook(() => useAsyncData(() => new Promise(() => {}), [], { cacheKey: 'page:u2' }));
    expect(other.result.current.data).toBeNull();
    clearAsyncDataCache();
    const cleared = renderHook(() => useAsyncData(() => new Promise(() => {}), [], { cacheKey: 'page:u1' }));
    expect(cleared.result.current.data).toBeNull();
  });

  it('a failed load forgets the remembered data', async () => {
    const first = renderHook(() => useAsyncData(() => Promise.resolve(['a']), [], { cacheKey: 'page:fail' }));
    await waitFor(() => expect(first.result.current.data).toEqual(['a']));
    first.unmount();
    const second = renderHook(() => useAsyncData(() => Promise.reject(new Error('no')), [], { cacheKey: 'page:fail' }));
    await waitFor(() => expect(second.result.current.error).toBeTruthy());
    second.unmount();
    const third = renderHook(() => useAsyncData(() => new Promise(() => {}), [], { cacheKey: 'page:fail' }));
    expect(third.result.current.data).toBeNull();
  });
});
