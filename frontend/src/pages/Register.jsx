import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { SKILLS, INTERESTS, AVAILABILITY } from '../utils/helpers';

const STEPS = ['Personal info', 'Skills & availability', 'Final step'];

export default function Register() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [step,    setStep]    = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', city: '', occupation: '',
    skills: [], availability: [], interests: [], motivation: '',
  });

  const set = (field, val) => setForm(p => ({ ...p, [field]: val }));

  const toggleTag = (field, val) => {
    setForm(p => ({
      ...p,
      [field]: p[field].includes(val)
        ? p[field].filter(v => v !== val)
        : [...p[field], val],
    }));
  };

  const next = (e) => { e.preventDefault(); setStep(s => Math.min(s + 1, 2)); };
  const prev = ()  => setStep(s => Math.max(s - 1, 0));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Application submitted! Awaiting approval.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <h1 className="text-xl font-semibold text-gray-900">Create your volunteer profile</h1>
          <p className="text-sm text-gray-500 mt-1">Step {step + 1} of {STEPS.length} — {STEPS[step]}</p>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-6">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all ${
              i === step ? 'w-8 bg-green-500' : i < step ? 'w-3 bg-green-300' : 'w-3 bg-gray-200'
            }`} />
          ))}
        </div>

        <div className="card">
          {/* Step 0 — Personal info */}
          {step === 0 && (
            <form onSubmit={next} className="space-y-4">
              <p className="section-label">Personal information</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label">Full name</label>
                  <input required className="form-input" placeholder="Priya Sharma"
                    value={form.name} onChange={e => set('name', e.target.value)} />
                </div>
                <div>
                  <label className="form-label">City</label>
                  <input required className="form-input" placeholder="Delhi"
                    value={form.city} onChange={e => set('city', e.target.value)} />
                </div>
              </div>
              <div>
                <label className="form-label">Email</label>
                <input required type="email" className="form-input" placeholder="you@example.com"
                  value={form.email} onChange={e => set('email', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Password</label>
                <input required type="password" minLength={8} className="form-input" placeholder="Min. 8 characters"
                  value={form.password} onChange={e => set('password', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label">Phone (optional)</label>
                  <input className="form-input" placeholder="+91 98100 XXXXX"
                    value={form.phone} onChange={e => set('phone', e.target.value)} />
                </div>
                <div>
                  <label className="form-label">Occupation</label>
                  <input className="form-input" placeholder="Software Developer"
                    value={form.occupation} onChange={e => set('occupation', e.target.value)} />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button type="submit" className="btn-primary">
                  Continue <i className="ti ti-arrow-right" />
                </button>
              </div>
            </form>
          )}

          {/* Step 1 — Skills & availability */}
          {step === 1 && (
            <div className="space-y-5">
              <p className="section-label">Skills & availability</p>

              <div>
                <label className="form-label">Your skills <span className="normal-case text-gray-400">(select all that apply)</span></label>
                <TagCloud tags={SKILLS} selected={form.skills} onToggle={v => toggleTag('skills', v)} />
              </div>

              <div>
                <label className="form-label">Availability</label>
                <TagCloud tags={AVAILABILITY} selected={form.availability} onToggle={v => toggleTag('availability', v)} />
              </div>

              <div>
                <label className="form-label">Areas of interest</label>
                <TagCloud tags={INTERESTS} selected={form.interests} onToggle={v => toggleTag('interests', v)} />
              </div>

              <div className="flex justify-between pt-2">
                <button onClick={prev} className="btn-secondary"><i className="ti ti-arrow-left" /> Back</button>
                <button onClick={() => setStep(2)} className="btn-primary">Continue <i className="ti ti-arrow-right" /></button>
              </div>
            </div>
          )}

          {/* Step 2 — Motivation */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="section-label">Almost there</p>

              <div>
                <label className="form-label">Why do you want to volunteer? <span className="normal-case text-gray-400">(optional)</span></label>
                <textarea rows={3} className="form-input resize-none"
                  placeholder="I want to use my skills for social good..."
                  value={form.motivation} onChange={e => set('motivation', e.target.value)} />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg flex gap-2 text-xs text-amber-700">
                <i className="ti ti-info-circle flex-shrink-0 mt-0.5" />
                Your profile will be reviewed by an admin within 24 hours. You'll receive an email once approved.
              </div>

              <div className="flex justify-between pt-2">
                <button type="button" onClick={prev} className="btn-secondary"><i className="ti ti-arrow-left" /> Back</button>
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading
                    ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <><i className="ti ti-check" /> Submit application</>}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-green-600 hover:text-green-700 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

function TagCloud({ tags, selected, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2 mt-1.5">
      {tags.map(tag => (
        <button type="button" key={tag} onClick={() => onToggle(tag)}
          className={`px-3 py-1.5 rounded-full text-xs border transition-all ${
            selected.includes(tag)
              ? 'bg-green-50 border-green-300 text-green-900 font-medium'
              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-400'
          }`}>
          {tag}
        </button>
      ))}
    </div>
  );
}
