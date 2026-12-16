import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

const modes = ['Video Call', 'Voice Call', 'In-Person Clinic'];
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const slots = ['09:00', '11:00', '14:00', '16:00', '18:00'];
const toggle = (items, item) => items.includes(item) ? items.filter((value) => value !== item) : [...items, item];

export default function DoctorProfileEditor() {
  const { authToken } = useAuth();
  const { showToast } = useApp();
  const [form, setForm] = useState({ bio: '', specialties: '', languages: 'Nepali, English', consultationModes: [], feeNpr: '', city: '', availableDays: [], availableSlots: [] });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${authToken}` } })
      .then((r) => r.json())
      .then(({ user }) => setForm((f) => ({
        ...f, bio: user.bio || '', specialties: (user.specialties || []).join(', '),
        languages: (user.languages || []).join(', '), consultationModes: user.consultationModes || [],
        feeNpr: user.feeNpr || '', city: user.city || '', availableDays: user.availableDays || [], availableSlots: user.availableSlots || []
      })))
      .catch(() => showToast('Could not load your saved professional profile.', 'error'));
  }, [authToken]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const save = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const response = await fetch('/api/doctor/profile', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ ...form, specialties: form.specialties.split(',').map((s) => s.trim()).filter(Boolean), languages: form.languages.split(',').map((s) => s.trim()).filter(Boolean), feeNpr: Number(form.feeNpr) })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save profile.');
      window.dispatchEvent(new Event('fluorain:professionals-updated'));
      showToast('Profile saved. Patients can book after an admin verifies your credentials.');
    } catch (error) { showToast(error.message, 'error'); }
    finally { setSaving(false); }
  };

  const picker = (title, key, options) => <fieldset className="space-y-2"><legend className="text-xs font-bold text-slate-700">{title}</legend><div className="flex flex-wrap gap-2">{options.map((item) => <label key={item} className={`cursor-pointer rounded-lg border px-3 py-2 text-xs ${form[key].includes(item) ? 'border-sky-500 bg-sky-50 text-sky-900' : 'border-slate-200 text-slate-600'}`}><input className="sr-only" type="checkbox" checked={form[key].includes(item)} onChange={() => set(key, toggle(form[key], item))} />{item}</label>)}</div></fieldset>;

  return <form onSubmit={save} className="max-w-3xl space-y-6 rounded-3xl border border-sky-200 bg-white p-6 shadow-soft sm:p-8">
    <div><h2 className="text-xl font-bold text-[#0F2942]">Professional profile & booking details</h2><p className="mt-1 text-sm text-slate-600">Complete these details so patients can understand your services and book an available session.</p></div>
    <label className="block text-xs font-semibold text-slate-700">Professional bio<textarea required minLength={20} maxLength={1000} value={form.bio} onChange={(e) => set('bio', e.target.value)} rows={4} className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm" placeholder="Describe your approach and experience (at least 20 characters)" /></label>
    <div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-semibold text-slate-700">Specialties (comma separated)<input required value={form.specialties} onChange={(e) => set('specialties', e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm" placeholder="Anxiety, academic stress" /></label><label className="text-xs font-semibold text-slate-700">Languages (comma separated)<input required value={form.languages} onChange={(e) => set('languages', e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm" placeholder="Nepali, English" /></label><label className="text-xs font-semibold text-slate-700">Practice location<input required value={form.city} onChange={(e) => set('city', e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm" placeholder="Kathmandu, Nepal" /></label><label className="text-xs font-semibold text-slate-700">Session fee (NPR)<input required type="number" min="1" value={form.feeNpr} onChange={(e) => set('feeNpr', e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm" /></label></div>
    {picker('Consultation modes', 'consultationModes', modes)}{picker('Available weekdays', 'availableDays', days)}{picker('Available appointment times', 'availableSlots', slots)}
    <button disabled={saving} className="rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-60">{saving ? 'Saving…' : 'Save professional profile'}</button>
  </form>;
}
