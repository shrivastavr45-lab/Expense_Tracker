import { useState, useEffect } from 'react';
import { authApi } from '../../api/authApi';
import { useAuthStore } from '../../store/authStore';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import { CURRENCIES } from '../../utils/constants';
import toast from 'react-hot-toast';
import { User, Lock, Shield } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [profile, setProfile] = useState({ firstName: '', lastName: '', currency: 'USD' });
  const [pwForm, setPwForm]   = useState({ currentPassword: '', newPassword: '' });
  const [savingP, setSavP]    = useState(false);
  const [savingW, setSavW]    = useState(false);

  useEffect(() => {
    if (user) setProfile({ firstName: user.firstName ?? '', lastName: user.lastName ?? '', currency: user.currency ?? 'USD' });
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavP(true);
    try {
      await authApi.updateProfile(profile);
      updateUser(profile);
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
    finally { setSavP(false); }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 8) { toast.error('New password needs 8+ chars'); return; }
    setSavW(true);
    try {
      await authApi.changePassword(pwForm);
      toast.success('Password changed');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message ?? 'Failed'); }
    finally { setSavW(false); }
  };

  return (
    <div className="max-w-2xl space-y-6">
      {/* Profile info */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600">
            <User size={20}/>
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Personal Information</h2>
            <p className="text-sm text-gray-500">Update your profile details</p>
          </div>
        </div>

        {/* Read-only info */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-gray-50 rounded-lg px-3 py-2.5">
            <p className="text-xs text-gray-400 mb-0.5">Username</p>
            <p className="text-sm font-medium text-gray-700">@{user?.username}</p>
          </div>
          <div className="bg-gray-50 rounded-lg px-3 py-2.5">
            <p className="text-xs text-gray-400 mb-0.5">Email</p>
            <p className="text-sm font-medium text-gray-700 truncate">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="First name" value={profile.firstName} onChange={e => setProfile(p => ({ ...p, firstName: e.target.value }))} />
            <Input label="Last name"  value={profile.lastName}  onChange={e => setProfile(p => ({ ...p, lastName: e.target.value }))} />
          </div>
          <Select label="Currency" value={profile.currency} onChange={e => setProfile(p => ({ ...p, currency: e.target.value }))}>
            {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Button type="submit" loading={savingP}>Save Changes</Button>
        </form>
      </div>

      {/* Change password */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
            <Lock size={20}/>
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Change Password</h2>
            <p className="text-sm text-gray-500">Use a strong password of at least 8 characters</p>
          </div>
        </div>
        <form onSubmit={handlePasswordSave} className="space-y-4">
          <Input label="Current password" type="password" value={pwForm.currentPassword}
            onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))} />
          <Input label="New password" type="password" placeholder="Min 8 characters" value={pwForm.newPassword}
            onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))} />
          <Button type="submit" loading={savingW}>Change Password</Button>
        </form>
      </div>

      {/* Account info */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
            <Shield size={20}/>
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Account Status</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <StatusRow label="Email verified" value={user?.emailVerified ? 'Yes' : 'No'} ok={user?.emailVerified} />
          <StatusRow label="Account active" value={user?.enabled ? 'Active' : 'Disabled'} ok={user?.enabled} />
          <StatusRow label="Role" value={user?.roles?.includes('ROLE_ADMIN') ? 'Admin' : 'User'} ok />
        </div>
      </div>
    </div>
  );
}

function StatusRow({ label, value, ok }) {
  return (
    <div className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2.5">
      <span className="text-gray-500">{label}</span>
      <span className={`font-medium ${ok ? 'text-green-600' : 'text-red-500'}`}>{value}</span>
    </div>
  );
}
