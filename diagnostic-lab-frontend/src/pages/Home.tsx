// src/pages/Home.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../services/api';
import Loader from '../components/Loader';
import { useToast } from '../components/ToastProvider';

export default function Home() {
  const [labs, setLabs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [testId, setTestId] = useState<number | ''>('');
  const [slots, setSlots] = useState<any[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    apiGet('/labs')
      .then(setLabs)
      .catch(e => toast('Failed loading labs: ' + String(e), 'error'))
      .finally(()=>setLoading(false));
  }, []);

  useEffect(() => {
    if (!testId) { setSlots([]); return; }
    setSlotsLoading(true);
    apiGet(`/labs/lab-tests/${testId}/slots`)
      .then(setSlots)
      .catch(e => toast('Failed loading slots: ' + String(e), 'error'))
      .finally(()=>setSlotsLoading(false));
  }, [testId]);

  return (
    <div>
      <h2>Available Labs</h2>
      {loading ? <div className="card"><Loader /></div> : (
        <div className="card">
          {labs.length === 0 ? <div className="small">No labs</div> : (
            <ul>
              {labs.map(l => <li key={l.id}><strong>{l.name}</strong> — {l.location}</li>)}
            </ul>
          )}
        </div>
      )}

      <h3>Explore slots</h3>
      <div className="card">
        <label className="small">Enter a lab_test id to view slots (try 1 or 2)</label>
        <input className="input" type="number" value={testId} onChange={e => setTestId(e.target.value ? Number(e.target.value) : '')} />
        <div style={{marginTop:12}}>
          {slotsLoading ? <Loader /> : (
            slots.length === 0 ? <div className="small">No slots</div> : slots.map(s => (
              <div key={s.id} className="card" style={{marginBottom:8}}>
                <div>Start: {new Date(s.start_time).toLocaleString()}</div>
                <div className="small">Capacity: {s.capacity} — Confirmed: {s.confirmed_count} — Available: {s.available}</div>
                <div style={{marginTop:8}}><Link to={`/booking/${s.id}`} className="btn" style={{textDecoration:'none'}}>Book</Link></div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
