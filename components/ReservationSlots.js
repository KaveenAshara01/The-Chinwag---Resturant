"use client";
import {useEffect, useRef, useState} from 'react';
import ReservationCalendar from './ReservationCalendar';

export default function ReservationSlots({db, hours}) {
 const [date,setDate]=useState(()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()));
 const [reservations,setReservations]=useState([]),[blocked,setBlocked]=useState([]),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[revision,setRevision]=useState(0),[capacity,setCapacity]=useState(null);
 const requestId=useRef(0);
 async function load(day){
  const id=++requestId.current;setLoading(true);setReservations([]);setBlocked([]);
  const bookings=[];let offset=0, r;
  const blockedRequest=db.from('blocked_reservation_slots').select('reservation_time').eq('reservation_date',day);
  do {r=await db.from('reservations').select('*').eq('reservation_date',day).order('reservation_time').order('id').range(offset,offset+499);if(r.error)break;bookings.push(...r.data);offset+=r.data.length} while(r.data.length===500);
  const b=await blockedRequest;
  if(id!==requestId.current)return;
  if(r.error||b.error){setMessage('Could not load reservations and slots. Check the reservation database setup.');setLoading(false);return}
  setReservations(bookings);setBlocked(b.data.map(row=>row.reservation_time.slice(0,5)));setMessage('');setLoading(false);
 }
 useEffect(()=>{load(date)},[db,date]);
 async function toggle(time,isBlocked){setBusy(true);const {error}=await db.rpc('set_reservation_slot_blocked',{p_date:date,p_time:time,p_blocked:!isBlocked});if(error)setMessage(error.message);else {await load(date);setRevision(n=>n+1)}setBusy(false)}
 async function cancel(id){if(!confirm('Cancel this reservation?'))return;setBusy(true);const {error}=await db.from('reservations').update({status:'cancelled'}).eq('id',id);if(error)setMessage(error.message);else {await load(date);setRevision(n=>n+1)}setBusy(false)}
 const weekday=date?new Date(`${date}T00:00:00Z`).getUTCDay():-1, day=hours.find(h=>h.day_of_week===weekday),slots=[];
 if(day&&!day.closed&&day.opens&&day.closes){const toMinutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));for(let t=toMinutes(day.opens);t+60<=toMinutes(day.closes);t+=60)slots.push(`${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`)}
 return <section className="admin-card"><h2>Reservations by time slot</h2><ReservationCalendar db={db} hours={hours} date={date} onSelect={setDate} revision={revision} onCapacityChange={setCapacity}/><label>Date <input type="date" value={date} onChange={e=>setDate(e.target.value)} /></label><p>Slots are one hour. Blocking a slot stops new reservations; existing bookings remain.</p><p role="status">{message || (loading ? 'Loading reservations...' : '')}</p><div hidden={loading || !!message}>{!slots.length?<p>No slots for this date. Check opening hours.</p>:slots.map(time=>{const list=reservations.filter(r=>r.reservation_time.slice(0,5)===time&&r.status==='confirmed'),isBlocked=blocked.includes(time),guests=list.reduce((sum,r)=>sum+r.party_size,0),level=!capacity?'':guests>=capacity*.8?'high':guests>=capacity*.5?'medium':'low';return <div className={`admin-slot slot-${level}`}  key={time}><div className="admin-row"><strong>{time} - {list.length} {list.length===1?'reservation':'reservations'} / {guests} guests {capacity?`(${level==='high'?'busy':level==='medium'?'moderate':'quiet'})`:''} {isBlocked?'(blocked)':''}</strong><button type="button" disabled={busy} onClick={()=>toggle(time,isBlocked)}>{isBlocked?'Unblock':'Block slot'}</button></div>{list.map(r=><div className="admin-row reservation-row" key={r.id}><span>{r.customer_name} - {r.phone} - {r.party_size} guests{r.notes&&<><br/>{r.notes}</>}</span><button type="button" disabled={busy} onClick={()=>cancel(r.id)}>Cancel</button></div>)}</div>})}{reservations.some(r=>r.status==='confirmed'&&!slots.includes(r.reservation_time.slice(0,5)))&&<div><h3>Reservations outside current slots</h3><p>These bookings were made under different opening hours or slot settings.</p>{reservations.filter(r=>r.status==='confirmed'&&!slots.includes(r.reservation_time.slice(0,5))).map(r=><div className="admin-row" key={r.id}><span>{r.reservation_time.slice(0,5)} - {r.customer_name} - {r.phone} - {r.party_size} guests</span><button type="button" disabled={busy} onClick={()=>cancel(r.id)}>Cancel</button></div>)}</div>}{reservations.some(r=>r.status==='cancelled')&&<details><summary>Cancelled reservations</summary>{reservations.filter(r=>r.status==='cancelled').map(r=><p key={r.id}>{r.reservation_time.slice(0,5)} - {r.customer_name} - {r.phone}</p>)}</details>}</div></section>;
}
