import PhotoEditor from './PhotoEditor';
import Dropdown from '../../components/Dropdown';
import BirthDate from './BirthDate';
import { profilePhoto } from './photo';
import Avatar from '../../components/Avatar';
import { memo, useCallback, useEffect, useState } from 'react';
import { Check, UserRound } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { supabase } from '../../auth/supabase';
import './profile.css';

const presets = {
  pronouns: ['He/him', 'She/her', 'They/them'],
  gender: ['Male', 'Female'],
};

const ProfileChoice = memo(function ProfileChoice({ field, label, limit, value, custom, onChange }) {
  const options = presets[field];
  const editing = custom ?? (value !== '' && !options.includes(value));
  return (
    <div>
      <label>{label}
        <Dropdown title={label} empty={null}
          trigger={!value && !editing ? `Select ${label.toLowerCase()}` : undefined}
          searchable={false} value={editing ? 'custom' : value}
          options={[...options.map(option => [option, option]), ['custom', 'Custom']]}
          onChange={next => onChange(field, next === 'custom' ? '' : next, next === 'custom')} />
      </label>
      {editing && <input aria-label={label + ' (custom)'} placeholder={label} maxLength={limit}
        value={value} onChange={event => onChange(field, event.target.value, true)} />}
    </div>
  );
});

const groups = [
  { title: 'Personal details', Icon: UserRound, fields: [
    ['first_name', 'First name', 80],
    ['last_name', 'Last name', 80],
    ['pronouns', 'Pronouns', 40],
    ['gender', 'Gender', 80],
    ['birth_date', 'Date of birth'],
  ] },
];
const keys = [...groups.flatMap(group => group.fields.map(([key]) => key)), 'bio'];
const values = row => ({
  ...Object.fromEntries(keys.map(key => [key, row?.[key] ?? ''])),
  avatar_data: row?.avatar_data ?? null,
  hide_provider_photo: !!row?.hide_provider_photo,
  share_with_sora: !!row?.share_with_sora,
});

const profileColumns = Object.keys(values(null)).join(',');

const preview = import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(window.location.hostname)
  && new URLSearchParams(window.location.search).get('preview') === '1';

export default function ProfilePage() {
  const { user, loading } = useAuth();
  useEffect(() => {
    const previous = document.title;
    document.title = 'My profile | Romsay';
    return () => { document.title = previous; };
  }, []);
  if (preview) {
    return <Editor user={{ id: 'preview', email: 'preview@example.com' }} />;
  }
  if (loading) return <p className="profile-page">Loading account…</p>;
  if (!user) return (
    <section className="profile-page">
      <h1>My profile</h1>
      <a className="button" href="/login?next=/profile">Sign in to view your profile</a>
    </section>
  );
  return <Editor key={user.id} user={user} />;
}

