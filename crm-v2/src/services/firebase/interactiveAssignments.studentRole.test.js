import { afterEach, vi } from 'vitest';
import { interactiveAssignmentsService } from './interactiveAssignments.js';
import { setStudentRoleRequests } from './studentRoleMode.js';

vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ auth: { currentUser: { getIdToken: async () => 'token' } } }) }));

describe('interactive lessons in „Vaheta roll”', () => {
  afterEach(() => { setStudentRoleRequests(false); vi.unstubAllGlobals(); });

  it('asks the server for a student\'s rights only while the student role is on', async () => {
    const fetch = vi.fn(async () => ({ ok: true, json: async () => ({ assignments: [] }) }));
    vi.stubGlobal('fetch', fetch);
    await interactiveAssignmentsService.list();
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ action: 'list' });
    setStudentRoleRequests(true);
    await interactiveAssignmentsService.get('a1');
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ action: 'get', assignmentId: 'a1', asStudent: true });
  });
});
