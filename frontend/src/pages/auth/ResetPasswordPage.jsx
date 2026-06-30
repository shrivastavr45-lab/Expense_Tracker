import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';

export default function ResetPasswordPage() {
  const [params]            = useSearchParams();
  const [password, setPass] = useState('');
  const [loading, setLoad]  = useState(false);
  const navigate            = useNavigate();
  const token               = params.get('token');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) { toast.error('Min 8 characters'); return; }
    if (!token)              { toast.error('Invalid reset link'); return; }
    setLoad(true);
    try {
      await authApi.resetPassword({ token, newPassword: password });
      toast.success('Password reset! Please sign in.');
      navigate('/signin');
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Reset failed');
    } finally { setLoad(false); }
  };

  return (
    <>
      <h2 className="text-xl font-bold text-gray-900 mb-6">Set new password</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="New password" type="password" placeholder="Min 8 characters"
          value={password} onChange={e => setPass(e.target.value)} />
        <Button type="submit" loading={loading} className="w-full justify-center py-2.5">
          Reset Password
        </Button>
      </form>
      <p className="text-center text-sm text-gray-500 mt-6">
        <Link to="/signin" className="text-primary-600 font-medium hover:underline">Back to sign in</Link>
      </p>
    </>
  );
}