function Editor({ user }) {
  const { displayName, updateIdentity, pendingPhoto, setPendingPhoto } = useAuth();
  const [custom, setCustom] = useState({});
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const today = new Date().toLocaleDateString('sv-SE');

  useEffect(() => {
    if (preview) {
      const sample = values({ first_name: 'Alex', last_name: 'Kim', hide_provider_photo: true });
      setSaved(sample);
      setDraft(sample);
      setStatus('idle');
      return;
    }
    let active = true;
    async function load() {
      try {
        const { data, error } = await supabase.from('user_profiles').select(profileColumns)
          .eq('user_id', user.id).maybeSingle();
        if (error) throw error;
        if (!active) return;
        const initial = values(data);
        updateIdentity(initial);
        setSaved(initial);
        setDraft(initial);
        setStatus('idle');
      } catch {
        if (active) setStatus('load-error');
      }
    }
    load();
    return () => { active = false; };
  }, [user.id, attempt, updateIdentity]);

  const birthday = draft?.birth_date;
  const invalidDate = birthday && (!/^\d{4}-\d{2}-\d{2}$/.test(birthday) || birthday > today ||
    new Date(birthday).toISOString().slice(0, 10) !== birthday);
  const dirty = draft && Object.keys(draft).some(key => draft[key] !== saved[key]);
  const busy = status === 'saving' || status === 'processing';

  function choosePhoto(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (file) setPendingPhoto({ userId: user.id, file });
  }

  const loaded = !!draft;
  const saving = status === 'saving';
  useEffect(() => {
    if (!loaded || saving || pendingPhoto?.userId !== user.id) return;
    let active = true;
    setStatus('processing');
    profilePhoto(pendingPhoto.file).then(photo => {
      if (!active) return;
      setDraft(previous => ({ ...previous, avatar_data: photo, hide_provider_photo: true }));
      setStatus('idle');
    }).catch(() => {
      if (active) setStatus('photo-error');
    }).finally(() => {
      if (active) setPendingPhoto(null);
    });
    return () => { active = false; };
  }, [pendingPhoto, loaded, saving, user.id, setPendingPhoto]);

  async function save(event) {
    event.preventDefault();
    if (busy || !dirty || invalidDate) return;
    if (preview) {
      setSaved(draft);
      setStatus('saved');
      return;
    }
    setStatus('saving');
    const fields = Object.fromEntries(keys.map(key => [key, draft[key].trim() || null]));
    try {
      const { data, error } = await supabase.from('user_profiles')
        .upsert({ user_id: user.id, ...draft, ...fields, preferred_name: null }).select(profileColumns).single();
      if (error) throw error;
      const updated = values(data);
      setCustom({});
      updateIdentity(updated);
      setSaved(updated);
      setDraft(updated);
      setStatus('saved');
    } catch {
      setStatus('save-error');
    }
  }

  function change(event) {
    edit({ [event.target.name]: event.target.value });
  }

  const edit = useCallback(changes => {
    setDraft(previous => ({ ...previous, ...changes }));
    setStatus('idle');
  }, []);

  const choose = useCallback((key, value, editing) => {
    setCustom(previous => ({ ...previous, [key]: editing }));
    edit({ [key]: value });
  }, [edit]);
  const changeBirthday = useCallback(date => edit({ birth_date: date }), [edit]);

  return (
    <section className="profile-page">
      <h1>My <em>profile</em></h1>
      {preview && <p>Local preview · Changes reset when you reload the page.</p>}
      <div className="profile-card">
        <div className="profile-account">
          {draft ? (
            <PhotoEditor draft={draft} providerPhoto={user.user_metadata?.avatar_url}
              busy={busy} choosePhoto={choosePhoto} edit={edit} />
          ) : <Avatar />}
          <div><strong>{preview ? [saved?.first_name, saved?.last_name].join(' ') : displayName}</strong>{user.email}</div>
        </div>
        {status === 'loading' && <p role="status">Loading profile…</p>}
        {status === 'load-error' && <p role="alert">Couldn’t load your profile. <button onClick={() => {
          setStatus('loading');
          setAttempt(attempt + 1);
        }}>Try again</button></p>}
        {draft && <form onSubmit={save}>
          <fieldset disabled={busy}>
            {status === 'processing' && <p role="status">Preparing photo…</p>}
            {status === 'photo-error' && <p role="alert">Choose a readable JPG, PNG or WebP up to 8 MB.</p>}
            {groups.map(({ title, Icon, fields }) => (
              <section key={title}>
                <h2><Icon size={18} aria-hidden="true" />{title}</h2>
                <div className="profile-grid">
                  {fields.map(([key, label, limit]) => presets[key] ? (
                    <ProfileChoice key={key} field={key} label={label} limit={limit}
                      value={draft[key]} custom={custom[key]} onChange={choose} />
                  ) : key === 'birth_date' ? (
                    <div key={key} className="birthday">
                      <BirthDate value={birthday} onChange={changeBirthday} />
                      {invalidDate && <span role="alert">Choose a complete, valid date up to today.</span>}
                    </div>
                  ) : (
                    <label key={key}>{label}
                      <input name={key} value={draft[key]} onChange={change} maxLength={limit}
                        autoComplete={key === 'first_name' ? 'given-name' : 'family-name'} />
                    </label>
                  ))}
                </div>
              </section>
            ))}
            <label>About me
              <textarea name="bio" rows={4} maxLength={500} value={draft.bio} onChange={change} />
              <small>{draft.bio.length} / 500</small>
            </label>
            <label className="sora-sharing">
              <input type="checkbox" checked={draft.share_with_sora}
                onChange={event => edit({ share_with_sora: event.target.checked })} />
              <span>Personalize Sora with my profile
                <small>Share your first name, pronouns and bio with Gemini during chat. You can turn this off at any time.</small>
              </span>
            </label>
            <div className="profile-actions">
              <span role="status">{status === 'saved' && 'Changes saved'}</span>
              {status === 'save-error' && <span role="alert">Couldn’t save. Please try again.</span>}
              <button type="button" disabled={!dirty} onClick={() => {
                setCustom({});
                setDraft(saved);
                setStatus('idle');
              }}>Discard</button>
              <button className="button" disabled={!dirty || !!invalidDate} type="submit">
                <Check size={16} aria-hidden="true" />{status === 'saving' ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </fieldset>
        </form>}
      </div>
    </section>
  );
}
