import { describe, expect, it } from 'vitest';
import { bankMonth, categorized, newBankLines, parseStatementLines, whoFrom } from './bankLines.js';

const HEAD = '"Счёт клиента","Номер документа","Дата","Счёт плательщика/получателя","Имя плательщика/получателя","Дебет/Кредит (D/C)","Сумма","Номер ссылки","Признак архивирования","Пояснение","Валюта"';
const row = (date, account, name, dc, sum, archive, text) => `"EE001","1",${date},"${account}","${name}","${dc}",${sum},"","${archive}","${text}","EUR"`;
const CSV = [HEAD,
  row('2026-11-03', 'EE11', 'Test Landlord OÜ', 'D', '-650.00', 'A1', 'Arve nr 1 üür november'),
  row('2026-11-05', 'EE22', 'Maksu- ja Tolliamet', 'D', '-300.00', 'A2', 'Makse'),
  row('2026-11-06', 'EE33', 'Teacher One', 'D', '-750.67', 'A3', 'Ülekanne'),
  row('2026-11-07', 'EE44', 'OWNER PERSON', 'D', '-100.00', 'A4', 'Ulekanne'),
  row('2026-11-08', 'EE55', 'STUDENT PARENT', 'C', '120.00', 'A5', 'Arve KS-1'),
  row('2026-11-09', '', 'APPLE.COM/BILL', 'D', '-9.99', 'A6', '(..1234) 2026-11-09 APPLE.COM/BILL'),
  row('2026-11-10', 'EE66', 'Unknown Firm OÜ', 'D', '-59.90', 'A7', 'Arve 9'),
  row('2026-11-11', '', 'Other currency', 'C', '5.00', 'A8', 'x').replace('"EUR"', '"USD"'),
].join('\n');

const who = whoFrom({ ownerName: 'Owner Person', teachers: [{ name: 'Teacher One' }], students: [{ name: 'Kid Parent', parentName: 'Student Parent' }] });

