import { useApi }  from '../hooks/useApi';
import StatCard    from '../components/shared/StatCard';
import Spinner     from '../components/shared/Spinner';
import { formatMonth, initials, avatarColor } from '../utils/helpers';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement, Tooltip, Legend, Filler,
);

const CHART_OPTS = {
  responsive: true,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false }, ticks: { font: { size: 11 } } },
    y: { grid: { color: '#f3f4f6' }, ticks: { font: { size: 11 } } },
  },
};

export default function Analytics() {
  const { data: overview,    loading: oL } = useApi('/analytics/overview');
  const { data: byMonth,     loading: mL } = useApi('/analytics/volunteers-by-month');
  const { data: byCampaign,  loading: cL } = useApi('/analytics/hours-by-campaign');
  const { data: byDomain,    loading: dL } = useApi('/analytics/domain-engagement');
  const { data: topVols,     loading: tL } = useApi('/analytics/top-volunteers');
  const { data: byLocation,  loading: lL } = useApi('/analytics/volunteers-by-location');
  const { data: eventsByMonth, loading: eL } = useApi('/analytics/events-by-month');

  if (oL) return <Spinner />;

  // ── Build chart datasets ────────────────────────────────────
  const monthLabels = (byMonth || []).map(d => formatMonth(d._id.year, d._id.month));
  const monthData   = (byMonth || []).map(d => d.count);

  const campaignLabels = (byCampaign || []).map(d => d.title.slice(0, 20) + (d.title.length > 20 ? '…' : ''));
  const campaignData   = (byCampaign || []).map(d => d.totalHours);

  const domainLabels = (byDomain || []).map(d => d._id);
  const domainData   = (byDomain || []).map(d => d.volunteers);
  const DOMAIN_COLORS = ['#085041', '#1D9E75', '#5DCAA5', '#9FE1CB', '#E1F5EE', '#BA7517'];

  const evLabels  = (eventsByMonth || []).map(d => formatMonth(d._id.year, d._id.month));
  const evData    = (eventsByMonth || []).map(d => d.totalRegistrations);

  const downloadCSV = (type) => {
    window.open(`/api/reports/${type}`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Impact analytics</h1>
        <div className="flex gap-2">
          <button onClick={() => downloadCSV('volunteers')} className="btn-secondary text-xs">
            <i className="ti ti-download" /> Volunteers CSV
          </button>
          <button onClick={() => downloadCSV('campaigns')} className="btn-secondary text-xs">
            <i className="ti ti-download" /> Campaigns CSV
          </button>
        </div>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total volunteers"  value={overview?.totalVolunteers?.toLocaleString('en-IN') ?? '—'} sub="Platform total" icon="users"         color="green"  />
        <StatCard label="Hours served"      value={overview?.totalHours?.toLocaleString('en-IN')      ?? '—'} sub="All time"       icon="clock-hour-4"  color="green"  />
        <StatCard label="Campaigns run"     value={overview?.totalCampaigns  ?? '—'}                          sub="Incl. completed" icon="layout"        color="amber"  />
        <StatCard label="Avg. satisfaction" value={overview?.avgRating ?? '—'}                                sub="Out of 5"       icon="star"          color="purple" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">

        {/* Volunteers / month */}
        <div className="card">
          <p className="section-label">New volunteers per month</p>
          {mL ? <Spinner fullPage={false} /> : monthData.length > 0 ? (
            <Bar data={{
              labels: monthLabels,
              datasets: [{ data: monthData, backgroundColor: '#1D9E75', borderRadius: 4, borderSkipped: false }],
            }} options={CHART_OPTS} />
          ) : <EmptyChart />}
        </div>

        {/* Domain engagement (doughnut) */}
        <div className="card">
          <p className="section-label">Volunteers by domain</p>
          {dL ? <Spinner fullPage={false} /> : domainData.length > 0 ? (
            <div className="flex items-center gap-6">
              <div className="w-44 h-44 flex-shrink-0">
                <Doughnut
                  data={{
                    labels: domainLabels,
                    datasets: [{ data: domainData, backgroundColor: DOMAIN_COLORS, borderWidth: 0 }],
                  }}
                  options={{ responsive: true, plugins: { legend: { display: false } }, cutout: '60%' }}
                />
              </div>
              <div className="space-y-2">
                {domainLabels.map((label, i) => (
                  <div key={label} className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: DOMAIN_COLORS[i] }} />
                    <span className="text-gray-600">{label}</span>
                    <span className="ml-auto font-medium text-gray-900">{domainData[i]}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <EmptyChart />}
        </div>

        {/* Hours by campaign */}
        <div className="card">
          <p className="section-label">Hours served per campaign</p>
          {cL ? <Spinner fullPage={false} /> : campaignData.length > 0 ? (
            <div className="space-y-3">
              {(byCampaign || []).map(c => (
                <div key={c._id} className="flex items-center gap-3 text-sm">
                  <span className="text-gray-500 text-xs min-w-[130px] truncate">{c.title}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full"
                      style={{ width: `${Math.min(100, Math.round((c.totalHours / (campaignData[0] || 1)) * 100))}%` }} />
                  </div>
                  <span className="text-xs text-gray-900 font-medium min-w-[40px] text-right">
                    {c.totalHours?.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          ) : <EmptyChart />}
        </div>

        {/* Event registrations / month */}
        <div className="card">
          <p className="section-label">Event registrations per month</p>
          {eL ? <Spinner fullPage={false} /> : evData.length > 0 ? (
            <Line data={{
              labels: evLabels,
              datasets: [{
                data: evData, borderColor: '#1D9E75', backgroundColor: 'rgba(29,158,117,0.08)',
                borderWidth: 2, fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#1D9E75',
              }],
            }} options={CHART_OPTS} />
          ) : <EmptyChart />}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">

        {/* Top volunteers */}
        <div className="card lg:col-span-2">
          <p className="section-label">Top contributors</p>
          {tL ? <Spinner fullPage={false} /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['#', 'Volunteer', 'City', 'Hours', 'Events', 'Points'].map(h => (
                      <th key={h} className="text-left text-xs text-gray-400 uppercase tracking-wide pb-3 pr-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(topVols || []).map((v, i) => (
                    <tr key={v._id} className="border-b border-gray-50">
                      <td className="py-2.5 pr-4 text-gray-400 text-xs font-mono">{i + 1}</td>
                      <td className="py-2.5 pr-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold ${avatarColor(v.name)}`}>
                            {initials(v.name)}
                          </div>
                          <span className="font-medium">{v.name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 pr-4 text-gray-500 text-xs">{v.city || '—'}</td>
                      <td className="py-2.5 pr-4 font-medium text-green-700">{v.totalHours}</td>
                      <td className="py-2.5 pr-4 text-gray-600">{v.totalEvents}</td>
                      <td className="py-2.5 text-gray-600">{v.impactPoints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Volunteers by city */}
        <div className="card">
          <p className="section-label">Top cities</p>
          {lL ? <Spinner fullPage={false} /> : (
            <div className="space-y-3">
              {(byLocation || []).map((loc, i) => (
                <div key={loc._id} className="flex items-center gap-2 text-sm">
                  <span className="text-gray-400 text-xs font-mono w-4">{i + 1}</span>
                  <span className="text-gray-700 flex-1">{loc._id}</span>
                  <span className="font-medium text-gray-900">{loc.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="h-32 flex items-center justify-center text-gray-300 text-sm">
      <i className="ti ti-chart-bar text-3xl" />
    </div>
  );
}
