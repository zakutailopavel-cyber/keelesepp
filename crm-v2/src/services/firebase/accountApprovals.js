import { collection, doc, getDocFromServer, getDocs, onSnapshot, query, where } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { teachersService } from './teachers.js';

// Parents and students who registered themselves wait as approvalStatus "pending" until an
// administrator approves them; the decision runs on the server (links the student card, e-mails the person).
const defaultStaffOperationsUrl = 'https://us-central1-keelesepp-5136b.cloudfunctions.net/staffOperationsApi';
export const APPROVAL_RESPONSE_LOST_MESSAGE = 'Konto kinnitati, kuid vastust ei saadud. E-kiri võis jääda saatmata.';

export function normalizeAccount(id, data = {}) {
  return {
    id,
    displayName: data.displayName || data.email || 'Nimeta konto',
    email: data.email || '',
    role: data.role || '',
    childName: data.childName || '',
    preferredTeacher: data.preferredTeacher || '',
    assignedTeacherUid: data.assignedTeacherUid || '',
    createdAt: data.createdAt || '',
    approvalStatus: data.approvalStatus || 'approved',
    approvalReason: data.approvalReason || '',
    approvalDecidedAt: data.approvalDecidedAt || '',
  };
}

async function staffPost(path, body) {
  const { auth } = requireFirebaseClient();
  if (!auth.currentUser) throw new Error('Aktiivne kasutajaseanss puudub. Logi uuesti sisse.');
  const token = await auth.currentUser.getIdToken();
  const baseUrl = String(import.meta.env.VITE_STAFF_OPERATIONS_API_URL || defaultStaffOperationsUrl).replace(/\/$/, '');
  const response = await globalThis.fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // the server's own code and details travel with the message (e.g. email_taken names the other card, 2026-12-22)
    const error = new Error(data.error || 'Päring ebaõnnestus.');
    error.status = response.status;
    if (data.code || data.details?.code) error.code = data.code || data.details.code;
    if (data.details) error.details = data.details;
    throw error;
  }
  return data;
}

