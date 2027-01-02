import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, CalendarDays, CheckCircle2, Clock3, Languages, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { providers, labels, providerImage, providerSlug } from './catalog';
import LanguageList from './LanguageList';
import { supabase } from '../../auth/supabase';
import './professional-pages.css';

const facilityPhotos = {
  sombok: [
    { src: 'https://images.squarespace-cdn.com/content/v1/62de8d4efcacba646995534d/6493c63b-e693-45cb-a10f-fc762c0d807e/Sombok%2BProperty002.JPG', alt: 'Exterior of Sombok Psychology, from its public website' },
    { src: 'https://images.squarespace-cdn.com/content/v1/62de8d4efcacba646995534d/39b6d665-84fb-44d4-bb5e-dd6990e10932/Sombok%2BPsychology-00011.jpg', alt: 'Counselling room at Sombok Psychology, from its public website' },
  ],
};
const label = key => labels[key]?.[0] || key;
const getSlug = () => window.location.pathname.split('/').filter(Boolean)[1];
const getProvider = slug => providers.find(p => providerSlug(p) === slug);
function useProvider() {
  const slug = getSlug();
  const [provider, setProvider] = useState(() => getProvider(slug));
  useEffect(() => {
    if (provider || !supabase) return undefined;
    let active = true;
    supabase.from('support_providers').select('*').then(({ data }) => {
      if (active && data) setProvider(data.find(item => providerSlug(item) === slug) || null);
    }).catch(() => { if (active) setProvider(null); });
    return () => { active = false; };
  }, [slug, provider]);
  return provider;
}

function Gallery({ provider }) {
  const images = provider.via === 'Sombok Psychology' || provider.name === 'Sombok Psychology'
    ? facilityPhotos.sombok : [];
  const portrait = providerImage(provider);
  return <div className="professional-gallery">
    {portrait && <img className="gallery-portrait" src={`/providers/${portrait}`} alt={`${provider.name} portrait`} />}
    {images.map((photo, i) => <img key={photo.src} className={`gallery-facility gallery-facility-${i}`} src={photo.src} alt={photo.alt} loading="lazy" />)}
    {!portrait && !images.length && <div className="gallery-placeholder">Professional profile</div>}
    {images.length > 0 && <small className="photo-credit">Facility images sourced from <a href="https://www.sombokpsychology.com/" target="_blank" rel="noreferrer">Sombok Psychology’s public website</a>. No patient images are used.</small>}
  </div>;
}

export function ProfessionalProfile() {
  const provider = useProvider();
  useEffect(() => { document.title = provider ? `${provider.name} | Romsay` : 'Professional not found | Romsay'; }, [provider]);
  if (!provider) return <main className="professional-page container"><h1>Professional not found</h1><a href="/support">Back to support directory</a></main>;
  const phone = `tel:+855${provider.phone.replace(/\s/g, '').slice(1)}`;
  return <section className="professional-page container">
    <a className="back-link" href="/support"><ArrowLeft size={17} /> Back to professionals</a>
    <div className="professional-hero">
      <div className="professional-intro">
        <p className="eyebrow"><span className="eyebrow-line" /> PROFESSIONAL PROFILE</p>
        <h1>{provider.name}</h1>
        <p className="professional-role">{provider.type === 'person' ? 'Mental health professional' : 'Mental health organization'}{provider.via ? ` · ${provider.via}` : ''}</p>
        <p className="professional-languages"><Languages size={17} /> <strong>Speaks:</strong> <LanguageList languages={provider.languages} empty="Please contact the provider to confirm" /></p>
        <div className="tags">{provider.services.map(service => <span key={service}>{label(service)}</span>)}</div>
        <p>{provider.info?.[0]}</p>
        <div className="professional-actions"><a href={phone} className="call-button"><Phone size={17} /> Call {provider.phone}</a><a href={`/support/${providerSlug(provider)}/booking`} className="book-button"><CalendarDays size={17} /> Request a booking</a></div>
      </div>
      <Gallery provider={provider} />
    </div>
    {provider.profile && <section className="professional-bio-section">
      <h2>About {provider.name.split(' ')[0]}</h2>
      <p>{provider.profile.bio}</p>
      {provider.profile.qualifications?.length > 0 && <div><h3>Qualifications</h3><ul>{provider.profile.qualifications.map(item => <li key={item}>{item}</li>)}</ul></div>}
      {provider.profile.interests?.length > 0 && <div><h3>Areas of interest</h3><div className="tags">{provider.profile.interests.map(item => <span key={item}>{item}</span>)}</div></div>}
    </section>}
    <div className="professional-details-grid">
      <article className="professional-detail-card"><MapPin size={20} /><div><h2>Location</h2><p>{label(provider.place)}{provider.via ? ` · ${provider.via}` : ''}</p><p className="detail-muted">Contact the provider to confirm the exact address and in-person availability.</p></div></article>
      <article className="professional-detail-card"><Languages size={20} /><div><h2>Languages</h2><p><LanguageList languages={provider.languages} empty="Not listed" /></p></div></article>
      <article className="professional-detail-card"><ShieldCheck size={20} /><div><h2>Services</h2><p>{provider.services.map(label).join(', ')}</p></div></article>
    </div>
    <div className="profile-disclaimer">Profile information is based on the public information currently listed in Romsay. Please confirm qualifications, fees, location, and appointment availability directly with the provider.</div>
    {provider.url && <a className="external-profile-link" href={provider.url} target="_blank" rel="noreferrer">View provider’s original website <ArrowUpRight size={16} /></a>}
  </section>;
}

