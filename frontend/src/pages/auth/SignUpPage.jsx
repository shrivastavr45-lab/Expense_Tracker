import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';

export default function SignUpPage() {
  const [form, setForm]       = useState({ username:'', email:'', password:'', firstName:'', lastName:'' });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const navigate              = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.username || form.username.length < 3) e.username = 'Min 3 characters';
    if (!form.email)    e.email    = 'Valid email required';
    if (!form.password || form.password.length < 8) e.password = 'Min 8 characters';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setLoading(true);
    try {
      await authApi.signUp(form);
      toast.success('Account created! Check your email to verify.');
      navigate('/signin');
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Sign up failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const f = (field) => ({
    value: form[field],
    onChange: e => { setForm(p => ({ ...p, [field]: e.target.value })); setErrors(p => ({ ...p, [field]: '' })); },
    error: errors[field],
  });

  return (
    <>
      <h2 className="text-xl font-bold text-gray-900 mb-6">Create your account</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="First name" placeholder="John" {...f('firstName')} />
          <Input label="Last name"  placeholder="Doe"  {...f('lastName')}  />
        </div>
        <Input label="Username" placeholder="johndoe" {...f('username')} />
        <Input label="Email" type="email" placeholder="you@example.com" {...f('email')} />
        <Input label="Password" type="password" placeholder="Min 8 characters" {...f('password')} />
        <Button type="submit" loading={loading} className="w-full justify-center py-2.5">
          Create Account
        </Button>
      </form>
      <p className="text-center text-sm text-gray-500 mt-6">
        Already have an account?{' '}
        <Link to="/signin" className="text-primary-600 font-medium hover:underline">Sign in</Link>
      </p>
    </>
  );
}
