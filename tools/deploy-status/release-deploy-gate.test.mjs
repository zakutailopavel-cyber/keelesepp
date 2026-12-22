// node --test tools/deploy-status/ — pure parts, plus one run against this repository's own ledger and history
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { FUNCTIONS_PATHS, buildsAtMerge, gateDecision, gitAt, ledgerCommits } from './release-deploy-gate.mjs';

const LEDGER = `# Deploy ledger

## Rules and hosting

| Target | Live since | Commit | How verified |
| --- | --- | --- | --- |
| Firestore rules (\`firestore.rules\`) | 2026-11-28 06:45 | \`8289b26\` (#1 \`someName\`) | equal |
| Storage rules (\`storage.rules\`) | 2026-11-28 06:08 | \`00e3eae\` (#2) | Deploy complete |
| Hosting — app | 2026-11-28 | \`a263291\` release | ok |

## Cloud Functions

Full deploy of all functions 2026-11-09 from main **(inferred)** \`a80a749\`; single functions after that:

| Function | Last deployed | Commit |
| --- | --- | --- |
| invoiceApi | 2026-11-28 09:32 | \`da31f2a\` (#3 \`sending\` mark) |
| financeApi | 2026-11-27 21:35 | \`5d9d7a3\` (#4) |
| gcalApi, liveTurnApi | 2026-11-09 15:39 | — (full deploy) |

## Log

- 2026-11-28 · something · \`fffffff\`
`;

test('the ledger gives the rules commits and every functions commit, not the log or the hosting row', () => {
  assert.deepEqual(ledgerCommits(LEDGER), { firestoreRules: '8289b26', storageRules: '00e3eae', functions: ['a80a749', 'da31f2a', '5d9d7a3'] });
  assert.deepEqual(ledgerCommits(''), { firestoreRules: '', storageRules: '', functions: [] });
});

const git = (over = {}) => ({ exists: () => true, sameFile: () => true, newest: () => 'aaaaaaa1', contains: (descendant) => descendant === 'da31f2a', ...over });
const ledger = ledgerCommits(LEDGER);

test('everything deployed: the release may go', () => {
  assert.deepEqual(gateDecision(ledger, git()), { ok: true, problems: [] });
  // no functions source at all is not a problem
  assert.equal(gateDecision(ledger, git({ newest: () => '', contains: () => false })).ok, true);
});

test('rules changed after the recorded deploy stop the release, each file by name', () => {
  const result = gateDecision(ledger, git({ sameFile: (sha, path) => path !== 'firestore.rules' }));
  assert.equal(result.ok, false);
  assert.equal(result.problems.length, 1);
  assert.match(result.problems[0], /Firestore rules: firestore\.rules on main differs from the deployed commit 8289b26/);
  assert.match(gateDecision(ledger, git({ sameFile: (sha, path) => path !== 'storage.rules' })).problems[0], /Storage rules/);
});