export const accountApprovalsService = {
  // switch a login off / on (staffOperationsApi /accounts/status, admin; audited as account.disabled / account.enabled)
  setAccountDisabled({ uid, disabled = true, reason, requestId }) {
    return staffPost('/accounts/status', { uid, disabled: disabled === true, reason, requestId });
  },
  // Registrations the automatic linking did not decide (possible duplicates): the administrator chooses.
  async listReviews() {
    const data = await staffPost('/accounts/reviews');
    return Array.isArray(data.reviews) ? data.reviews : [];
  },
  // two cards of one learner (the teacher's card and the self-registration card): preview, then merge into keepId
  // „Liida kaardid”: preview (apply false), then apply with confirmed; everything of the other card moves (2026-10-24)
  // keepActive (true / false) chooses whether the merged card is active; left out, it is active when either card was
  // confirmedDifferences: „Kinnitan, et see on sama laps” — required when the preview lists differentPerson (2026-11-09)
  mergeStudents({ keepId, sourceId, keepName = '', keepActive, apply = false, confirmed = false, confirmedDifferences = false }) {
    return staffPost('/students/merge-cards', { keepId, sourceId, keepName, ...(typeof keepActive === 'boolean' ? { keepActive } : {}), apply, confirmed, ...(confirmedDifferences ? { confirmedDifferences: true } : {}) });
  },
  // „Võta ühendamine tagasi” (2026-11-09): preview (apply false), then apply with confirmed; sourceId = the merged-away card
  unmergeStudents({ sourceId, keepId = '', apply = false, confirmed = false }) {
    return staffPost('/students/unmerge-cards', { sourceId, ...(keepId ? { keepId } : {}), apply, confirmed });
  },
  // „See on õpilane”: a parent account that is really the learner becomes the learner's own login on that card
  convertParentToStudent({ uid, studentId }) {
    const requestId = `parent-to-student-${uid}-${studentId}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
    return staffPost('/accounts/parent-to-student', { uid, studentId, requestId });
  },
  linkToStudent({ uid, studentId, relationship }) {
    const requestId = `review-link-${uid}-${studentId}-${relationship}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
    return staffPost('/accounts/link', { uid, studentId, relationship, requestId });
  },
  // „Saada kutse”: an account without a password for the student on this card + an e-mail with the password link;
  // on a card that has the student's account already (no e-mail given) a new password link
  inviteStudent({ studentId, email = '' }) {
    return staffPost('/accounts/invite', { studentId, email });
  },
  // „Saada parooli link” on the parent's card: the same route as the student card, only to that parent account's own
  // login e-mail (the server decides the address); answers { email, mailed, link }
  sendParentPasswordLink({ parentUid }) {
    return staffPost('/accounts/invite', { parentUid });
  },
  // the parent's „Konto” block: sign-in facts kept only in Firebase Auth (read-only, admin, ≤ 10 accounts)
  async authInfo(uids = []) {
    const data = await staffPost('/accounts/auth-info', { uids });
    return Array.isArray(data.accounts) ? data.accounts : [];
  },
  // „Lisa lapsevanem”: a parent's login without a password, linked to the children's cards, + the password e-mail
  inviteParent({ displayName, email, phone = '', studentIds = [], requestId }) {
    return staffPost('/accounts/invite-parent', { displayName, email, phone, studentIds, requestId });
  },
  // administrator: a parent's name, e-mail (also the login; the password stays) and phone, and the children's cards
  // that still show the old values (new invoices); issued invoices are not changed
  updateParentProfile({ uid, displayName, email, phone, applyToCards = true }) {
    return staffPost('/accounts/parent-profile', { uid, displayName, email, phone, applyToCards });
  },
  // „Ühenda teise vanemaga” (2026-12-22, functions/parent-merge.js): preview (apply false), then apply with confirmed and
  // an operationId (the undo record parentMergeOperations/{operationId}); sourceId is the card that gets archived
  mergeParentCards({ keepId, sourceId, apply = false, confirmed = false, operationId = '' }) {
    return staffPost('/parents/merge-cards', { keepId, sourceId, apply, confirmed, ...(operationId ? { operationId } : {}) });
  },
  // „Võta ühendamine tagasi”: preview (apply false), then apply with confirmed; sourceId = the archived parent card
  unmergeParentCards({ sourceId, apply = false, confirmed = false }) {
    return staffPost('/parents/unmerge-cards', { sourceId, apply, confirmed });
  },
  // „Pole sama”: the pair is not proposed as a duplicate again
  markParentsNotDuplicate({ aId, bId }) {
    return staffPost('/parents/not-duplicate', { aId, bId });
  },
  createCardForReview(reviewId) {
    return staffPost('/accounts/reviews/create-card', { reviewId });
  },
  dismissReview(reviewId) {
    return staffPost('/accounts/reviews/dismiss', { reviewId });
  },


  // live number of registrations waiting for approval (the „Uued kontod” menu badge)
  subscribePendingCount(onCount, onError) {
    const { db } = requireFirebaseClient();
    return onSnapshot(query(collection(db, 'users'), where('approvalStatus', '==', 'pending')), (snapshot) => onCount(snapshot.size), (error) => onError?.(error));
  },

  async list(status = 'pending') {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'users'), where('approvalStatus', '==', status)));
    return snapshot.docs.map((d) => normalizeAccount(d.id, d.data()))
      .sort((a, b) => String(b.approvalDecidedAt || b.createdAt).localeCompare(String(a.approvalDecidedAt || a.createdAt)));
  },

  // who the administrator can assign on approval: the same people as the other teacher pickers (the owner is an
  // admin who teaches), without closed accounts
  async listTeachers() {
    return (await teachersService.list()).filter((teacher) => teacher.disabled !== true);
  },

  async decide({ uid, decision, reason = '', teacherUid = '' }) {
    const { auth, db } = requireFirebaseClient();
    if (!auth.currentUser) throw new Error('Aktiivne kasutajaseanss puudub. Logi uuesti sisse.');
    const token = await auth.currentUser.getIdToken();
    const baseUrl = String(import.meta.env.VITE_STAFF_OPERATIONS_API_URL || defaultStaffOperationsUrl).replace(/\/$/, '');
    let response;
    let data;
    try {
      response = await globalThis.fetch(`${baseUrl}/accounts/approval`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid, decision, reason, ...(decision === 'approve' && teacherUid ? { teacherUid } : {}) }),
      });
      data = await response.json().catch((error) => {
        if (response.ok) throw error;
        return {};
      });
    } catch {
      if (decision === 'approve') {
        // A network failure can happen after the server commits. Read the authoritative profile,
        // never a cached/default status, before reporting success or inviting a second approval.
        try {
          const snapshot = await getDocFromServer(doc(db, 'users', uid));
          if (snapshot.exists() && snapshot.data()?.approvalStatus === 'approved') {
            return { uid, approvalStatus: 'approved', mailed: false, responseLost: true, message: APPROVAL_RESPONSE_LOST_MESSAGE };
          }
        } catch { /* Reconciliation failed: retain the network error below. */ }
      }
      throw new Error('Konto kinnitamise serveriga ei õnnestunud ühendust saada. Ava CRM aadressil https://crm.epkoolitus.ee ja proovi uuesti.');
    }
    if (!response.ok) throw new Error(data.error || 'Otsust ei õnnestunud salvestada.');
    return data;
  },
};
