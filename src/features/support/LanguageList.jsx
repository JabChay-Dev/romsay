import 'flag-icons/css/flag-icons.min.css';
import { labels } from './catalog';

// English is represented by the UK flag as a familiar language indicator.
// The flag identifies a common association, not the speaker's nationality.
const languageFlags = {
  kh: 'kh',
  en: 'gb',
  es: 'es',
  fr: 'fr',
};

export default function LanguageList({ languages = [], empty = 'Contact to confirm' }) {
  if (!languages?.length) return <span>{empty}</span>;

  return (
    <span className="language-list">
      {languages.map((code) => {
        const flag = languageFlags[code];
        const name = labels[code]?.[0] || code;
        return (
          <span className="language-item" key={code}>
            {flag ? <span className={`fi fi-${flag} language-flag`} role="img" aria-label={`${name} flag`} /> : null}
            <span>{name}</span>
          </span>
        );
      })}
    </span>
  );
}
