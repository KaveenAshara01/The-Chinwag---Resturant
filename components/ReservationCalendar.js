"use client";
import {useEffect, useState} from 'react';

const iso = date => date.toISOString().slice(0,10);
export default function ReservationCalendar({db, hours, date, onSelect, revision, onCapacityChange}) {
 const [month,setMonth]=useState(()=>date.slice(0,7)),[rows,setRows]=useState([]),[capacity,setCapacity]=useState(null),[message,setMessage]=useState(''),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false);
 const start=new Date(`${month}-01T00:00:00Z`), end=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,1));
 useEffect(()=>{
  let active=true;
  async function load(){
   setLoading(true);setMessage('');setRows([]);
   const all=[];let offset=0,response;
   do {response=await db.from('reservations').select('id,reservation_date,reservation_time,party_size').eq('status','confirmed').gte('reservation_date',`${month}-01`).lt('reservation_date',iso(end)).order('reservation_date').order('id').range(offset,offset+499);if(response.error)break;all.push(...response.data);offset+=response.data.length} while(response.data.length===500);
   const settings=await db.from('reservation_settings').select('capacity').eq('id',true).single();
   if(!active)return;
   if(response.error||settings.error){setMessage('Could not load the calendar.');setLoading(false);return}
   setRows(all);setCapacity(settings.data.capacity);onCapacityChange(settings.data.capacity);setLoading(false);
  }
  load();return()=>{active=false};
 },[db,month,revision]);
 useEffect(()=>{if(date) setMonth(date.slice(0,7))},[date]);
 async function saveCapacity(event){event.preventDefault();const n=Number(new FormData(event.currentTarget).get('capacity'));if(!Number.isInteger(n)||n<1)return;setSaving(true);const {error}=await db.from('reservation_settings').update({capacity:n}).eq('id',true);setSaving(false);if(error)setMessage('Could not save the guest capacity.');else{setCapacity(n);onCapacityChange(n);setMessage('Guest capacity saved.')}}
 function shift(amount){setMonth(iso(new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+amount,1))).slice(0,7))}
 const monthLabel=new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(start), length=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate(), blanks=start.getUTCDay();
 const summary={};for(const row of rows){const day=summary[row.reservation_date]||={count:0,guests:0,slots:{}};day.count++;day.guests+=row.party_size;const slot=row.reservation_time.slice(0,5);day.slots[slot]=(day.slots[slot]||0)+row.party_size}
 return <div className="reservation-calendar"><div className="calendar-header"><button type="button" onClick={()=>shift(-1)} aria-label="Previous month">&#8592;</button><h3>{monthLabel}</h3><button type="button" onClick={()=>shift(1)} aria-label="Next month">&#8594;</button></div><form className="calendar-capacity" onSubmit={saveCapacity}><label>Guest capacity for color indicators <input name="capacity" type="number" min="1" max="10000" required key={capacity} defaultValue={capacity??''}/></label><button type="submit" disabled={saving||loading}>Save capacity</button></form><p>Colors reflect the busiest one-hour slot: green below 50%, amber from 50%, red from 80%. Gray means closed. Colors are guidance only and do not block bookings.</p><p role="status">{loading?'Loading calendar...':message}</p><div className="calendar-grid">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><strong className="calendar-weekday" key={d}>{d}</strong>)}{Array.from({length:blanks},(_,i)=><span key={`blank-${i}`}/>)}{Array.from({length},(_,i)=>{const d=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth(),i+1)),key=iso(d),info=summary[key],peak=Math.max(0,...Object.values(info?.slots||{})),closed=hours.find(h=>h.day_of_week===d.getUTCDay())?.closed,level=loading||!capacity?'loading':closed&&!info?'closed':peak>=capacity*.8?'high':peak>=capacity*.5?'medium':'low',label=loading||!capacity?'unavailable':level==='closed'?'closed':level==='high'?'busy':level==='medium'?'moderate':'quiet';return <button type="button" key={key} className={`calendar-day ${level}`} aria-pressed={date===key} aria-label={`${key}: ${label}, ${info?.count||0} reservations, ${info?.guests||0} guests, busiest slot ${peak} guests`} onClick={()=>onSelect(key)}><span>{i+1}</span><small>{loading||!capacity?'...':info?`${info.count} bookings · ${info.guests} guests`:closed?'Closed':'No bookings'}</small></button>})}</div></div>;
}
