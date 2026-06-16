import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';

const PROGRAMS = [
  { icon: 'trees',         title: 'Environmental',      desc: 'Tree plantation, river clean-up, and waste management across Delhi NCR.',     count: '847 volunteers' },
  { icon: 'school',        title: 'Education',          desc: 'After-school tutoring, digital literacy, and women\'s skilling programs.',     count: '1,120 volunteers' },
  { icon: 'heart-handshake', title: 'Healthcare',       desc: 'Free rural health camps, mental health awareness, and nutrition outreach.',    count: '612 volunteers' },
  { icon: 'woman',         title: 'Women Empowerment',  desc: 'Vocational training, legal aid, and entrepreneurship for women in need.',      count: '431 volunteers' },
  { icon: 'first-aid-kit', title: 'Disaster Relief',    desc: 'Rapid response volunteer deployment during floods, earthquakes, and fires.',   count: '237 volunteers' },
  { icon: 'home',          title: 'Rural Development',  desc: 'Infrastructure, sanitation, and community development in remote villages.',    count: '189 volunteers' },
];

const TESTIMONIALS = [
  { name: 'Arjun Rawat',  role: 'Software Engineer · 3 years',  text: 'Teaching coding to kids in Mewat changed how I see my own skills. GreenRoots made it effortless to find the right match.', initials: 'AR' },
  { name: 'Sneha Menon',  role: 'Medical Student · 1 year',     text: 'The rural health camps gave me clinical experience no classroom could. I\'ve served in 6 districts already.', initials: 'SM' },
  { name: 'Nisha Kapoor', role: 'Lawyer · 2 years',             text: 'Using my legal skills for women\'s rights in underserved communities is the most meaningful work I\'ve ever done.', initials: 'NK' },
];

const UPCOMING = [
  { day: '22', mon: 'Jun', title: 'Yamuna River Clean Drive',    loc: 'Okhla Barrage, Delhi · 7 AM' },
  { day: '29', mon: 'Jun', title: 'Digital Literacy Camp',       loc: 'Mewat District, Haryana · 10 AM' },
  { day: '6',  mon: 'Jul', title: 'Rural Health Screening',      loc: 'Sonipat, Haryana · 9 AM' },
];

export default function Landing() {
  const { data: overview } = useApi('/analytics/overview');

  const stats = [
    { label: 'Volunteers',           value: overview?.totalVolunteers   ? overview.totalVolunteers.toLocaleString('en-IN')  : '3,247',  sub: '↑ 18% this year' },
    { label: 'Hours served',         value: overview?.totalHours         ? overview.totalHours.toLocaleString('en-IN')        : '89,420', sub: '↑ 32% this year' },
    { label: 'Active campaigns',     value: overview?.activeCampaigns    ? String(overview.activeCampaigns)                   : '24',     sub: 'Across 14 states' },
    { label: 'Communities reached',  value: '186',                                                                                        sub: '↑ 8 this month' },
  ];

  return (
    <div>
      {/* ── HERO ── */}
      <section className="bg-gradient-to-br from-green-900 to-green-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
          <p className="text-xs font-medium uppercase tracking-widest text-green-200 mb-4">
            GreenRoots · Est. 2011 · Delhi NCR
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold leading-tight mb-5 max-w-2xl">
            Every hour you give<br />becomes a life changed.
          </h1>
          <p className="text-green-100 text-base mb-8 max-w-xl leading-relaxed">
            Join 3,200+ volunteers working on environmental restoration, education,
            and rural healthcare across 14 states.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/register"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-green-900 font-medium rounded-lg text-sm hover:bg-green-50 transition-colors">
              <i className="ti ti-user-plus" /> Become a Volunteer
            </Link>
            <Link to="/ai-matcher"
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-white/40 text-white font-medium rounded-lg text-sm hover:bg-white/10 transition-colors">
              <i className="ti ti-sparkles" /> Find Your Match
            </Link>
          </div>
        </div>
      </section>

      {/* ── IMPACT STATS ── */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-semibold text-gray-900">{s.value}</div>
                <div className="text-xs text-gray-500 mt-1 uppercase tracking-wide">{s.label}</div>
                <div className="text-xs text-green-500 mt-0.5">{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROGRAMS ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-8">
          <p className="section-label">Our programs</p>
          <h2 className="text-2xl font-semibold text-gray-900">Where your skills create impact</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PROGRAMS.map((p) => (
            <div key={p.title} className="card hover:border-green-200 transition-colors group">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center mb-3 group-hover:bg-green-100 transition-colors">
                <i className={`ti ti-${p.icon} text-green-500`} />
              </div>
              <h3 className="font-medium text-gray-900 mb-1.5">{p.title}</h3>
              <p className="text-sm text-gray-500 mb-3 leading-relaxed">{p.desc}</p>
              <span className="badge-green text-xs">{p.count}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── UPCOMING EVENTS + TESTIMONIALS ── */}
      <section className="bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-10">

          {/* Upcoming Events */}
          <div>
            <p className="section-label">Upcoming events</p>
            <div className="space-y-3">
              {UPCOMING.map((ev) => (
                <div key={ev.title}
                  className="card flex items-center gap-4 hover:border-green-200 transition-colors">
                  <div className="min-w-[48px] text-center bg-green-50 rounded-lg py-2">
                    <div className="text-xl font-semibold text-green-900 leading-none">{ev.day}</div>
                    <div className="text-[10px] uppercase text-green-500 tracking-widest mt-0.5">{ev.mon}</div>
                  </div>
                  <div>
                    <div className="font-medium text-sm text-gray-900">{ev.title}</div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      <i className="ti ti-map-pin text-[10px]" /> {ev.loc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonials */}
          <div>
            <p className="section-label">Volunteer stories</p>
            <div className="space-y-4">
              {TESTIMONIALS.map((t) => (
                <div key={t.name} className="card">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center text-green-900 text-xs font-semibold flex-shrink-0">
                      {t.initials}
                    </div>
                    <div>
                      <div className="font-medium text-sm text-gray-900">{t.name}</div>
                      <div className="text-xs text-gray-400 mb-2">{t.role}</div>
                      <p className="text-sm text-gray-600 leading-relaxed">"{t.text}"</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-3">Ready to make an impact?</h2>
        <p className="text-gray-500 mb-6 max-w-md mx-auto">
          Registration takes 3 minutes. Our AI matches you to work that fits your skills perfectly.
        </p>
        <div className="flex justify-center gap-3 flex-wrap">
          <Link to="/register" className="btn-primary">
            <i className="ti ti-user-plus" /> Register as Volunteer
          </Link>
          <Link to="/campaigns" className="btn-secondary">
            <i className="ti ti-layout-grid" /> Browse Campaigns
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-green-900 text-green-100 text-center text-xs py-6">
        © 2024 GreenRoots NGO. Built with care for communities across India.
      </footer>
    </div>
  );
}
