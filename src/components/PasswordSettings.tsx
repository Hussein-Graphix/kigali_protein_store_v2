import { useState } from 'react';
import type { FormEvent } from 'react';
import { KeyRound, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PasswordField from './PasswordField';

export default function PasswordSettings() {
  const { updatePassword } = useAuth();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const currentPassword = String(form.get('currentPassword') || '');
    const password = String(form.get('password') || '');
    const confirmation = String(form.get('confirmation') || '');
    setError('');
    setNotice('');

    if (password !== confirmation) {
      setError('The new passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await updatePassword(password, currentPassword);
      if (!result.success) {
        setError(result.message || 'Unable to update your password.');
        return;
      }
      formElement.reset();
      setNotice('Your password has been updated.');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to update your password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="p-6 card">
      <div className="flex items-center gap-2">
        <KeyRound size={18} className="text-orange-400" />
        <h2 className="text-xl font-bold text-white">Change password</h2>
      </div>
      <p className="mt-1 mb-5 text-sm text-zinc-400">Confirm your current password before choosing a new one.</p>
      <form onSubmit={(event) => void submit(event)} className="max-w-xl space-y-4">
        <label className="block text-sm text-zinc-300">
          Current password
          <PasswordField required minLength={6} name="currentPassword" autoComplete="current-password" className="mt-1" />
        </label>
        <label className="block text-sm text-zinc-300">
          New password
          <PasswordField required minLength={6} name="password" autoComplete="new-password" className="mt-1" />
        </label>
        <label className="block text-sm text-zinc-300">
          Confirm new password
          <PasswordField required minLength={6} name="confirmation" autoComplete="new-password" className="mt-1" />
        </label>
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        {notice && <p role="status" className="text-sm text-green-400">{notice}</p>}
        <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60">
          <Save size={16} />
          {submitting ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </section>
  );
}