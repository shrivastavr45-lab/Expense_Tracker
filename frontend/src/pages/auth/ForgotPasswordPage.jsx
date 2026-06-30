import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';
import { CheckCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) { toast.error('Enter your email'); return; }
    setLoading(true);
    try {
      await authApi.forgotPassword({ email });
      setSent(true);
    } catch { toast.error('Something went wrong'); }
    finally  { setLoading(false); }
  };

  if (sent) return (
    <div className="text-center">
      <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-gray-900 mb-2">Check your inbox</h2>
      <p className="text-gray-500 text-sm mb-6">
        If an account with <strong>{email}</strong> exists, a reset link was sent.
      </p>
      <Link to="/signin" className="text-primary-600 font-medium hover:underline text-sm">
        Back to sign in
      </Link>
    </div>
  );

  return (
    <>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Forgot password?</h2>
      <p className="text-gray-500 text-sm mb-6">Enter your email and we'll send a reset link.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Email" type="email" placeholder="you@example.com"
          value={email} onChange={e => setEmail(e.target.value)} />
        <Button type="submit" loading={loading} className="w-full justify-center py-2.5">
          Send Reset Link
        </Button>
      </form>
      <p className="text-center text-sm text-gray-500 mt-6">
        <Link to="/signin" className="text-primary-600 font-medium hover:underline">Back to sign in</Link>
      </p>
    </>
  );
}
