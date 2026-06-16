import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApi }  from '../hooks/useApi';
import StatCard    from '../components/shared/StatCard';
import Spinner     from '../components/shared/Spinner';
import { formatDate, statusBadge, domainColor } from '../utils/helpers';

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats,  loading: sL } = useApi('/volunteers/stats');
  const { data: events, loading: eL } = useApi('/volunteers/events');
  const { data: certs,  loading: cL } = useApi('/volunteers/certificates');

  if (sL && eL && cL) return <Spinner />;

  const upcoming = (events || []).filter(e => new Date(e.date) >= new Date()).slice(0, 3);
  const past     = (events || []).filter(e => new Date(e.date) <  new Date()).slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-sm text-gray-500">Member since {formatDate(user?.createdAt)}</p>
            <span className={statusBadge(user?.status)}>
              {user?.status}
            </span>
          </div>
        </div>
        <Link to="/ai-matcher" className="btn-primary">
          <i className="ti ti-sparkles" /> Find activities
        </Link>
      </div>

      {/* Pending notice */}
      {user?.status === 'pending' && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-100 rounded-xl flex gap-3 text-sm text-amber-700">
          <i className="ti ti-clock flex-shrink-0 mt-0.5" />
          <div>
            <strong>Your application is under review.</strong> An admin will approve your profile within 24 hours.
            You'll receive an email confirmation once approved.
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatCard label="Hours contributed" value={stats?.totalHours   ?? 0} sub="This year"      icon="clock"   color="green" />
        <StatCard label="Events joined"     value={stats?.totalEvents  ?? 0} sub="2 upcoming"     icon="calendar" color="green" />
        <StatCard label="Certificates"      value={stats?.totalCertificates ?? 0} sub="Earned"    icon="award"   color="amber" />
        <StatCard label="Impact points"     value={stats?.impactPoints ?? 0} sub="Top 15% this yr" icon="star"  color="purple" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">

        {/* Upcoming Events */}
        <div className="card">
          <p className="section-label">Upcoming events</p>
          {upcoming.length === 0 ? (
            <EmptyState icon="calendar-off" text="No upcoming events. Browse campaigns to join one." />
          ) : (
            <div className="space-y-3">
              {upcoming.map(ev => (
                <EventRow key={ev._id} event={ev} />
              ))}
            </div>
          )}
        </div>

        {/* Past Events */}
        <div className="card">
          <p className="section-label">Past participation</p>
          {past.length === 0 ? (
            <EmptyState icon="history" text="No past events yet." />
          ) : (
            <div className="space-y-3">
              {past.map(ev => (
                <EventRow key={ev._id} event={ev} past />
              ))}
            </div>
          )}
        </div>

        {/* Certificates */}
        <div className="card">
          <p className="section-label">Certificates</p>
          {(certs || []).length === 0 ? (
            <EmptyState icon="certificate" text="No certificates yet. Complete events to earn them." />
          ) : (
            <div className="space-y-3">
              {(certs || []).map(cert => (
                <div key={cert._id}
                  className="bg-gradient-to-r from-green-900 to-green-500 rounded-xl p-4 text-white relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-24 h-24 rounded-full bg-white/5 -translate-y-8 translate-x-8" />
                  <div className="text-[10px] uppercase tracking-widest text-green-200 mb-1">Certificate of {cert.type}</div>
                  <div className="font-semibold text-sm mb-0.5">{cert.title}</div>
                  <div className="text-xs text-green-200">{cert.campaign?.title || 'GreenRoots NGO'}</div>
                  <div className="flex gap-4 text-[10px] text-green-300 mt-3">
                    <span>{cert.hoursAwarded} hrs</span>
                    <span>{formatDate(cert.issuedAt)}</span>
                    <span className="font-mono ml-auto">{cert.verificationCode}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Progress timeline */}
        <div className="card">
          <p className="section-label">Volunteer journey</p>
          <div className="relative pl-6 space-y-4">
            <div className="absolute left-2 top-2 bottom-2 w-px bg-gray-100" />
            <Milestone done title="Profile submitted"      sub={formatDate(user?.createdAt)} />
            <Milestone done={user?.status === 'approved'} title="Profile approved"       sub={user?.approvedAt ? formatDate(user.approvedAt) : 'Pending review'} />
            <Milestone done={(stats?.totalEvents ?? 0) >= 1} title="First event completed" sub="Complete your first event" />
            <Milestone done={(stats?.totalHours  ?? 0) >= 10} title="10-hour milestone"    sub="Bronze badge" />
            <Milestone done={(stats?.totalHours  ?? 0) >= 50} title="50-hour milestone"    sub={`${Math.max(0, 50 - (stats?.totalHours ?? 0))} hrs remaining`} />
          </div>
        </div>
      </div>
    </div>
  );
}

function EventRow({ event, past }) {
  const date = new Date(event.date);
  return (
    <div className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg hover:border-green-200 transition-colors">
      <div className="min-w-[44px] text-center bg-green-50 rounded-lg py-1.5">
        <div className="text-base font-semibold text-green-900 leading-none">{date.getDate()}</div>
        <div className="text-[9px] uppercase text-green-500 tracking-widest mt-0.5">
          {date.toLocaleString('default', { month: 'short' })}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm text-gray-900 truncate">{event.title}</div>
        <div className="text-xs text-gray-400 mt-0.5">
          <i className="ti ti-map-pin text-[10px]" /> {event.location}
        </div>
      </div>
      <span className={past ? 'badge-gray' : 'badge-green'}>
        {past ? 'Done' : 'Confirmed'}
      </span>
    </div>
  );
}

function Milestone({ done, title, sub }) {
  return (
    <div className="relative">
      <div className={`absolute -left-[18px] top-1 w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
        done ? 'bg-green-500 border-green-500' : 'bg-white border-gray-200'
      }`}>
        {done && <i className="ti ti-check text-white" style={{ fontSize: 8 }} />}
      </div>
      <div className={`text-sm font-medium ${done ? 'text-gray-900' : 'text-gray-400'}`}>{title}</div>
      <div className="text-xs text-gray-400">{sub}</div>
    </div>
  );
}

function EmptyState({ icon, text }) {
  return (
    <div className="text-center py-8">
      <i className={`ti ti-${icon} text-3xl text-gray-200`} />
      <p className="text-sm text-gray-400 mt-2">{text}</p>
    </div>
  );
}
