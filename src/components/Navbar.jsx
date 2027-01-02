import Dropdown from './Dropdown';
import Avatar from './Avatar';
import BackHome from './BackHome';
import HomeLink from './HomeLink';
import { useEffect, useRef, useState } from 'react';
import { LogIn, LogOut, UserRound, Menu, X } from 'lucide-react';
import usFlag from 'flag-icons/flags/1x1/us.svg';
import khFlag from 'flag-icons/flags/1x1/kh.svg';

import Brand from './Brand';
import { useAuth } from '../auth/AuthContext';

const links = [
  ['About', 'about'],
  ['Features', 'features'],
  ['How it works', 'how-it-works'],
  ['Support', 'feature-cards'],
];
function LanguageOption({ flag, name, upcoming }) {
  return (
    <span className="language-option">
      <img src={flag} alt="" />
      {name}
      {upcoming && <small>Coming soon</small>}
    </span>
  );
}

function LanguagePicker() {
  return (
    <div className="language">
      <Dropdown title="Language, English" menuClass="language-menu" searchable={false} empty={null} value="en" onChange={() => {}}
        trigger={<img src={usFlag} alt="" />}
        options={[
          ['en', <LanguageOption flag={usFlag} name="English" />, false, 'English'],
          ['kh', <LanguageOption flag={khFlag} name="Khmer" upcoming />, true, 'Khmer'],
        ]} />
    </div>
  );
}

export default function Navbar({ showBack, hideLogin = false }) {
  const [open, setOpen] = useState(false);
  const { user, displayName, loading } = useAuth();
  const account = useRef(null);
  const menuToggle = useRef(null);
  const menu = useRef(null);

  useEffect(() => {
    if (!open) return;
    function dismissMenu(event) {
      if (menu.current?.contains(event.target) || menuToggle.current?.contains(event.target) ||
          event.target.closest('.language-menu')) return;
      setOpen(false);
    }
    const desktop = window.matchMedia('(min-width: 851px)');
    const closeMenu = () => setOpen(false);
    desktop.addEventListener('change', closeMenu);
    document.addEventListener('pointerdown', dismissMenu);
    return () => {
      desktop.removeEventListener('change', closeMenu);
      document.removeEventListener('pointerdown', dismissMenu);
    };
  }, [open]);

  useEffect(() => {
    function dismiss(event) {
      if (account.current?.open && !account.current.contains(event.target)) {
        account.current.open = false;
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, []);

  return (
    <header className="site-header" onKeyDown={event => {
      if (open && event.key === 'Escape' && !event.target.closest('.language-menu')) {
        setOpen(false);
        menuToggle.current.focus();
      }
    }}>
      <div className="nav-wrap container">
        {showBack ? <BackHome /> : <Brand />}
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, section]) => (
            <HomeLink key={section} section={section}>
              {label}
            </HomeLink>
          ))}
          <a href="/mood">Mood Journal</a>
        </nav>
        <div className="nav-actions">
          <LanguagePicker />
          {!loading && (user || !hideLogin) && (
            <details className="account-menu" ref={account} onToggle={event => { if (event.currentTarget.open) setOpen(false); }}
              onKeyDown={event => {
              if (event.key === 'Escape' && account.current.open) {
                account.current.open = false;
                account.current.querySelector('summary').focus();
              }
            }}>
              <summary aria-label={user ? `Account menu for ${displayName}` : 'Account menu'}>
                <Avatar />
              </summary>
              {user ? <AccountDetails user={user} /> : <GuestProfile />}
            </details>
          )}
        </div>
        <button
          ref={menuToggle}
          className="menu-toggle"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <nav
        ref={menu}
        id="mobile-menu"
        className={`mobile-nav ${open ? 'is-open' : ''}`}
        aria-label="Mobile navigation"
        hidden={!open}
      >
        {links.map(([label, section]) => (
          <HomeLink key={section} section={section} onClick={() => setOpen(false)}>
            {label}
          </HomeLink>
        ))}
        <a href="/mood">Mood Journal</a>
        <LanguagePicker />
      </nav>
    </header>
  );
}

function GuestProfile() {
  return (
    <div className="account-details">
      <a className="profile-link" href="/login?next=/profile">
        <UserRound size={17} aria-hidden="true" /> My profile
      </a>
      <a className="profile-link" href="/login">
        <LogIn size={17} aria-hidden="true" /> Sign in
      </a>
    </div>
  );
}

function AccountDetails({ user }) {
  const { signOut, displayName } = useAuth();
  const [error, setError] = useState(false);

  return (
    <div className="account-details">
      <div className="account-identity">
        <Avatar />
        <div>
          <strong>{displayName}</strong>
          <div>{user.email}</div>
        </div>
      </div>
      <a className="profile-link" href="/profile">
        <UserRound size={17} aria-hidden="true" /> My profile
      </a>
      <button type="button" onClick={async () => {
        setError(false);
        try { await signOut(); } catch { setError(true); }
      }}>
        <LogOut size={17} aria-hidden="true" /> Sign out
      </button>
      {error && <p role="alert">Could not sign out. Please try again.</p>}
    </div>
  );
}