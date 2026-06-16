import { useState } from 'react';
import { Link }     from 'react-router-dom';
import api          from '../services/api';
import { useApi }   from '../hooks/useApi';
import StatCard     from '../components/shared/StatCard';
import Spinner      from '../components/shared/Spinner';
import toast        from 'react-hot-toast';
import { formatDate, statusBadge, domainColor, DOMAINS, SKILLS, initials, avatarColor } from '../utils/helpers';

const TABS = ['Volunteers', 'Campaigns', 'Assignments'];

export default function AdminPanel() {
  const [tab, setTab] = useState(0);
  const { data: overview } = useApi('/analytics/overview');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Admin panel</h1>
        <div className="flex gap-2">
          <Link to="/admin/analytics" className="btn-secondary">
            <i className="ti ti-chart-bar" /> Analytics
          </Link>
          <a href="/api/reports/volunteers" target="_blank" rel="noreferrer" className="btn-secondary">
            <i className="ti ti-download" /> Export CSV
          </a>
        </div>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatCard label="Pending approval"  value={overview?.pendingVolunteers  ?? '—'} icon="clock"    color="amber" />
        <StatCard label="Total volunteers"  value={overview?.totalVolunteers    ?? '—'} icon="users"    color="green" />
        <StatCard label="Active campaigns"  value={overview?.activeCampaigns    ?? '—'} icon="layout"   color="green" />
        <StatCard label="Total hours"       value={overview?.totalHours         ?? '—'} icon="clock-hour-4" color="purple" />
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-gray-100 mb-6">
        {TABS.map((t, i) => (
          <button key={t} onClick={() => setTab(i)}
            className={`px-4 py-2.5 text-sm border-b-2 -mb-px transition-colors ${
              tab === i
                ? 'border-green-500 text-green-700 font-medium'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 0 && <VolunteersTab />}
      {tab === 1 && <CampaignsTab />}
      {tab === 2 && <AssignmentsTab />}
    </div>
  );
}

/* ── VOLUNTEERS ─────────────────────────────────── */
function VolunteersTab() {
  const [status, setStatus] = useState('pending');
  const { data, loading, refetch } = useApi(`/volunteers?status=${status}&limit=50`);

  const approve = async (id) => {
    try {
      await api.put(`/volunteers/${id}/approve`);
      toast.success('Volunteer approved');
      refetch();
    } catch { toast.error('Failed to approve'); }
  };

  const reject = async (id) => {
    const reason = prompt('Reason for rejection (optional):');
    try {
      await api.put(`/volunteers/${id}/reject`, { reason });
      toast.success('Volunteer rejected');
      refetch();
    } catch { toast.error('Failed to reject'); }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <p className="section-label mb-0">Volunteers</p>
        <select className="form-input w-auto text-xs"
          value={status} onChange={e => setStatus(e.target.value)}>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="">All</option>
        </select>
      </div>

      {loading ? <Spinner fullPage={false} /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {['Name', 'Skills', 'City', 'Applied', 'Status', ''].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-gray-400 uppercase tracking-wide pb-3 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(data || []).map(v => (
                <tr key={v._id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${avatarColor(v.name)}`}>
                        {initials(v.name)}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{v.name}</div>
                        <div className="text-xs text-gray-400">{v.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex flex-wrap gap-1">
                      {(v.skills || []).slice(0, 2).map(s => (
                        <span key={s} className="badge-gray text-[10px]">{s}</span>
                      ))}
                      {(v.skills || []).length > 2 && <span className="text-xs text-gray-400">+{v.skills.length - 2}</span>}
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-gray-500 text-xs">{v.city || '—'}</td>
                  <td className="py-3 pr-4 text-gray-400 text-xs">{formatDate(v.createdAt)}</td>
                  <td className="py-3 pr-4">
                    <span className={statusBadge(v.status)}>{v.status}</span>
                  </td>
                  <td className="py-3">
                    {v.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => approve(v._id)}
                          className="px-2.5 py-1 bg-green-50 text-green-700 border border-green-200 rounded text-xs hover:bg-green-100 transition-colors">
                          Approve
                        </button>
                        <button onClick={() => reject(v._id)}
                          className="px-2.5 py-1 bg-red-50 text-red-600 border border-red-200 rounded text-xs hover:bg-red-100 transition-colors">
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {(data || []).length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-sm text-gray-400">No volunteers in this status</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ── CAMPAIGNS ───────────────────────────────────── */
function CampaignsTab() {
  const { data: campaigns, loading, refetch } = useApi('/campaigns?limit=50');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', domain: 'Environment',
    location: '', targetHours: '', status: 'active',
    requiredSkills: [], maxVolunteers: 50,
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/campaigns', form);
      toast.success('Campaign created');
      setShowForm(false);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create campaign');
    }
  };

  const toggleStatus = async (id, current) => {
    const next = current === 'active' ? 'completed' : 'active';
    try {
      await api.put(`/campaigns/${id}`, { status: next });
      toast.success(`Campaign marked as ${next}`);
      refetch();
    } catch { toast.error('Update failed'); }
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={() => setShowForm(s => !s)} className="btn-primary">
          <i className={`ti ti-${showForm ? 'x' : 'plus'}`} /> {showForm ? 'Cancel' : 'New campaign'}
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <form onSubmit={handleCreate} className="card mb-4 space-y-4">
          <p className="section-label">New campaign</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="form-label">Title</label>
              <input required className="form-input" placeholder="Yamuna River Restoration"
                value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">Domain</label>
              <select className="form-input"
                value={form.domain} onChange={e => setForm(p => ({ ...p, domain: e.target.value }))}>
                {DOMAINS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Location</label>
              <input className="form-input" placeholder="Delhi NCR"
                value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">Target hours</label>
              <input type="number" className="form-input" placeholder="5000"
                value={form.targetHours} onChange={e => setForm(p => ({ ...p, targetHours: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">Max volunteers</label>
              <input type="number" className="form-input" placeholder="50"
                value={form.maxVolunteers} onChange={e => setForm(p => ({ ...p, maxVolunteers: e.target.value }))} />
            </div>
            <div className="col-span-2">
              <label className="form-label">Description</label>
              <textarea rows={2} className="form-input resize-none" placeholder="What is this campaign about?"
                value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary"><i className="ti ti-check" /> Create campaign</button>
          </div>
        </form>
      )}

      {loading ? <Spinner fullPage={false} /> : (
        <div className="space-y-3">
          {(campaigns || []).map(c => (
            <div key={c._id} className="card flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm text-gray-900">{c.title}</span>
                  <span className={domainColor(c.domain)}>{c.domain}</span>
                </div>
                <div className="text-xs text-gray-400">{c.location} · {c.assignments?.length || 0} volunteers</div>
                {/* Progress bar */}
                <div className="mt-2 w-full max-w-xs">
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full transition-all"
                      style={{ width: `${Math.min(100, Math.round(((c.totalHours || 0) / (c.targetHours || 1)) * 100))}%` }} />
                  </div>
                  <div className="text-[10px] text-gray-400 mt-1">
                    {c.totalHours || 0} / {c.targetHours || 0} hrs
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={statusBadge(c.status)}>{c.status}</span>
                <button onClick={() => toggleStatus(c._id, c.status)}
                  className="btn-secondary text-xs py-1 px-2">
                  Toggle
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── ASSIGNMENTS ─────────────────────────────────── */
function AssignmentsTab() {
  const { data: volunteers } = useApi('/volunteers?status=approved&limit=100');
  const { data: campaigns  } = useApi('/campaigns?status=active&limit=50');
  const [form, setForm] = useState({ volunteerId: '', campaignId: '', role: 'Field Volunteer' });
  const [loading, setLoading] = useState(false);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!form.volunteerId || !form.campaignId) { toast.error('Select volunteer and campaign'); return; }
    setLoading(true);
    try {
      await api.post(`/campaigns/${form.campaignId}/assign`, {
        volunteerId: form.volunteerId, role: form.role,
      });
      toast.success('Volunteer assigned successfully!');
      setForm(p => ({ ...p, volunteerId: '', campaignId: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="card max-w-lg">
      <p className="section-label">Assign volunteer to campaign</p>
      <form onSubmit={handleAssign} className="space-y-4">
        <div>
          <label className="form-label">Volunteer</label>
          <select className="form-input"
            value={form.volunteerId} onChange={e => setForm(p => ({ ...p, volunteerId: e.target.value }))}>
            <option value="">Select volunteer</option>
            {(volunteers || []).map(v => (
              <option key={v._id} value={v._id}>{v.name} — {v.city}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label">Campaign</label>
          <select className="form-input"
            value={form.campaignId} onChange={e => setForm(p => ({ ...p, campaignId: e.target.value }))}>
            <option value="">Select campaign</option>
            {(campaigns || []).map(c => (
              <option key={c._id} value={c._id}>{c.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label">Role</label>
          <select className="form-input"
            value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
            <option>Field Volunteer</option>
            <option>Team Lead</option>
            <option>Coordinator</option>
          </select>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
          {loading
            ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : <><i className="ti ti-check" /> Assign volunteer</>}
        </button>
      </form>
    </div>
  );
}
