import { useState } from 'react';
import { Button, Modal } from '../../components/ui/index.js';
import { TranslationLanguageSwitch } from '../students/TranslationLanguageCard.jsx';
import { DEFAULT_TRANSLATION_LANGUAGE } from '../curriculum/translationLanguage.js';

// „PDF / Prindi” from Õppevara (docs/TRANSLATION_LANGUAGE.md): a sheet with word translations or translation tasks asks
// which translation language to print (Russian first, as the sheet is published); a sheet without them prints at once.
export function PrintLanguageDialog({ onPrint, onClose }) {
  const [language, setLanguage] = useState(DEFAULT_TRANSLATION_LANGUAGE);
  return (
    <Modal open title="Prindi" onClose={onClose} footer={<><Button variant="secondary" onClick={onClose}>Loobu</Button><Button onClick={() => onPrint(language)}>Prindi</Button></>}>
      <TranslationLanguageSwitch name="print-translation-language" value={language} onChange={setLanguage} />
      <p className="form-hint">Sõnade tõlge tunni sõnakastides ja tõlkeülesanded. Ilma tõlketa: sõnad ilma tõlketa, tõlkeülesanded jäävad välja.</p>
    </Modal>
  );
}
