import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import Spinner from '../../components/common/Spinner';
import { CheckCircle, XCircle } from 'lucide-react';

export default function VerifyEmailPage() {
  const [params]  = useSearchParams();
  const [status, setStatus] = useState('loading');
  const token     = params.get('token');

  useEffect(() => {
    if (!token) { setStatus('error'); return; }
    authApi.verifyEmail(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  if (status === 'loading') return (
    <div className="flex flex-col items-center gap-4 py-8">
      <Spinner size="lg" />
      <p className="text-gray-600">Verifying your email…</p>
    </div>
  );

  if (status === 'success') return (
    <div className="text-center">
      <CheckCircle size={52} className="text-green-500 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-gray-900 mb-2">Email verified!</h2>
      <p className="text-gray-500 text-sm mb-6">Your account is now active. You can sign in.</p>
      <Link to="/signin" className="btn-primary inline-flex">Go to Sign In</Link>
    </div>
  );

  return (
    <div className="text-center">
      <XCircle size={52} className="text-red-500 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-gray-900 mb-2">Verification failed</h2>
      <p className="text-gray-500 text-sm mb-6">The link is invalid or has expired.</p>
      <Link to="/signin" className="btn-primary inline-flex">Back to Sign In</Link>
    </div>
  );
}
