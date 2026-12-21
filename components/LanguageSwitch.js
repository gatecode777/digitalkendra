import { useEffect, useState } from 'react';
import { getLanguage, onLanguage, setLanguage } from '../lib/language';

export default function LanguageSwitch() {
  const [language, setChosen] = useState('en');
  useEffect(() => {
    setChosen(getLanguage());
    return onLanguage(setChosen);
  }, []);

  return (
    <div className="lang-switch" role="group" aria-label="Language / भाषा" data-no-translate>
      <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>English</button>
      <button type="button" lang="hi" aria-pressed={language === 'hi'} onClick={() => setLanguage('hi')}>हिन्दी</button>
    </div>
  );
}
