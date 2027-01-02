import { useEffect, useState } from 'react';
import { ArrowUp, ChevronDown, FileText, ShieldCheck } from 'lucide-react';
import './legal.css';

const operator = import.meta.env.VITE_LEGAL_OPERATOR || 'Romsay';
const email = import.meta.env.VITE_LEGAL_EMAIL;

const terms = [
  ['using-romsay', 'Using Romsay',
    <>These terms cover the Romsay website, Sora chat and the support directory operated by {operator}. By using these features, you agree to these terms. If you disagree, stop using the service. Read the <a href="/privacy">Privacy Policy</a> before sharing information.</>,
    <>You can browse the <a href="/support">support directory</a> without an account. You must be at least 18 to use Sora chat, including the chat on the homepage. If you are younger, you can still look up support with someone you trust.</>],
  ['wellbeing', 'Well-being and urgent help',
    'Romsay offers general emotional support. It does not diagnose conditions, prescribe treatment or establish a relationship with a clinician. Speak with a qualified professional about your health or treatment.',
    'Nobody monitors this chat for emergencies. Sora cannot call for help, contact a provider or arrange an appointment. If you are in immediate danger, contact local emergency services or someone nearby who can help.'],
  ['account', 'Your account',
    'Use your own Google account. Keep sign-in credentials private and sign out on shared devices. If you suspect someone else has access, secure your Google account and sign out of Romsay. Signing out leaves your saved conversations in your account.'],
  ['chat', 'Talking with Sora',
    'Sora generates replies using AI. It can misunderstand you, miss important context or give inaccurate information in either language. Check important information before acting on it. Do not rely on a reply to make a medical or safety decision.',
    'Use general descriptions. Keep names, addresses, contact details, medical records and confidential information out of chat. Only share material you have permission to use.'],
  ['directory', 'Directory listings',
    'Romsay lists public contact details for independent providers. A source check covers published contact information only. It does not verify credentials, quality or current availability.',
    'Confirm qualifications, costs, languages and appointment times directly with a provider. Calls, emails and visits to linked sites are handled by those services under their own terms. You decide whether to contact them.'],
  ['conduct', 'Acceptable use',
    'Do not use Romsay to threaten, exploit or harass anyone, impersonate another person, disclose someone else’s private information or break the law.',
    'Do not bypass access controls, try to read other users’ conversations, disrupt the service or collect directory contacts for spam. Access may be restricted to protect people or respond to misuse.'],
  ['content', 'Your content and our materials',
    'You retain your rights in the messages you write. You give Romsay permission to store, process and share them with service providers as needed to deliver chat, as described in the Privacy Policy. AI replies may resemble replies given to other people.',
    'Romsay and its contributors retain their rights in the site design, branding and original materials. You may use the site for personal purposes. Respect any separate licenses and the rights of directory providers.'],
  ['availability', 'Availability and responsibility',
    'Features may change, be interrupted or become unavailable. We cannot guarantee uninterrupted access, accurate replies or a particular outcome. You may stop using Romsay at any time. Clear saved chat separately if you want to remove it.',
    'To the extent permitted by law, Romsay is not responsible for indirect losses arising from use of the site or independent providers. These terms do not restrict rights or remedies that the law protects.'],
  ['changes', 'Changes and questions',
    'We will post revisions on this page and update the date above. Review changes before continuing to use Romsay. If a provision cannot be enforced, the remaining terms continue to apply.'],
];