describe('bankLines', () => {
  it('reads every EUR line of an LHV CSV, out with a minus', () => {
    const parsed = parseStatementLines(`\uFEFF${CSV}`);
    expect(parsed.errors).toEqual([]);
    expect(parsed.ownAccount).toBe('EE001');
    expect(parsed.lines).toHaveLength(7);
    expect(parsed.lines[0]).toMatchObject({ date: '2026-11-03', amountCents: -65000, counterparty: 'Test Landlord OÜ', account: 'EE11', archiveId: 'A1' });
    expect(parsed.lines[4].amountCents).toBe(12000);
  });

  it('sorts the firm lines into categories and leaves the unknown to check', () => {
    const lines = parseStatementLines(CSV).lines.map((line) => ({ ...line, scope: 'firm' }));
    const keys = lines.map((line) => categorized(line, 'firm', who).categoryKey);
    expect(keys).toEqual(['rent', 'tax', 'salary', 'ownerOut', 'students', 'software', '']);
    const month = bankMonth({ lines, scope: 'firm', month: '2026-11', who, balanceCents: 100000, balanceDate: '2026-11-06' });
    expect(month.inCents).toBe(12000);
    expect(month.outCents).toBe(65000 + 30000 + 75067 + 10000 + 999 + 5990);
    expect(month.toCheck.map((line) => line.counterparty)).toEqual(['Unknown Firm OÜ']);
    // typed on the 6th; the lines after it move the balance
    expect(month.balance).toEqual({ cents: 100000 - 10000 + 12000 - 999 - 5990, date: '2026-11-10' });
  });

  it('learns from the owner: the next line from the same counterparty follows his choice', () => {
    const lines = parseStatementLines(CSV).lines.map((line) => ({ ...line, scope: 'firm' }));
    const taught = [...lines, { ...lines[6], id: 'x', date: '2026-10-01', category: 'goods', categoryBy: 'owner' }];
    const month = bankMonth({ lines: taught, scope: 'firm', month: '2026-11', who: whoFrom({ ownerName: 'Owner Person', lines: taught }) });
    // no teachers or students in this who: those two wait; the taught firm does not
    expect(month.toCheck.map((line) => line.counterparty)).toEqual(['STUDENT PARENT', 'Teacher One']);
    expect(month.lines.find((line) => line.counterparty === 'Unknown Firm OÜ').categoryKey).toBe('goods');
  });

  it('a line typed in by hand stands for the statement line of the same day and amount', () => {
    const lines = parseStatementLines(CSV).lines;
    const target = lines[0];
    const hand = [{ id: 'firm-hand-1', date: target.date, amountCents: target.amountCents, counterparty: 'typed from the app', archiveId: '' }];
    const fresh = newBankLines('firm', lines, new Set(hand.map((line) => line.id)), hand);
    expect(fresh).toHaveLength(lines.length - 1);
    expect(fresh.some((line) => line.archiveId === target.archiveId)).toBe(false);
    // a hand line counts once: the same statement twice in one file still adds the other one
    expect(newBankLines('firm', [...lines, { ...target, archiveId: 'OTHER' }], new Set(), hand)).toHaveLength(lines.length);
  });

  it('a hand line does not swallow another payer with the same day and amount', () => {
    const base = { date: '2026-12-01', amountCents: 2400, account: 'EE00', description: 'tund', reference: '' };
    const csv = [{ ...base, counterparty: 'KATI KASK', archiveId: 'P1' }, { ...base, counterparty: 'JAAN MAGI', archiveId: 'P2' }];
    const hand = [{ id: 'firm-hand-2', ...base, counterparty: 'Jaan Mägi', archiveId: '' }];
    // the hand line is the second payer: the first one's payment must still come in
    expect(newBankLines('firm', csv, new Set(), hand).map((line) => line.counterparty)).toEqual(['KATI KASK']);
    // a hand line with an unknown name and two different payers: unsure → both come in
    const vague = [{ ...hand[0], counterparty: 'typed from the app' }];
    expect(newBankLines('firm', csv, new Set(), vague)).toHaveLength(2);
  });

  it('a hand line already paired with a saved statement line does not hide a later payment of the same day and amount', () => {
    const base = { date: '2026-12-02', amountCents: 2400, account: 'EE00', description: 'tund', reference: '', counterparty: 'KATI KASK' };
    const savedStatement = { ...base, id: 'firm-P1', archiveId: 'P1' };
    const hand = { ...base, id: 'firm-hand-3', archiveId: '' };
    // the next statement repeats P1 and has a second 24 € from the same payer that day: that one must come in
    const csv = [{ ...base, archiveId: 'P1' }, { ...base, archiveId: 'P9' }];
    const fresh = newBankLines('firm', csv, new Set(['firm-P1', 'firm-hand-3']), [savedStatement, hand]);
    expect(fresh.map((line) => line.archiveId)).toEqual(['P9']);
    // without the saved statement line the hand line still stands for one of them
    expect(newBankLines('firm', csv, new Set(['firm-hand-3']), [hand])).toHaveLength(1);
  });

  it('never adds the same line twice', () => {
    const lines = parseStatementLines(CSV).lines;
    const first = newBankLines('firm', lines, new Set());
    expect(first).toHaveLength(7);
    expect(first[0]).toMatchObject({ id: 'firm-A1', scope: 'firm', month: '2026-11' });
    expect(newBankLines('firm', lines, new Set(first.map((line) => line.id)))).toEqual([]);
    // no archive code: the same content twice on a day stays two lines
    const bare = [{ date: '2026-11-01', amountCents: -500, account: '', counterparty: 'Shop', description: 'x', archiveId: '' }];
    const twice = newBankLines('personal', [...bare, ...bare], new Set());
    expect(new Set(twice.map((line) => line.id)).size).toBe(2);
    expect(twice[0].id).toMatch(/^personal-[A-Za-z0-9_-]+$/);
  });

  it('personal: transfers to own savings, card shopping and fuel', () => {
    const lines = [
      { date: '2026-11-02', amountCents: -1000, counterparty: 'Owner Person', description: 'Savings Account - recurring saving', account: 'EE9' },
      { date: '2026-11-03', amountCents: -2550, counterparty: 'RIMI/LAAGRI RIMI', description: '(..0480) 2026-11-03 RIMI', account: '' },
      { date: '2026-11-04', amountCents: -4000, counterparty: 'CIRCLE K LAAGRI', description: '(..0480) 2026-11-04 CIRCLE K', account: '' },
    ];
    expect(lines.map((line) => categorized(line, 'personal', who).categoryKey)).toEqual(['savings', 'food', 'car']);
  });
});
