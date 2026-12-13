import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { speechGrowthRecordings } from '../../test/kokkuvoteLab/speechGrowthFixture.js';
import MonthlyReportCard from './MonthlyReportCard.jsx';

const now = Date.parse('2026-11-04T12:00:00+02:00');
const admin = { uid: 'a', displayName: 'Anna', roles: ['admin'] };
function repo(extra = {}) {
  return {
    words: vi.fn().mockResolvedValue([]), assignments: vi.fn().mockResolvedValue([]), homework: vi.fn().mockResolvedValue([]),
    lessons: vi.fn().mockResolvedValue([{ date: '2026-10-05', status: 'Toimunud', topic: 'Pere ja kodu' }, { date: '2026-10-12', status: 'Toimunud', topic: 'Poes' }]),
    summaries: vi.fn().mockRejectedValue(new Error('x')), recordings: vi.fn().mockResolvedValue([]),
    reports: vi.fn().mockResolvedValue([{ id: 'r0', month: '2026-09', sentAt: '2026-10-02T10:00:00Z', byName: 'Anna', channel: 'copy' }]),
    markSent: vi.fn().mockImplementation(async (input) => ({ id: 'r1', ...input, sentAt: '2026-11-04T10:00:00Z', byName: 'Anna' })),
    send: vi.fn().mockResolvedValue({}),
    ...extra,
  };
}

