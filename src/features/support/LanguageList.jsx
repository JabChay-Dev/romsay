import { labels } from './catalog';

// Plain Unicode flag emoji: no flag components, images, or external CSS.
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
      {languages.map((code, index) => {
        const flag = languageFlags[code];
        const name = labels[code]?.[0] || code;
        return (
          <span className="language-item" key={code}>
            {flag && <>{flag}{' '}</>}{name}{index < languages.length - 1 ? '' : ''}
          </span>
        );
      })}
    </span>
  );
}
