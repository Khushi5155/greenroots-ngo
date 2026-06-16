import { useState } from 'react';
import { useApi }   from '../hooks/useApi';
import { useAuth }  from '../context/AuthContext';
import api          from '../services/api';
import Spinner      from '../components/shared/Spinner';
import toast        from 'react-hot-toast';
import { domainColor, statusBadge, DOMAINS } from '../utils/helpers';

export default function Campaigns() {
  const { user }  = useAuth();
  const [domain, setDomain]   = useState('');
  const [status, setStatus]   = useState('active');
  const { data: campaigns, loading } = useApi(`/campaigns?status=${status}&domain=${domain}&limit=20`);

  const handleRegister = async (eventId) => {
    if (!user) { toast.error('Please login to register for events'); return; }
    if (user.status !== 'approved') { toast.error('Your account is pending approval'); return; }
    try {
      await api.post(`/events/${eventId}/register`);
      toast.success('Registered successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Active campaigns</h1>
          <p className="text-sm text-gray-500 mt-0.5">Find meaningful work that fits your schedule</p>
        </div>
        <div className="flex gap-2">
          <select className="form-input w-auto text-xs"
            value={domain} onChange={e => setDomain(e.target.value)}>
            <option value="">All domains</option>
            {DOMAINS.map(d => <option key={d}>{d}</option>)}
          </select>
          <select className="form-input w-auto text-xs"
            value={status} onChange={e => setStatus(e.target.value)}>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="">All</option>
          </select>
        </div>
      </div>

      {loading ? <Spinner /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(campaigns || []).map(c => (
            <CampaignCard key={c._id} campaign={c} onRegister={handleRegister} user={user} />
          ))}
          {(campaigns || []).length === 0 && (
            <div className="col-span-3 text-center py-12 text-gray-400">
              <i className="ti ti-layout-grid-remove text-4xl" />
              <p className="mt-2 text-sm">No campaigns found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CampaignCard({ campaign: c, user }) {
  const progress = c.targetHours
    ? Math.min(100, Math.round((c.totalHours / c.targetHours) * 100))
    : 0;

  return (
    <div className="card flex flex-col hover:border-green-200 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <span className={domainColor(c.domain)}>{c.domain}</span>
        <span className={statusBadge(c.status)}>{c.status}</span>
      </div>

      <h3 className="font-medium text-gray-900 mb-1.5">{c.title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed flex-1 mb-3 line-clamp-2">
        {c.description}
      </p>

      {c.location && (
        <div className="text-xs text-gray-400 mb-3">
          <i className="ti ti-map-pin text-[10px]" /> {c.location}
        </div>
      )}

      {/* Required skills */}
      {(c.requiredSkills || []).length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {c.requiredSkills.slice(0, 3).map(s => (
            <span key={s} className="badge-gray text-[10px]">{s}</span>
          ))}
        </div>
      )}

      {/* Progress bar */}
      {c.targetHours > 0 && (
        <div className="mb-4">
          <div className="flex justify-between text-[10px] text-gray-400 mb-1">
            <span>{c.totalHours?.toLocaleString('en-IN')} hrs contributed</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
        <div className="text-xs text-gray-400">
          <i className="ti ti-users text-[10px]" /> {c.assignments?.length || 0} volunteers
        </div>
        {user && user.status === 'approved' ? (
          <button className="btn-primary text-xs py-1.5 px-3">
            <i className="ti ti-user-plus" /> Join
          </button>
        ) : !user ? (
          <a href="/register" className="btn-secondary text-xs py-1.5 px-3">
            Sign up to join
          </a>
        ) : null}
      </div>
    </div>
  );
}