const privacy = [
  ['overview', 'Who this covers',
    <>This policy explains how {operator} handles information when you browse Romsay, sign in or talk with Sora. Browsing the <a href="/support">support directory</a> does not require an account. Sora chat is for adults aged 18 and over.</>],
  ['browsing', 'Browsing and device data',
    'Your browser sends technical information such as your IP address, browser type, requested page and request time to the services that deliver the site. Hosting services may keep request logs for reliability and security. Fonts load from Google Fonts, which receives the network information needed to deliver them.',
    'Directory searches and filters run in your browser. Copying a number places it on your device clipboard. Calling, emailing or opening a provider’s website connects you directly with that provider or your chosen app.'],
  ['sign-in', 'Sign-in and storage',
    'You can save optional details such as your first and last names, photo, gender, birthday, pronouns and bio in your Romsay profile. We store these in Supabase. You can clear individual fields and save your changes in My profile.',
    'Google sign-in and Supabase authentication provide an account identifier, email address and available profile details such as your name and photo. We use them to authenticate you, display your account and associate your saved conversation with you.',
    'We store mood ratings, journal text and timestamps in Supabase under your account. You can delete individual journal entries or clear all moods and journal entries on the Mood page. Older browser records stay on your device until you import them or clear browser storage.',
    'Session information is stored in your browser so you can stay signed in. Sign out before leaving a shared device. Clearing browser storage may sign you out but does not delete saved messages.'],
  ['messages', 'How Sora handles messages',
    'If you enable profile personalization in My profile, Sora can send your first name, pronouns and bio to Google Gemini during chat. Turning it off stops future profile sharing. Details in existing messages may remain in chat history.',
    'When you send a message, Romsay saves it to your account before requesting a reply. The chat service processes up to 19 recent messages and short excerpts from up to 10 earlier messages you wrote. This helps Sora follow the conversation and respond to safety concerns.',
    'To generate a response, Romsay may send that context to a third-party AI processor. Depending on the service plan, messages and replies may be retained, reviewed by people or used to improve models. Do not send personal, sensitive or confidential information, including records or details that identify you or anyone else.',
    'Saved data includes message text, replies, timestamps, delivery status, safety flags and suggested page links. A message may remain saved even if Sora fails to answer.'],
  ['sharing', 'Who receives information',
    'Romsay uses service providers for hosting, authentication, database storage and AI processing. They may process information outside Cambodia under different privacy rules. We may also disclose information when legally required or necessary to protect the service from abuse.',
    'Sora does not automatically forward your chat to listed professionals, family members or emergency responders. Do not treat a chat as a confidential clinical consultation.'],
  ['retention', 'Keeping and clearing data',
    <>Open <a href="/sora">Sora</a> while signed in to review saved messages. Choose <strong>Clear chat</strong> and confirm to remove the messages from your current conversation. You cannot undo this action. Minimizing the widget, closing a tab or signing out does not clear chat.</>,
    'Messages stay in your account until cleared. Clearing them does not delete your account, the conversation identifier or independent provider records. Security logs and backups may remain for separate retention periods.'],
  ['choices', 'Your choices and requests',
    'You can browse without signing in, update profile details through Google, sign out or clear your chat. Disconnecting Google sign-in does not erase your Romsay account.',
    'Depending on applicable law, you may request access, correction, a copy, deletion or limits on processing. For account deletion or a privacy concern, use the contact information below. We may need to verify your identity. Never send passwords, sign-in codes or chat transcripts with a request.'],
  ['safety', 'Security and younger visitors',
    'Romsay uses authenticated requests for chat. No online service can guarantee complete security. Protect access to your device and avoid entering identifying details.',
    'If you are under 18, use the public directory instead of Sora. If you believe a child has submitted information, raise a privacy request without including sensitive details about the child.'],
  ['changes', 'Policy updates',
    'We will revise this page and its date when our practices change. Check the current policy before sharing information with Sora.'],
];

export default function LegalPage({ path }) {
  const [expanded, setExpanded] = useState(false);
  const isPrivacy = path === '/privacy';
  const sections = isPrivacy ? privacy : terms;
  const title = isPrivacy ? 'Privacy Policy' : 'Terms of Use';
  const Icon = isPrivacy ? ShieldCheck : FileText;
  useEffect(() => {
    const previous = document.title;
    document.title = title + ' | Romsay';
    return () => { document.title = previous; };
  }, [title]);

  return (
    <article className="legal container" id="legal-top">
      <header>
        <span className="legal-mark"><Icon size={26} aria-hidden="true" /></span>
        <h1>{isPrivacy ? 'Privacy ' : 'Terms of '}<em>{isPrivacy ? 'Policy' : 'Use'}</em></h1>
        <p>Last updated <time dateTime="2027-01-02">2 January 2027</time></p>
      </header>
      <div className="legal-layout">
        <nav aria-label="On this page">
          <h2>On this page</h2>
          <button aria-expanded={expanded} aria-controls="legal-index" onClick={() => setExpanded(!expanded)}>
            On this page <ChevronDown size={17} aria-hidden="true" />
          </button>
          <div id="legal-index">
            {sections.map(([id, heading]) => <a key={id} href={'#' + id}>{heading}</a>)}
            <a href="#contact">Contact</a>
          </div>
        </nav>
        <div className="legal-copy">
          {sections.map(([id, heading, ...paragraphs]) => (
            <section id={id} key={id}>
              <h2>{heading}</h2>
              {paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
            </section>
          ))}
          <section id="contact">
            <h2>Contact</h2>
            {email ? <p>For questions or requests, email {operator} at <a href={'mailto:' + email}>{email}</a>.</p> :
              <p>{operator} has no published private contact address yet. Please keep personal information out of public comments and issue reports.</p>}
            <p>Directory providers cannot access or change your Romsay account.</p>
          </section>
          <div className="legal-end">
            <a href={isPrivacy ? '/terms' : '/privacy'}>{isPrivacy ? 'Terms of Use' : 'Privacy Policy'}</a>
            <a href="#legal-top">Back to top <ArrowUp size={15} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </article>
  );
}
