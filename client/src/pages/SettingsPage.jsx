import { useState } from 'react';
import { LogOut, Save } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, logout, updateDefaults } = useAuth();
  const defaults = user?.businessDefaults || {};

  const [form, setForm] = useState({
    shopName: defaults.shopName || 'Jojo Electronic, Kooroppada, Kottayam',
    shopPhone: defaults.shopPhone || '7510450407',
    technicianName: defaults.technicianName || 'Bijo P Xaviour',
    contactNo: defaults.contactNo || '7994150407',
    accountHoldersName: defaults.accountHoldersName || 'Bijo p Xavier',
    accountNo: defaults.accountNo || '40690101011784',
    ifscCode: defaults.ifscCode || 'KLGB0040690',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });

  const [msg, setMsg] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  async function handleSaveDefaults(e) {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      const data = await apiRequest('/auth/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      updateDefaults(data.businessDefaults);
      setMsg({ type: 'success', text: 'Business & bank defaults saved.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Failed to save.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      await apiRequest('/auth/password', {
        method: 'PUT',
        body: JSON.stringify(passwords),
      });
      setPasswords({ currentPassword: '', newPassword: '' });
      setMsg({ type: 'success', text: 'Password updated successfully.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Failed to update password.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4 pb-24 md:pb-8">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Settings</h2>
        <p className="text-xs text-slate-500">
          Signed in as <span className="font-semibold">{user?.email}</span>
        </p>
      </div>

      {msg.text && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
            msg.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          {msg.text}
        </div>
      )}

      <form
        onSubmit={handleSaveDefaults}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <h3 className="text-sm font-bold text-slate-800">
          Default Invoice &amp; Bank Details
        </h3>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Shop Name
          </label>
          <input
            type="text"
            value={form.shopName}
            onChange={(e) => setForm({ ...form, shopName: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Shop Phone
            </label>
            <input
              type="text"
              value={form.shopPhone}
              onChange={(e) => setForm({ ...form, shopPhone: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Technician Contact
            </label>
            <input
              type="text"
              value={form.contactNo}
              onChange={(e) => setForm({ ...form, contactNo: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Technician Name
          </label>
          <input
            type="text"
            value={form.technicianName}
            onChange={(e) =>
              setForm({ ...form, technicianName: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Account Holder Name
          </label>
          <input
            type="text"
            value={form.accountHoldersName}
            onChange={(e) =>
              setForm({ ...form, accountHoldersName: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Account No
            </label>
            <input
              type="text"
              value={form.accountNo}
              onChange={(e) => setForm({ ...form, accountNo: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              IFSC Code
            </label>
            <input
              type="text"
              value={form.ifscCode}
              onChange={(e) => setForm({ ...form, ifscCode: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 py-3 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          Save Defaults
        </button>
      </form>

      <form
        onSubmit={handleChangePassword}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <h3 className="text-sm font-bold text-slate-800">Change Password</h3>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Current Password
          </label>
          <input
            type="password"
            required
            value={passwords.currentPassword}
            onChange={(e) =>
              setPasswords({ ...passwords, currentPassword: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            New Password (min 6 characters)
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={passwords.newPassword}
            onChange={(e) =>
              setPasswords({ ...passwords, newPassword: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100"
        >
          Update Password
        </button>
      </form>

      <button
        type="button"
        onClick={logout}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 py-3.5 text-sm font-bold text-red-700 hover:bg-red-100"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </button>
    </div>
  );
}
