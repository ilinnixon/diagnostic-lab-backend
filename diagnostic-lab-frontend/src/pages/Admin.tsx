// src/pages/Admin.tsx
import React, { useState } from 'react';
import { apiPost } from '../services/api';
import { useToast } from '../components/ToastProvider';

export default function Admin() {
  const [labName, setLabName] = useState('');
  const [labLoc, setLabLoc] = useState('');
  const [creating, setCreating] = useState(false);
  const toast = useToast();

  const createLab = async () => {
    if (!labName || !labLoc) return toast('Please fill both fields', 'info');
    setCreating(true);
    try {
      const json = await apiPost('/admin/labs', { name: labName, location: labLoc });
      toast('Created lab id=' + (json.id ?? 'ok'), 'success');
      setLabName(''); setLabLoc('');
    } catch (e:any) {
      toast('Failed to create lab: ' + (e?.message || String(e)), 'error');
    } finally { setCreating(false); }
  };

  return (
    <div>
      <h2>Admin</h2>
      <div className="card" style={{maxWidth:720}}>
        <h4 style={{marginTop:0}}>Create Lab</h4>
        <div className="form-row"><label className="small">Name</label><input className="input" value={labName} onChange={e=>setLabName(e.target.value)} /></div>
        <div className="form-row"><label className="small">Location</label><input className="input" value={labLoc} onChange={e=>setLabLoc(e.target.value)} /></div>
        <div className="row" style={{marginTop:8}}>
          <button className="btn" onClick={createLab} disabled={creating || !labName || !labLoc}>{creating ? 'Creating…' : 'Create'}</button>
        </div>
      </div>
    </div>
  );
}