export function ProfessionalBooking() {
  const provider = useProvider();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: '', time: '', service: provider?.services?.[0] || 'therapy', format: 'In person', note: '' });
  const minDate = new Date().toLocaleDateString('en-CA');
  const slots = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];
  const update = (key, value) => setForm(old => ({ ...old, [key]: value }));
  const canSubmit = form.name.trim() && form.email.trim() && form.phone.trim() && form.date && form.time;
  useEffect(() => { document.title = provider ? `Book ${provider.name} | Romsay` : 'Booking | Romsay'; }, [provider]);
  useEffect(() => {
    if (provider?.services?.length && !provider.services.includes(form.service)) update('service', provider.services[0]);
  }, [provider]);
  const [reference] = useState(() => `ROM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
  if (!provider) return <main className="professional-page container"><h1>Professional not found</h1><a href="/support">Back to support directory</a></main>;
  function submit(event) {
    event.preventDefault();
    const booking = { ...form, provider: provider.name, reference, createdAt: new Date().toISOString(), status: 'Demo request — not sent' };
    const existing = JSON.parse(localStorage.getItem('romsay_demo_bookings') || '[]');
    localStorage.setItem('romsay_demo_bookings', JSON.stringify([...existing, booking]));
    setSubmitted(true);
  }
  return <section className="professional-page booking-page container">
    <a className="back-link" href={`/support/${providerSlug(provider)}`}><ArrowLeft size={17} /> Back to {provider.name}</a>
    <div className="booking-layout">
      <div className="booking-heading"><p className="eyebrow"><span className="eyebrow-line" /> APPOINTMENT REQUEST</p><h1>Book an appointment</h1><p>Choose a preferred date and time. This is a demonstration booking flow for the Romsay MVP.</p>
        <div className="booking-provider"><div><strong>{provider.name}</strong><span>{provider.languages?.length ? <>Speaks <LanguageList languages={provider.languages} /></> : 'Contact to confirm languages'}</span></div><a href={`/support/${providerSlug(provider)}`}>View profile</a></div>
      </div>
      {submitted ? <div className="booking-success"><CheckCircle2 size={42} /><h2>Demo request created</h2><p>Your request for <strong>{provider.name}</strong> has been saved in this browser for demonstration purposes.</p><div className="booking-reference">Reference: <strong>{reference}</strong></div><p className="detail-muted">This is not a real appointment. The provider has not been contacted and no appointment is confirmed.</p><a className="book-button" href="/support">Return to directory</a></div> :
      <form className="booking-form" onSubmit={submit}>
        <h2>Your details</h2>
        <div className="booking-fields"><label>Full name<input required value={form.name} onChange={e => update('name', e.target.value)} placeholder="Your name" /></label><label>Email address<input required type="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="you@example.com" /></label><label>Phone number<input required type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="+855 …" /></label>
        <label>Service<select value={form.service} onChange={e => update('service', e.target.value)}>{provider.services.map(s => <option key={s} value={s}>{label(s)}</option>)}</select></label>
        <label>Appointment format<select value={form.format} onChange={e => update('format', e.target.value)}><option>In person</option><option>Online</option><option>Phone</option></select></label>
        <label>Preferred date<input type="date" min={minDate} required value={form.date} onChange={e => update('date', e.target.value)} /></label></div>
        <fieldset className="time-slots"><legend><Clock3 size={17} /> Preferred time</legend><div>{slots.map(slot => <button type="button" key={slot} className={form.time === slot ? 'selected' : ''} onClick={() => update('time', slot)}>{slot}</button>)}</div></fieldset>
        <label className="booking-note">Anything you would like the provider to know? <textarea rows="3" value={form.note} onChange={e => update('note', e.target.value)} placeholder="Optional note" /></label>
        <p className="booking-demo-notice">Demo only: times are sample options, not live availability. Submitting saves a mock request in this browser; it does not send personal details to the provider.</p>
        <button className="book-button submit-booking" type="submit" disabled={!canSubmit}>Submit demo booking request</button>
      </form>}
    </div>
  </section>;
}
