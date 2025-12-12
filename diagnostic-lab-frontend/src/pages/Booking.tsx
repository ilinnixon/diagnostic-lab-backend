// src/pages/Booking.tsx  (overwrite your existing Booking.tsx with this)
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiGet, apiPost } from '../services/api';
import Loader from '../components/Loader';
import { useToast } from '../components/ToastProvider';
import ConfirmModal from '../components/ConfirmModal';

export default function Booking() {
  const { slotId } = useParams<{ slotId: string }>();
  const id = Number(slotId);
  const [slot, setSlot] = useState<any | null>(null);
  const [loadingSlot, setLoadingSlot] = useState(true);
  const [booking, setBooking] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!id) return;
    setLoadingSlot(true);
    apiGet(`/slots/${id}`)
      .then(s => setSlot(s))
      .catch(e => toast('Failed to load slot: '+String(e),'error'))
      .finally(()=>setLoadingSlot(false));
  }, [id]);

  // Called after user confirms in the modal
  const confirmAndBook = async () => {
    if (!id) return;
    setBooking(true);
    try {
      const res = await apiPost('/book', { slotId: id, userMeta: { name, email } });
      toast(`Booking ${res.status} — id=${res.bookingId}`, 'success');
      const s = await apiGet(`/slots/${id}`);
      setSlot(s);
    } catch (e:any) {
      // parse message
      let msg = '';
      try { msg = e?.message || JSON.parse(e).message || String(e); } catch { msg = String(e) }
      toast('Booking failed: ' + msg, 'error');
    } finally {
      setBooking(false);
      setConfirmOpen(false);
    }
  };

  const handleStartBooking = () => {
    if (!name || !email) {
      toast('Please enter name and email', 'info');
      return;
    }
    if (slot && slot.available <= 0) {
      toast('No seats available', 'info');
      return;
    }
    setConfirmOpen(true);
  };

  return (
    <div>
      <h2>Book Slot {slotId}</h2>
      {loadingSlot ? <div className="card"><Loader /></div> : slot ? (
        <div className="card">
          <div><strong>Start:</strong> {new Date(slot.start_time).toLocaleString()}</div>
          <div className="small">Capacity: {slot.capacity} — Confirmed: {slot.confirmed_count}</div>
          <div className="small">Available: {slot.available}</div>
        </div>
      ) : <div className="card small">Slot not found</div>}

      <div className="card">
        <div className="form-row"><label className="small">Full name</label><input className="input" value={name} onChange={e=>setName(e.target.value)} /></div>
        <div className="form-row"><label className="small">Email</label><input className="input" value={email} onChange={e=>setEmail(e.target.value)} /></div>

        <div className="row" style={{marginTop:8}}>
          <button className="btn" onClick={handleStartBooking} disabled={booking || loadingSlot || !name || !email || (slot && slot.available <= 0)}>
            {booking ? 'Booking…' : 'Confirm booking'}
          </button>
          <div style={{marginLeft:12}} className="small"></div>
        </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Confirm your booking"
        message={`You are about to book this slot${slot ? ` on ${new Date(slot.start_time).toLocaleString()}` : ''}. Proceed?`}
        confirmText="Yes, book"
        cancelText="Cancel"
        loading={booking}
        onConfirm={confirmAndBook}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
