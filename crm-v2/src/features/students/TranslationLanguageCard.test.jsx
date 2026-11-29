import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import TranslationLanguageCard, { StudentTranslationLanguage } from './TranslationLanguageCard.jsx';

const service = (impl = async (_id, code) => code) => ({ set: vi.fn(impl) });

describe('TranslationLanguageCard', () => {
  it('a card without the setting shows „vene”; a choice is saved at once', async () => {
    const api = service();
    const onChanged = vi.fn();
    render(<TranslationLanguageCard student={{ id: 's1', name: 'Olena' }} service={api} onChanged={onChanged} />);
    expect(screen.getByRole('heading', { name: 'Tõlkekeel' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio').map((radio) => radio.parentElement.textContent)).toEqual(['vene', 'ukraina', 'inglise', 'ilma tõlketa']);
    expect(screen.getByRole('radio', { name: 'vene' })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: 'ukraina' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Salvestatud.'));
    expect(api.set).toHaveBeenCalledWith('s1', 'uk');
    expect(onChanged).toHaveBeenCalledWith('uk');
    expect(screen.getByRole('radio', { name: 'ukraina' })).toBeChecked();
  });

  it('a failed save goes back to the old language and says why', async () => {
    const api = service(async () => { throw new Error('Puudub õigus.'); });
    render(<TranslationLanguageCard student={{ id: 's2', translationLanguage: 'en' }} service={api} />);
    expect(screen.getByRole('radio', { name: 'inglise' })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: 'ilma tõlketa' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Puudub õigus.'));
    expect(screen.getByRole('radio', { name: 'inglise' })).toBeChecked();
  });

  it('read only for staff who may not edit', () => {
    render(<TranslationLanguageCard student={{ id: 's3' }} canEdit={false} service={service()} />);
    screen.getAllByRole('radio').forEach((radio) => expect(radio).toBeDisabled());
  });
});

describe('StudentTranslationLanguage (cabinet)', () => {
  it('each language in its own name, the hint in the chosen language', async () => {
    const api = service();
    render(<StudentTranslationLanguage student={{ id: 's4', translationLanguage: 'uk' }} service={api} />);
    expect(screen.getByRole('heading', { name: 'Seaded' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio').map((radio) => radio.parentElement.textContent)).toEqual(['Русский', 'Українська', 'English', 'Ilma tõlketa']);
    expect(screen.getByText(/Мова перекладу слів/)).toHaveAttribute('lang', 'uk');
    fireEvent.click(screen.getByRole('radio', { name: 'English' }));
    await waitFor(() => expect(api.set).toHaveBeenCalledWith('s4', 'en'));
    expect(screen.getByText(/The language of word translations/)).toHaveAttribute('lang', 'en');
    fireEvent.click(screen.getByRole('radio', { name: 'Ilma tõlketa' }));
    await waitFor(() => expect(api.set).toHaveBeenCalledWith('s4', 'none'));
    expect(screen.queryByText(/The language of word translations/)).toBeNull();
  });

  it('the admin\'s preview of the cabinet cannot change it', () => {
    render(<StudentTranslationLanguage student={{ id: 's5' }} readOnly service={service()} />);
    expect(screen.getByRole('radio', { name: 'Русский' })).toBeChecked();
    screen.getAllByRole('radio').forEach((radio) => expect(radio).toBeDisabled());
  });
});
