import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { SKILLS, INTERESTS, AVAILABILITY, domainColor } from '../utils/helpers';

export default function AIMatcher() {
  const { user } = useAuth();
  const [skills,       setSkills]       = useState(user?.skills       || []);
  const [interests,    setInterests]    = useState(user?.interests     || []);
  const [availability, setAvailability] = useState(user?.availability  || []);
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [ran,      setRan]      = useState(false);

  const toggle = (arr, setArr, val) =>
    setArr(a => a.includes(val) ? a.filter(v => v !== val) : [...a, val]);

  const run = async () => {
    if (skills.length === 0 && interests.length === 0) {
      toast.error('Please select at least one skill or interest');
      return;
    }
    setLoading(true);
    setRan(true);
    try {
      const { data } = await api.post('/ai/match', { skills, interests, availability });
      setResults(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI matcher unavailable');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center">
          <i className="ti ti-sparkles text-green-500" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-gray-900">AI Volunteer Matcher</h1>
          <p className="text-sm text-gray-500">Select your skills and we'll find the best-fit activities.</p>
        </div>
      </div>

      <div className="card mb-4 space-y-5">
        {/* Skills */}
        <div>
          <label className="form-label">Your skills</label>
          <TagCloud tags={SKILLS} selected={skills}
            onToggle={v => toggle(skills, setSkills, v)} />
        </div>

        {/* Interests */}
        <div>
          <label className="form-label">Interests</label>
          <TagCloud tags={INTERESTS} selected={interests}
            onToggle={v => toggle(interests, setInterests, v)} />
        </div>

        {/* Availability */}
        <div>
          <label className="form-label">Availability</label>
          <TagCloud tags={AVAILABILITY} selected={availability}
            onToggle={v => toggle(availability, setAvailability, v)} />
        </div>

        <div className="flex justify-end pt-1">
          <button onClick={run} disabled={loading} className="btn-primary">
            {loading
              ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Matching...</>
              : <><i className="ti ti-sparkles" /> Find my matches</>}
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="card flex items-center gap-3 text-sm text-gray-500 mb-4">
          <span className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          <div>
            <div className="font-medium text-gray-700">AI is analyzing your profile…</div>
            <div className="text-xs text-gray-400 mt-0.5">Scanning active campaigns for skill matches</div>
          </div>
        </div>
      )}

      {/* Results */}
      {!loading && ran && results.length === 0 && (
        <div className="card text-center py-8">
          <i className="ti ti-search-off text-3xl text-gray-200" />
          <p className="text-sm text-gray-400 mt-2">No matches found. Try selecting different skills.</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-gray-400 uppercase tracking-widest font-medium">
            {results.length} matches found
          </p>
          {results.map((r, i) => (
            <MatchCard key={r.id || i} match={r} delay={i * 80} />
          ))}
        </div>
      )}

      {/* Explainer - when not run yet */}
      {!ran && (
        <div className="card border-dashed">
          <div className="text-center py-6">
            <i className="ti ti-robot text-3xl text-green-100" />
            <p className="text-sm text-gray-400 mt-2 max-w-xs mx-auto">
              Our AI scans active campaigns and ranks them by how well they match your selected skills,
              interests, and availability.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-2">
            {[
              { icon: 'brain',        label: 'Skill matching',       desc: 'Maps your expertise to campaign needs' },
              { icon: 'target-arrow', label: 'Smart ranking',        desc: 'Scores each campaign by fit %' },
              { icon: 'heart',        label: 'Personalized roles',   desc: 'Suggests specific roles for you' },
            ].map(f => (
              <div key={f.label} className="text-center p-3 bg-gray-50 rounded-xl">
                <i className={`ti ti-${f.icon} text-green-500 text-lg`} />
                <div className="text-xs font-medium text-gray-700 mt-1">{f.label}</div>
                <div className="text-[10px] text-gray-400 mt-0.5">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MatchCard({ match, delay }) {
  const isHigh = match.matchLevel === 'high' || match.matchScore >= 80;

  return (
    <div
      className="card hover:border-green-200 transition-all cursor-pointer relative"
      style={{ animationDelay: `${delay}ms` }}>

      {/* Score badge */}
      <div className={`absolute top-4 right-4 text-xs font-semibold px-2.5 py-1 rounded-full ${
        isHigh ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-700'
      }`}>
        {match.matchScore}% match
      </div>

      <div className="pr-24">
        <h3 className="font-medium text-gray-900 mb-1">{match.title}</h3>
        <p className="text-sm text-gray-500 leading-relaxed mb-3">{match.reason || match.description}</p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {match.domain && (
          <span className={domainColor(match.domain)}>{match.domain}</span>
        )}
        {match.suggestedRole && (
          <span className="badge-gray text-xs">
            <i className="ti ti-user text-[10px]" /> {match.suggestedRole}
          </span>
        )}
        {match.location && (
          <span className="text-xs text-gray-400">
            <i className="ti ti-map-pin text-[10px]" /> {match.location}
          </span>
        )}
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
