import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [devToken, setDevToken] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success(data.message);
      if (data.devResetToken) setDevToken(data.devResetToken);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="card w-full p-8">
        <h1 className="text-2xl font-bold text-forest-800">Forgot Password</h1>
        <p className="mt-1 text-sm text-stone-500">
          Enter your registered email to receive a password reset link.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="input-field"
          />
          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
        {devToken && (
          <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
            Dev Mode Reset Link:{' '}
            <Link to={`/reset-password/${devToken}`} className="font-semibold underline">
              Reset Password Now
            </Link>
          </div>
        )}
        <Link to="/login" className="mt-5 block text-center text-xs font-semibold text-forest hover:underline">
          Back to Login
        </Link>
      </div>
    </div>
  );
}
