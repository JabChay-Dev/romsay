import { labels } from './catalog';

// Flags are language indicators only; they do not represent a professional's nationality.
// Native emoji avoid relying on external flag CSS or image assets.
const languageFlags = {
  kh: '🇰🇭',
  en: '🇬🇧',
  es: '🇪🇸',
  fr: '🇫🇷',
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
            {flag ? <span className="language-flag-emoji" role="img" aria-label={`${name} language flag`}>{flag}</span> : null}
            <span>{name}</span>
          </span>
        );
      })}
    </span>
  );
}
