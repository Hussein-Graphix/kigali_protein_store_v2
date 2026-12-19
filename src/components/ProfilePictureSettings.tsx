import { useState } from 'react';
import { Loader2, Trash2, Upload, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const avatarExtensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export default function ProfilePictureSettings() {
  const { user, updateAvatar } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (!user) return null;

  const uploadPicture = async (file: File) => {
    setError('');
    setNotice('');
    const extension = avatarExtensions[file.type];
    if (!extension) {
      setError('Choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Profile pictures must be 5 MB or smaller.');
      return;
    }
    if (!supabase || !isSupabaseConfigured) {
      setError('Profile picture upload is unavailable until Supabase is configured.');
      return;
    }

    const oldPath = user.avatarPath;
    const newPath = `${user.id}/${crypto.randomUUID()}.${extension}`;
    setBusy(true);
    try {
      const { error: uploadError } = await supabase.storage
        .from('profile-avatars')
        .upload(newPath, file, { cacheControl: '3600', contentType: file.type, upsert: false });
      if (uploadError) throw new Error(`Could not upload profile picture: ${uploadError.message}`);

      const result = await updateAvatar(newPath);
      if (!result.success) {
        const { error: cleanupError } = await supabase.storage.from('profile-avatars').remove([newPath]);
        const cleanupMessage = cleanupError ? ` The uploaded image could not be cleaned up: ${cleanupError.message}` : '';
        throw new Error(`${result.message || 'Could not save your profile picture.'}${cleanupMessage}`);
      }

      setNotice('Profile picture updated.');
      if (oldPath) {
        const { error: removeError } = await supabase.storage.from('profile-avatars').remove([oldPath]);
        if (removeError) {
          setError(`Your new picture is saved, but the previous image could not be removed: ${removeError.message}`);
        }
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Unable to update your profile picture.');
    } finally {
      setBusy(false);
    }
  };

  const removePicture = async () => {
    if (!supabase) {
      setError('Profile picture removal is unavailable until Supabase is configured.');
      return;
    }
    if (!user.avatarPath) return;
    const oldPath = user.avatarPath;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await updateAvatar(null);
      if (!result.success) {
        setError(result.message || 'Unable to remove your profile picture.');
        return;
      }
      const { error: removeError } = await supabase.storage.from('profile-avatars').remove([oldPath]);
      if (removeError) {
        setError(`Your picture was removed from your profile, but its stored file could not be deleted: ${removeError.message}`);
        return;
      }
      setNotice('Profile picture removed.');
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : 'Unable to remove your profile picture.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-700 bg-zinc-900">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={`${user.name}'s profile`} className="h-full w-full object-cover" />
          ) : (
            <UserRound size={32} className="text-zinc-500" />
          )}
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">Profile picture</h2>
          <p className="mt-1 text-sm text-zinc-500">JPG, PNG, or WebP · up to 5 MB</p>
        </div>
      </div>

      {!user.avatarAvailable ? (
        <p role="status" className="mt-4 text-sm text-amber-300">
          Apply <code>20261219040000_custom_categories_profiles_and_in_app_messaging.sql</code> to enable profile pictures.
        </p>
      ) : (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className={`btn-primary cursor-pointer py-2.5 ${busy || !isSupabaseConfigured ? 'pointer-events-none opacity-50' : ''}`}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            {busy ? 'Saving…' : user.avatarPath ? 'Change picture' : 'Upload picture'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={busy || !isSupabaseConfigured}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = '';
                if (file) void uploadPicture(file);
              }}
              className="sr-only"
            />
          </label>
          {user.avatarPath && (
            <button
              type="button"
              disabled={busy || !isSupabaseConfigured}
              onClick={() => void removePicture()}
              className="btn-outline py-2.5 disabled:opacity-50"
            >
              <Trash2 size={16} /> Remove picture
            </button>
          )}
        </div>
      )}
      {error && <p role="alert" className="mt-4 text-sm text-red-400">{error}</p>}
      {notice && <p role="status" className="mt-4 text-sm text-green-400">{notice}</p>}
    </section>
  );
}