test('a functions change newer than every ledger row stops the release', () => {
  const result = gateDecision(ledger, git({ contains: () => false }));
  assert.equal(result.ok, false);
  assert.match(result.problems[0], /Cloud Functions: the functions' source changed in aaaaaaa/);
});

test('a ledger without commits, or with commits the repository does not have, stops the release', () => {
  assert.equal(gateDecision({ firestoreRules: '', storageRules: '', functions: [] }, git()).problems.length, 3);
  const missing = gateDecision(ledger, git({ exists: () => false }));
  assert.equal(missing.problems.length, 3);
  assert.match(missing.problems[0], /is not in this repository/);
});

test('tests and fixtures of functions are not deployable source', () => {
  assert.ok(FUNCTIONS_PATHS.includes(':(exclude)functions/*.test.js'));
  assert.ok(FUNCTIONS_PATHS.includes(':(exclude)functions/*.integration.js'));
});

test('only a [deploy] / [hotfix] title is built at merge', () => {
  assert.equal(buildsAtMerge('[deploy] Laps liitub vanema konto kaudu'), true);
  assert.equal(buildsAtMerge('Fix: something [hotfix]'), true);
  assert.equal(buildsAtMerge('Live Classroom: parent join'), false);
  assert.equal(buildsAtMerge('deploy ledger row'), false);
  assert.equal(buildsAtMerge(), false);
});

// Real git in a throw-away repository: the history shapes that matter, with dates set on purpose.
function sandbox() {
  const dir = mkdtempSync(join(tmpdir(), 'release-gate-'));
  const git = gitAt(dir);
  const at = (date, args) => execFileSync('git', args, { cwd: dir, stdio: 'ignore', env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } });
  at('2026-12-22T08:00:00Z', ['init', '-q', '-b', 'main']);
  at('2026-12-22T08:00:00Z', ['config', 'user.email', 'gate@example.test']);
  at('2026-12-22T08:00:00Z', ['config', 'user.name', 'gate test']);
  const write = (path, text) => { mkdirSync(join(dir, dirname(path)), { recursive: true }); writeFileSync(join(dir, path), text); };
  const commit = (date, message, files) => {
    Object.entries(files).forEach(([path, text]) => write(path, text));
    at(date, ['add', '-A']);
    at(date, ['commit', '-q', '-m', message]);
    return git.run(['rev-parse', 'HEAD']);
  };
  const base = commit('2026-12-22T08:00:00Z', 'base', {
    'firestore.rules': 'rules v1', 'storage.rules': 'storage v1',
    'functions/index.js': 'exports.api = 1;', 'functions/api.test.js': 'test 1', 'crm-v2/app.js': 'app 1',
  });
  return { dir, git, at, commit, base, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}
const ledgerAt = (functionsSha, rulesSha) => ({ firestoreRules: rulesSha, storageRules: rulesSha, functions: [functionsSha] });

test('real git: a ledger row newer by date than a branch change it does not contain stops the release (#1935)', () => {
  const repo = sandbox();
  try {
    // branch: the function change, made BEFORE the ledger row's commit
    repo.at('2026-12-22T09:00:00Z', ['switch', '-q', '-c', 'agent/parent-join']);
    const change = repo.commit('2026-12-22T10:00:00Z', 'Live Classroom: parent join', { 'functions/index.js': 'exports.api = 2;' });
    // main: a test-only functions change merged later, the ledger's „(none — no runtime change)” row names it
    repo.at('2026-12-22T10:30:00Z', ['switch', '-q', 'main']);
    const row = repo.commit('2026-12-22T10:30:00Z', 'emulator test only', { 'functions/api.test.js': 'test 2' });
    // the branch is merged after the row; nothing deployed it
    repo.at('2026-12-22T11:00:00Z', ['merge', '-q', '--no-ff', '-m', 'Merge pull request: [deploy] parent join', 'agent/parent-join']);
    const result = gateDecision(ledgerAt(row, repo.base), repo.git);
    assert.equal(result.ok, false);
    assert.equal(result.problems.length, 1);
    assert.match(result.problems[0], new RegExp(`Cloud Functions: the functions' source changed in ${change.slice(0, 7)}`));
    // once that change is deployed (ledger row = the merge on main), the same history passes
    assert.equal(gateDecision(ledgerAt(repo.git.run(['rev-parse', 'HEAD']), repo.base), repo.git).ok, true);
  } finally { repo.cleanup(); }
});

test('real git: a change only to functions tests after the deploy lets the release go', () => {
  const repo = sandbox();
  try {
    const deployed = repo.commit('2026-12-22T09:00:00Z', 'function change', { 'functions/index.js': 'exports.api = 2;' });
    repo.commit('2026-12-22T10:00:00Z', 'tests only', { 'functions/api.test.js': 'test 2', 'functions/x.integration.js': 'it', 'functions/README.md': 'doc' });
    repo.commit('2026-12-22T11:00:00Z', 'app only', { 'crm-v2/app.js': 'app 2' });
    assert.deepEqual(gateDecision(ledgerAt(deployed, repo.base), repo.git), { ok: true, problems: [] });
  } finally { repo.cleanup(); }
});

test('real git: HEAD exactly at the deployed commit lets the release go; a later rules edit does not', () => {
  const repo = sandbox();
  try {
    const deployed = repo.commit('2026-12-22T09:00:00Z', 'function + rules change', { 'functions/index.js': 'exports.api = 2;', 'firestore.rules': 'rules v2', 'storage.rules': 'storage v2' });
    assert.deepEqual(gateDecision(ledgerAt(deployed, deployed), repo.git), { ok: true, problems: [] });
    repo.commit('2026-12-22T10:00:00Z', 'rules edit', { 'firestore.rules': 'rules v3' });
    const after = gateDecision(ledgerAt(deployed, deployed), repo.git);
    assert.equal(after.ok, false);
    assert.match(after.problems[0], /Firestore rules: firestore\.rules on main differs/);
  } finally { repo.cleanup(); }
});
