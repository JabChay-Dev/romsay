import Dropdown from '../../components/Dropdown';
import { useEffect, useMemo, useState } from 'react';
import { Languages, MapPin, Search, Phone, Copy, Check, Building2, UserRound, ArrowUpRight, CalendarDays } from 'lucide-react';
import { supabase } from '../../auth/supabase';
import { providers as fallback, labels, matches, providerImage, providerSlug } from './catalog';
import LanguageList from './LanguageList';
import './directory.css';

const serviceOptions = Object.entries(labels)
  .filter(([key]) => ['therapy', 'family', 'assessment', 'psychiatry'].includes(key))
  .map(([key, value]) => [key, value[0]]);

function Card({ p }) {
  const [copied, setCopied] = useState(false);
  const phoneUrl = 'tel:+855' + p.phone.replace(/\s/g, '').slice(1);
  const image = providerImage(p);
  const Icon = p.type === 'person' ? UserRound : Building2;
  const label = (key) => labels[key]?.[0] || key;
  const slug = providerSlug(p);
  async function copy() {
    try {
      await navigator.clipboard.writeText(p.phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { window.prompt('Copy number', p.phone); }
  }
  return (
    <article className="provider" data-type={p.type}>
      <a className="provider-main-link" href={`/support/${slug}`} aria-label={`View ${p.name}'s full profile`}>
        <header>
          <span>
            {image ? <img className={p.type === 'person' ? 'provider-portrait' : 'provider-logo'} src={'/providers/' + image} alt={`${p.name}`} /> : <Icon size={23} aria-hidden="true" />}
          </span>
          <div className="provider-heading">
            <small>{label(p.type)} · {p.via || label(p.place)}</small>
            <h3>{p.name}</h3>
            <p className="provider-languages"><Languages size={14} /> Speaks: <LanguageList languages={p.languages} /></p>
          </div>
          <ArrowUpRight className="provider-open-icon" size={19} />
        </header>
        <div className="tags">{p.services.map(k => <span key={k}>{label(k)}</span>)}</div>
        <p>{p.info?.[0]}</p>
      </a>
      <div className="contact">
        <a className="call-button" href={phoneUrl}><Phone size={16} /> Call</a>
        <a className="book-button" href={`/support/${slug}/booking`}><CalendarDays size={16} /> Book</a>
        <button className="provider-icon copy-button" onClick={copy} aria-label={copied ? 'Copied' : 'Copy number'}>
          {copied ? <Check size={18} /> : <Copy size={18} />}
        </button>
      </div>
    </article>
  );
}

export default function SupportDirectory() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Find Professional Support | Romsay';
    return () => { document.title = previousTitle; };
  }, []);
  const [providers, setProviders] = useState(supabase ? null : fallback);
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    async function load() {
      try {
        const { data, error } = await supabase.from('support_providers').select('*');
        if (active) setProviders(error || !data?.length ? fallback : data);
      } catch { if (active) setProviders(fallback); }
    }
    load();
    return () => { active = false; };
  }, []);
  const [query, setQuery] = useState('');
  const [service, setService] = useState('');
  const now = Date.now();
  const results = useMemo(() => (providers ?? [])
    .filter(p => matches(p, { query, service }, now))
    .sort((a, b) => a.name.localeCompare(b.name)), [providers, query, service, now]);
  return (
    <section id="support" className="directory container" aria-labelledby="directory-title">
      <div className="dir-row"><p className="eyebrow"><span className="eyebrow-line" /> CAMBODIA</p></div>
      <h1 id="directory-title">Find <em>professional support</em></h1>
      <p>Explore mental health professionals and services in Cambodia. Compare languages, learn about each provider, and request an appointment.</p>
      <div className="filters support-search-row">
        <label><Search size={19} /><input type="search" autoComplete="off" aria-label="Search providers" placeholder="Search by name or service…" value={query} onChange={e => setQuery(e.target.value)} /></label>
        <Dropdown title="Service" value={service} onChange={setService} options={serviceOptions} empty="All services" />
      </div>
      <div className="dir-row"><strong role="status">{providers ? `${results.length} ${results.length === 1 ? 'result' : 'results'}` : 'Loading contacts…'}</strong>
        {(query || service) && <button onClick={() => { setQuery(''); setService(''); }}>Clear search</button>}
      </div>
      <div className="providers">{results.map(p => <Card key={p.id || p.name} p={p} />)}</div>
      {providers && !results.length && <p>{providers.some(p => matches(p, {}, now)) ? 'No providers match that search. Try another name or service.' : 'Contact details are awaiting review.'}</p>}
      <p className="dir-note">Romsay displays publicly listed contact details. We have not independently verified every professional’s credentials, current availability, or booking arrangements. Booking requests in this MVP are demonstrations and are not sent to providers.</p>
    </section>
  );
}