describe('MonthlyReportCard — Kuu kokkuvõte vanemale', () => {
  it('drafts last month in the parent\'s language, copies, and records „Märgi saadetuks” — sends nothing itself', async () => {
    const repository = repo();
    const writeText = vi.fn().mockResolvedValue();
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<MonthlyReportCard student={{ id: 's1', name: 'Mia', parentName: 'Olga Tamm', preferredLanguage: 'et' }} user={admin} repository={repository} now={now} />);
    expect(await screen.findByText(/september 2026 · 2\.10\.2026 · Anna/)).toBeInTheDocument();
    expect(screen.getByLabelText('Kuu')).toHaveValue('2026-10');
    expect(screen.getByLabelText('Keel')).toHaveValue('et');
    fireEvent.click(screen.getByRole('button', { name: 'Koosta kokkuvõte' }));
    const box = await screen.findByRole('textbox', { name: /Kontrolli ja paranda/ });
    expect(box.value).toMatch(/^Tere, Olga!/);
    expect(box.value).toMatch(/Tunde sel kuul: 2\./);
    expect(box.value).toMatch(/• Pere ja kodu\n• Poes/);
    expect(screen.getByRole('list', { name: 'Andmed' })).toHaveTextContent('Tunde (Toimunud): 2');
    expect(repository.send).not.toHaveBeenCalled();
    expect(repository.markSent).not.toHaveBeenCalled();
    fireEvent.change(box, { target: { value: 'Tere! Mia oli tubli.' } });
    fireEvent.click(screen.getByRole('button', { name: /Kopeeri/ }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('Tere! Mia oli tubli.'));
    fireEvent.click(screen.getByRole('button', { name: /Märgi saadetuks/ }));
    await waitFor(() => expect(repository.markSent).toHaveBeenCalledWith({ studentId: 's1', month: '2026-10', language: 'et', text: 'Tere! Mia oli tubli.', channel: 'copy', user: admin }));
    expect(await screen.findByText('Märgitud saadetuks.')).toBeInTheDocument();
    expect(screen.getByText(/oktoober 2026 · 4\.11\.2026 · Anna/)).toBeInTheDocument();
    expect(repository.send).not.toHaveBeenCalled();
  });

  it('defaults to Russian and sends to the conversation only after the admin confirms', async () => {
    const repository = repo({ reports: vi.fn().mockRejectedValue(new Error('denied')) });
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    render(<MonthlyReportCard student={{ id: 's1', name: 'Mia', teacher: 'Kati' }} user={admin} repository={repository} now={now} />);
    expect(screen.getByLabelText('Keel')).toHaveValue('ru');
    fireEvent.change(screen.getByLabelText('Kuu'), { target: { value: '2026-09' } });
    fireEvent.click(screen.getByRole('button', { name: 'Koosta kokkuvõte' }));
    const box = await screen.findByRole('textbox', { name: /Kontrolli ja paranda/ });
    expect(box.value).toMatch(/^Здравствуйте!\n\nКоротко об учёбе за месяц: сентябрь 2026 — Mia\.\nВ этом месяце уроков не было\./);
    fireEvent.click(screen.getByRole('button', { name: /Saada õpilase vestlusesse/ }));
    expect(repository.send).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Saada õpilase vestlusesse/ }));
    await waitFor(() => expect(repository.send).toHaveBeenCalledWith({ studentId: 's1', studentName: 'Mia', teacher: 'Kati', text: box.value }, admin));
    await waitFor(() => expect(repository.markSent).toHaveBeenCalledWith(expect.objectContaining({ month: '2026-09', channel: 'conversation', language: 'ru' })));
    expect(await screen.findByText('Kokkuvõte saadeti õpilase vestlusesse.')).toBeInTheDocument();
    confirm.mockRestore();
  });

  it('previews the speech part („Kuidas kõne areneb”), lets the admin edit a sentence or leave it out — no balance', async () => {
    const repository = repo({ recordings: vi.fn().mockResolvedValue(speechGrowthRecordings()) });
    const dec = Date.parse('2026-12-09T12:00:00+02:00');
    render(<MonthlyReportCard speechChart student={{ id: 's1', name: 'Mari', parentName: 'Jaan Tamm', preferredLanguage: 'ru', level: 'A2', targetLevel: 'B1', subject: 'Eesti keel' }} user={admin} repository={repository} now={dec} />);
    expect(screen.getByLabelText('Kuu')).toHaveValue('2026-11');
    fireEvent.click(screen.getByRole('button', { name: 'Koosta kokkuvõte' }));
    const box = await screen.findByRole('textbox', { name: /Kontrolli ja paranda/ });
    const preview = screen.getByRole('region', { name: 'Kõne areng kirjas' });
    expect(preview).toHaveTextContent('С сентября: A2 → B1−. Цель курса — B1 (пунктир).');
    expect(preview.querySelector('img')).toHaveAttribute('alt', expect.stringContaining('ноя B1−'));
    expect(box.value).toContain('Как растёт речь\nС сентября: A2 → B1−. Цель курса — B1 (пунктир).\n• Говорит более длинными предложениями, чем в октябре: в среднем 5 → 6 слов.');
    expect(box.value).toContain('Оценка по записям уроков, не экзамен.');
    const first = screen.getAllByRole('textbox').find((el) => el.value.startsWith('Говорит более длинными'));
    fireEvent.change(first, { target: { value: 'Говорит длиннее.' } });
    expect(screen.getByRole('textbox', { name: /Kontrolli ja paranda/ }).value).toContain('• Говорит длиннее.');
    fireEvent.click(screen.getByRole('checkbox', { name: /Lisa kõne areng kirja/ }));
    expect(screen.getByRole('textbox', { name: /Kontrolli ja paranda/ }).value).not.toContain('Как растёт речь');
    fireEvent.click(screen.getByRole('checkbox', { name: /Lisa kõne areng kirja/ }));
    fireEvent.change(screen.getByLabelText('Keel'), { target: { value: 'et' } });
    expect(screen.getByRole('textbox', { name: /Kontrolli ja paranda/ }).value).toContain('Kuidas kõne areneb\nSeptembrist: A2 → B1−.');
    expect(screen.getByRole('textbox', { name: /Kontrolli ja paranda/ }).value).not.toMatch(/jääk|остаток|€/);
    expect(repository.markSent).not.toHaveBeenCalled();
    expect(repository.send).not.toHaveBeenCalled();
  });

  it('„Märgi saadetuks” also shows the speech part in the family\'s cabinet (only when it is in the letter)', async () => {
    const publishSpeech = vi.fn().mockResolvedValue({});
    const repository = repo({ recordings: vi.fn().mockResolvedValue(speechGrowthRecordings()), publishSpeech });
    render(<MonthlyReportCard speechChart student={{ id: 's1', name: 'Mari', preferredLanguage: 'et', level: 'A2', targetLevel: 'B1', subject: 'Eesti keel' }} user={admin} repository={repository} now={Date.parse('2026-12-09T12:00:00+02:00')} />);
    fireEvent.click(screen.getByRole('button', { name: 'Koosta kokkuvõte' }));
    await screen.findByRole('textbox', { name: /Kontrolli ja paranda/ });
    expect(publishSpeech).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Märgi saadetuks/ }));
    await waitFor(() => expect(publishSpeech).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's1', month: '2026-11', language: 'et', user: admin,
      speech: expect.objectContaining({ thin: false, now: 'B1−', target: 'B1' }), changes: expect.arrayContaining([expect.objectContaining({ key: 'err', dir: 'up' })]) })));
    expect(await screen.findByText('Märgitud saadetuks.')).toBeInTheDocument();
  });

  it('does not publish when the admin left the speech part out, and says so when publishing fails', async () => {
    const publishSpeech = vi.fn().mockRejectedValue(new Error('denied'));
    const repository = repo({ recordings: vi.fn().mockResolvedValue(speechGrowthRecordings()), publishSpeech });
    render(<MonthlyReportCard speechChart student={{ id: 's1', name: 'Mari', preferredLanguage: 'ru' }} user={admin} repository={repository} now={Date.parse('2026-12-09T12:00:00+02:00')} />);
    fireEvent.click(screen.getByRole('button', { name: 'Koosta kokkuvõte' }));
    await screen.findByRole('textbox', { name: /Kontrolli ja paranda/ });
    fireEvent.click(screen.getByRole('button', { name: /Märgi saadetuks/ }));
    expect(await screen.findByText(/Kõne osa ei jõudnud vanema kabinetti/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Koosta kokkuvõte' }));
    await screen.findByRole('textbox', { name: /Kontrolli ja paranda/ });
    fireEvent.click(screen.getByRole('checkbox', { name: /Lisa kõne areng kirja/ }));
    publishSpeech.mockClear();
    fireEvent.click(screen.getByRole('button', { name: /Märgi saadetuks/ }));
    expect(await screen.findByText('Märgitud saadetuks.')).toBeInTheDocument();
    expect(publishSpeech).not.toHaveBeenCalled();
  });

  it('„Saada vanemale”: only the ticked parent address, the chart as PNG, asks before sending a month again', async () => {
    const mail = vi.fn().mockResolvedValueOnce({ duplicate: true, sentAt: '2026-12-09T09:00:00Z' }).mockResolvedValueOnce({ sent: ['jaan.tamm@example.com'], failed: [], sentAt: '2026-12-09T10:42:00Z' });
    const repository = repo({ recordings: vi.fn().mockResolvedValue(speechGrowthRecordings()), mail, chartPng: vi.fn().mockResolvedValue('iVBORw0KGgo='),
      mailRecipients: vi.fn().mockResolvedValue([{ email: 'jaan.tamm@example.com', optOut: false }, { email: 'liis.tamm@example.com', optOut: true }]) });
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    render(<MonthlyReportCard speechChart student={{ id: 's1', name: 'Mari', preferredLanguage: 'ru', level: 'A2', targetLevel: 'B1', subject: 'Eesti keel' }} user={admin} repository={repository} now={Date.parse('2026-12-09T12:00:00+02:00')} />);
    fireEvent.click(screen.getByRole('button', { name: 'Koosta kokkuvõte' }));
    const box = await screen.findByRole('textbox', { name: /Kontrolli ja paranda/ });
    expect(mail).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Saada vanemale/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Saada kokkuvõte vanemale?' });
    expect(screen.getByRole('checkbox', { name: /jaan.tamm@example.com/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /liis.tamm@example.com — loobunud/ })).toBeDisabled();
    expect(dialog).toHaveTextContent('kõne arengu graafikuga');
    fireEvent.click(screen.getByRole('button', { name: /^Saada$/ }));
    await waitFor(() => expect(mail).toHaveBeenCalledTimes(2));
    expect(mail.mock.calls[0][0]).toEqual(expect.objectContaining({ studentId: 's1', month: '2026-11', language: 'ru', text: box.value, to: ['jaan.tamm@example.com'], again: false, chartPng: 'iVBORw0KGgo=',
      speech: expect.objectContaining({ now: 'B1−' }), chartAlt: expect.stringContaining('ноя B1−') }));
    expect(mail.mock.calls[1][0].again).toBe(true);
    expect(await screen.findByText(/Saadetud 9\.12\.2026 — jaan.tamm@example.com\./)).toBeInTheDocument();
    expect(screen.getByText(/e-post: jaan.tamm@example.com/)).toBeInTheDocument();
    expect(repository.markSent).not.toHaveBeenCalled();
    confirm.mockRestore();
  });

  describe('PARENT_SPEECH_CHART = false (owner 2026-12-09): the teacher\'s comment instead of the chart', () => {
    const student = { id: 's1', name: 'Mari', preferredLanguage: 'ru', level: 'A2', targetLevel: 'B1', subject: 'Eesti keel' };
    const dec = Date.parse('2026-12-09T12:00:00+02:00');

    it('the preview has two teacher texts, prefilled; the letter has no chart, no level, no curve', async () => {
      const repository = repo({ recordings: vi.fn().mockResolvedValue(speechGrowthRecordings()) });
      render(<MonthlyReportCard student={student} user={admin} repository={repository} now={dec} />);
      fireEvent.click(screen.getByRole('button', { name: 'Koosta kokkuvõte' }));
      const box = await screen.findByRole('textbox', { name: /Kontrolli ja paranda/ });
      const preview = screen.getByRole('region', { name: 'Kõne kirjas' });
      expect(preview.querySelector('img')).toBeNull();
      const better = screen.getByRole('textbox', { name: 'Что стало лучше' });
      const next = screen.getByRole('textbox', { name: 'Над чем работать дальше' });
      expect(better.value).toMatch(/^Говорит более длинными предложениями/);
      expect(better.value.length).toBeLessThanOrEqual(240);
      expect(box.value).toContain(`Речь: комментарий преподавателя\nЧто стало лучше: ${better.value}`);
      expect(box.value).not.toMatch(/Как растёт речь|B1−|A2 →|не экзамен|пунктир/);
      fireEvent.change(next, { target: { value: 'Порядок слов: глагол на втором месте.' } });
      expect(screen.getByRole('textbox', { name: /Kontrolli ja paranda/ }).value).toContain('Над чем работать дальше: Порядок слов: глагол на втором месте.');
      fireEvent.change(screen.getByLabelText('Keel'), { target: { value: 'et' } });
      expect(screen.getByRole('textbox', { name: /Kontrolli ja paranda/ }).value).toContain('Kõne: õpetaja kommentaar\nMis läks paremaks: ');
      expect(screen.getByRole('textbox', { name: 'Mida edasi harjutada' })).toBeInTheDocument();
    });

    it('„Saada vanemale” sends no chart, only the two texts (also to the cabinet)', async () => {
      const mail = vi.fn().mockResolvedValue({ sent: ['jaan.tamm@example.com'], failed: [], sentAt: '2026-12-09T10:42:00Z' });
      const chartPng = vi.fn().mockResolvedValue('iVBORw0KGgo=');
      const repository = repo({ recordings: vi.fn().mockResolvedValue(speechGrowthRecordings()), mail, chartPng,
        mailRecipients: vi.fn().mockResolvedValue([{ email: 'jaan.tamm@example.com', optOut: false }]) });
      render(<MonthlyReportCard student={student} user={admin} repository={repository} now={dec} />);
      fireEvent.click(screen.getByRole('button', { name: 'Koosta kokkuvõte' }));
      await screen.findByRole('textbox', { name: /Kontrolli ja paranda/ });
      fireEvent.change(screen.getByRole('textbox', { name: 'Что стало лучше' }), { target: { value: 'Говорит смелее.' } });
      fireEvent.change(screen.getByRole('textbox', { name: 'Над чем работать дальше' }), { target: { value: 'Порядок слов.' } });
      fireEvent.click(screen.getByRole('button', { name: /Saada vanemale/ }));
      const dialog = await screen.findByRole('dialog', { name: 'Saada kokkuvõte vanemale?' });
      expect(dialog).toHaveTextContent('õpetaja kommentaariga');
      expect(dialog).not.toHaveTextContent('graafikuga');
      fireEvent.click(screen.getByRole('button', { name: /^Saada$/ }));
      await waitFor(() => expect(mail).toHaveBeenCalledTimes(1));
      const input = mail.mock.calls[0][0];
      expect(chartPng).not.toHaveBeenCalled();
      expect(input.chartPng).toBeUndefined();
      expect(input.chartAlt).toBeUndefined();
      expect(input.changes).toEqual([{ key: 'better', dir: 'up', text: 'Говорит смелее.' }, { key: 'next', dir: 'same', text: 'Порядок слов.' }]);
      expect(input.text).toContain('Что стало лучше: Говорит смелее.\nНад чем работать дальше: Порядок слов.');
    });

    it('both texts empty: no speech part in the letter and nothing to the cabinet', async () => {
      const publishSpeech = vi.fn().mockResolvedValue({});
      const repository = repo({ recordings: vi.fn().mockResolvedValue(speechGrowthRecordings()), publishSpeech });
      render(<MonthlyReportCard student={student} user={admin} repository={repository} now={dec} />);
      fireEvent.click(screen.getByRole('button', { name: 'Koosta kokkuvõte' }));
      await screen.findByRole('textbox', { name: /Kontrolli ja paranda/ });
      fireEvent.change(screen.getByRole('textbox', { name: 'Что стало лучше' }), { target: { value: '' } });
      fireEvent.change(screen.getByRole('textbox', { name: 'Над чем работать дальше' }), { target: { value: '' } });
      expect(screen.getByText(/Mõlemad väljad on tühjad/)).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /Kontrolli ja paranda/ }).value).not.toContain('Речь:');
      fireEvent.click(screen.getByRole('button', { name: /Märgi saadetuks/ }));
      expect(await screen.findByText('Märgitud saadetuks.')).toBeInTheDocument();
      expect(publishSpeech).not.toHaveBeenCalled();
    });
  });
});
