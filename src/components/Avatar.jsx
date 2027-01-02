import { UserRound } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';

export default function Avatar({ preview }) {
  const { avatarUrl } = useAuth();
  const [failedUrl, setFailedUrl] = useState(null);
  const url = preview === undefined ? avatarUrl : preview;
  return url && url !== failedUrl ? (
    <img className="account-avatar" src={url} alt="" referrerPolicy="no-referrer" onError={() => setFailedUrl(url)} />
  ) : (
    <span className="account-avatar" aria-hidden="true">
      <UserRound size="46%" />
    </span>
  );
}
