import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import Button from '../components/Button';
import Input from '../components/Input';
import Notice from '../components/Notice';
import { Wordmark } from '../components/Shell';
import { useAuth } from '../auth/AuthContext';
import { errorMessage } from '../lib/api';
import { PageSpinner } from '../components/Spinner';

export default function Login() {
  const { status, login } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (status === 'checking') return <PageSpinner label="Checking your session" />;
  if (status === 'in') return <Navigate to="/packages" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(password);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-7 text-center">
          <div className="inline-flex"><Wordmark /></div>
          <p className="mt-3 text-sm text-ink-500">Hub administration</p>
        </div>
        <form onSubmit={onSubmit} className="rounded-panel border border-ink-200 bg-white p-6 shadow-card">
          <Input
            label="Password"
            type="password"
            revealable
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            data-autofocus
            required
          />
          {error && <Notice tone="critical" className="mt-4">{error}</Notice>}
          <Button type="submit" block loading={busy} className="mt-5">Enter</Button>
        </form>
      </div>
    </div>
  );
}
