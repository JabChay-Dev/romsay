import { labels } from './catalog';

// Keep flags as plain Unicode emoji text, not separate badge/chip elements.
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
        const flag = languageFlags[code] || '';
        const name = labels[code]?.[0] || code;
        return `${flag ? `${flag} ` : ''}${name}`;
      }).join('  ·  ')}
    </span>
  );
}
