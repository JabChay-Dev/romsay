import GentlePausePage from './features/home/components/gentlePause/GentlePausePage';
import usePageNavigation from './components/usePageNavigation';
import useSectionMotion from './components/useSectionMotion';
import { useHomeSection } from './components/HomeLink';
import ProfilePage from './features/profile/ProfilePage';
import Navbar from './components/Navbar';
import LegalPage from './features/legal/LegalPage';
import HomePage from './features/home/HomePage';
import Footer from './components/Footer';
import LoginPage from './auth/LoginPage';
import AuthCallback from './auth/AuthCallback';
import SoraPage from './features/sora/pages/SoraPage';
import SupportDirectory from './features/support/SupportDirectory';
import { ProfessionalProfile, ProfessionalBooking } from './features/support/ProfessionalPages';
import MoodJournal from './features/mood-journal/MoodJournal'; // new

export default function App() {
  const path = usePageNavigation();
  if (path === '/login') {
    return (
      <>
        <Navbar showBack hideLogin />
        <LoginPage />
      </>
    );
  }
  if (path === '/auth/callback') return <AuthCallback />;
  return <AppContent key={path} path={path} />;
}

const routes = {
  '/gentle-pause': GentlePausePage,
  '/profile': ProfilePage,
  '/sora': SoraPage,
  '/support': SupportDirectory,
  '/mood': MoodJournal, // new
  '/terms': LegalPage,
  '/privacy': LegalPage,
};

function AppContent({ path }) {
  useHomeSection();
  useSectionMotion();
  const Page = path.match(/^\/support\/[^/]+\/booking$/)
    ? ProfessionalBooking
    : path.match(/^\/support\/[^/]+$/)
      ? ProfessionalProfile
      : routes[path] || HomePage;
  return (
    <>
      <Navbar showBack={Page !== HomePage} />
      <main><Page path={path} /></main>
      <Footer />
    </>
  );
}