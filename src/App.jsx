import React, { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { ChevronRight, ChevronLeft, Plus, Trash2, Users, Building2, ShieldCheck } from 'lucide-react'
import './styles.css'
import Admin from './Admin.jsx'

const supabase = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  ? createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY) : null

const categories = ['Hip-Hop Competition', 'TikTok Mashup Dance Competition']
const DEFAULT_MECHANICS = `SUNDAY FUNDAY DANCE COMPETITION 2026
OFFICIAL MECHANICS AND GUIDELINES

PERFORMANCE DATE AND VENUE
December 27, 2026 – Ligao City Pavilion, Ligao City, Albay. All qualified groups must be ready at their designated call time. The official program and performance sequence will be announced by the organizers.

I. GENERAL MECHANICS AND ELIGIBILITY
1. Each group must consist of exactly ten (10) members.
2. Every participant must be at least seven (7) years old.
3. Each group must have at least two (2) members aged 7–12 years old. The remaining members may also be 7–12 years old or older. There is no upper age limit.
4. Each group may register in only one category.
5. Each group must designate one Group Leader as its official representative and contact person.
6. All registration information must be complete and accurate.
7. Parent/guardian permission must be secured for all participants below 18 years old.
8. Groups that have previously won or become champions in a Sunday Funday Dance Competition are not eligible.
9. Registration is subject to screening and confirmation by the organizers.
10. Changes to the registered roster require approval from the organizers.

II. HIP-HOP COMPETITION
1. Present an original or creatively arranged hip-hop dance routine.
2. The performance should primarily feature hip-hop styles, techniques, and movements.
3. Different hip-hop elements, formations, transitions, and creative choreography are allowed.
4. Music must be appropriate for a family-friendly public event.
5. Costumes and props are allowed if safe and appropriate. Dangerous stunts, unsafe lifts, and movements that may cause injury are prohibited.

JUDGING CRITERIA – HIP-HOP
• Choreography and Creativity – 30%
• Execution and Synchronization – 25%
• Musicality and Interpretation – 20%
• Stage Presence and Overall Impact – 15%
• Costume and Presentation – 10%
TOTAL: 100%

III. TIKTOK MASHUP DANCE COMPETITION
1. Prepare a creative dance mashup featuring popular TikTok dance trends, challenges, or viral choreography.
2. Combine multiple dance routines into one continuous presentation.
3. Smooth transitions between dance segments are encouraged.
4. Original choreography and creative interpretations are allowed.
5. Music, gestures, costumes, and choreography must be appropriate for a family-friendly public event.
6. Costumes and props are allowed if safe and appropriate.

JUDGING CRITERIA – TIKTOK MASHUP
• Creativity and Dance Mashup Concept – 30%
• Execution and Synchronization – 25%
• Music Selection and Transitions – 20%
• Stage Presence and Entertainment Value – 15%
• Costume and Presentation – 10%
TOTAL: 100%

V. DISQUALIFICATION AND PENALTIES
A group may be disqualified or penalized for false or misleading information, failure to meet the membership or age requirements, participation of ineligible members, inappropriate music/choreography/costumes, failure to follow official instructions, or misconduct and unsportsmanlike behavior.

V. FINAL PROVISIONS
The organizers reserve the right to verify eligibility, interpret and implement these mechanics, and issue additional event instructions. The decision of the Board of Judges shall be final, subject to the rules and procedures established by the organizers.`
const blankMember = () => ({ full_name:'', birth_date:'', city_municipality:'', barangay:'' })
const blankRoster = () => Array.from({length:10}, blankMember)
const initial = { category:'', team_name:'', representative_name:'', contact_number:'', email:'', city_municipality:'', barangay:'', participants:blankRoster(), eligibility_confirmed:false, privacy_acknowledged:false, guardian_consent:false, previous_champion:false, previous_champion_confirmed:false, photo_video_consent:false }
const age = d => { if(!d)return ''; const b=new Date(d+'T00:00:00'),n=new Date(); let a=n.getFullYear()-b.getFullYear(); if(n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<b.getDate()))a--; return a }
const drive = s => /^https:\/\/(drive\.google\.com|docs\.google\.com)\//i.test(s.trim())

export default function App(){
 const [route,setRoute]=useState(window.location.hash)
 useEffect(()=>{const onHash=()=>setRoute(window.location.hash);window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[])
 const [f,S]=useState(initial),[step,T]=useState(0),[loc,L]=useState([]),[br,B]=useState({}),[err,E]=useState(''),[busy,Q]=useState(false),[done,D]=useState('')
 const [mechanics,M]=useState(DEFAULT_MECHANICS),[mechanicsLoaded,ML]=useState(false),[mechanicsAccepted,MA]=useState(false)
 useEffect(()=>{ if(supabase){supabase.from('albay_localities').select('id,name').order('name').then(({data,error})=>{if(error)E(error.message);else L(data||[])}) ; supabase.from('competition_mechanics').select('content').eq('id',1).maybeSingle().then(({data})=>{if(data?.content)M(data.content);ML(true)})} else ML(true) },[])
 const locality = name=>loc.find(x=>x.name===name)
 async function loadBarangays(name){const x=locality(name);if(!x||br[name])return;const {data,error}=await supabase.from('albay_barangays').select('name').eq('locality_id',x.id).order('name');if(error)E(error.message);else B(p=>({...p,[name]:(data||[]).map(v=>v.name)}))}
 const set=(k,v)=>S(p=>({...p,[k]:v}))
 const member=(i,k,v)=>S(p=>({...p,participants:p.participants.map((m,j)=>i===j?{...m,[k]:v,...(k==='city_municipality'?{barangay:''}:{})}:m)}))
 const selectLocal=(value,onChange)=> <select value={value} onChange={e=>{onChange(e.target.value);loadBarangays(e.target.value)}}><option value="">Choose city / municipality</option>{loc.map(x=><option key={x.id}>{x.name}</option>)}</select>
 const selectBr=(name,value,onChange)=><select value={value} disabled={!name||!br[name]} onChange={e=>onChange(e.target.value)}><option value="">{name?(br[name]?'Choose barangay':'Barangays not yet loaded'):'Select locality first'}</option>{(br[name]||[]).map(x=><option key={x}>{x}</option>)}</select>
 const totalMembers=10
 const ages=f.participants.map(x=>age(x.birth_date))
 const rosterOk=f.participants.length===totalMembers&&f.participants.every(x=>x.full_name&&x.birth_date&&x.city_municipality&&x.barangay)&&
 ages.every(x=>x>=7)&&ages.filter(x=>x>=7&&x<=12).length>=2
 const valid=[!!(f.category&&f.team_name&&f.representative_name&&f.contact_number&&f.email&&f.city_municipality&&f.barangay),rosterOk,f.eligibility_confirmed&&f.privacy_acknowledged&&f.guardian_consent&&f.previous_champion_confirmed][step]
 async function next(){
 E('');
 if(step===0){
  const missing=[];
  if(!f.category)missing.push('Competition Category');
  if(!f.team_name.trim())missing.push('Group Name');
  if(!f.representative_name.trim())missing.push('Group Leader’s Full Name');
  if(!f.contact_number.trim())missing.push('Contact Number');
  if(!f.email.trim())missing.push('Email Address');
  if(!f.city_municipality)missing.push('City / Municipality');
  if(!f.barangay)missing.push('Barangay');
  if(missing.length){E('Please complete: '+missing.join(', ')+'.');return;}
 }
 if(step===1&&!rosterOk){E('Please complete all 10 members. Each member needs a complete name, date of birth, city/municipality, and barangay. All members must be at least 7 years old, and at least 2 must be aged 7–12.');return;}
 if(step===2){
  const missing=[];
  if(!f.eligibility_confirmed)missing.push('eligibility confirmation');
  if(!f.privacy_acknowledged)missing.push('Data Privacy Notice acknowledgment');
  if(!f.guardian_consent)missing.push('parent/guardian permission confirmation');
  if(!f.previous_champion_confirmed)missing.push('confirmation that the group has not previously won');
  if(missing.length){E('Please check the following required confirmations: '+missing.join('; ')+'.');return;}
 }
 if(step<2){T(step+1);return;}
 if(!supabase){E('Registration service is not configured. Please contact the organizers.');return;}
 Q(true);
 const payload={category:f.category,team_name:f.team_name,representative_name:f.representative_name,contact_number:f.contact_number,email:f.email,city_municipality:f.city_municipality,barangay:f.barangay,participants:f.participants,eligibility_confirmed:true,privacy_acknowledged:true,guardian_consent:true,previous_champion:false,photo_video_consent:f.photo_video_consent};
 try{
  const {data,error}=await supabase.rpc('submit_competition_application',{p_data:payload});
  if(error)E('Registration could not be submitted: '+error.message);
  else if(!data?.reference_number)E('The server received the request but did not return a registration reference. Please contact the organizers before submitting again.');
  else{D(data.reference_number);S(initial);T(0);}
 }catch(ex){E('Unable to connect to the registration service. Please check your internet connection and try again.');}
 finally{Q(false);}
 }
 const names=['Group Information','Participant Roster','Review & Consent'], icons=[Building2,Users,ShieldCheck]
 if(route==='#admin') return <Admin/>
 return <div className="shell"><header><div className="identity"><img src={`${import.meta.env.BASE_URL}logo.png`} onError={e=>e.currentTarget.style.display='none'} alt="City Government of Ligao seal"/><div><b>CITY GOVERNMENT OF LIGAO</b><small>ALBAY, PHILIPPINES</small></div></div><div className="header-actions"><a className="admin-link" href="#admin">Admin</a></div></header>
 <main>{!mechanicsAccepted&&<div className="mechanics-overlay"><section className="mechanics-dialog" role="dialog" aria-modal="true" aria-labelledby="mechanics-title"><div className="mechanics-dialog-head"><small>PLEASE READ BEFORE REGISTERING</small><h2 id="mechanics-title">Official Competition Mechanics</h2><p>Review the guidelines before proceeding to the registration form.</p></div><div className="mechanics-dialog-content">{mechanics}</div><div className="mechanics-dialog-foot"><button disabled={!mechanicsLoaded} onClick={()=>MA(true)}>{mechanicsLoaded?'OK — I HAVE READ THE MECHANICS':'Loading mechanics…'}</button></div></section></div>}<section className="hero"><small>2026 • OFFICIAL REGISTRATION PORTAL</small><h1>Sunday Funday<br/><em>Dance Competition</em></h1><p>Register your group for the competition.</p><div className="tags">HIP-HOP <span>•</span> TIKTOK MASHUP</div></section>
 <section className="event-announcement" aria-label="Competition performance schedule"><div className="event-icon">★</div><div><small>MARK YOUR CALENDAR</small><h2>Performance Day</h2><p><strong>December 27, 2026</strong><span> • </span><strong>Ligao City Pavilion</strong></p><p className="event-note">All registered groups are expected to perform on this date. Please stay tuned for the official program and performance sequence.</p></div></section>
 {done?<section className="card success"><h2>Registration submitted!</h2><p>Save your application reference number.</p><strong>{done}</strong><button onClick={()=>D('')}>Register another group</button></section>:<section className="card"><div className="cardtop"><div><small>TEAM REGISTRATION</small><h2>Register your group</h2><p>Complete the three steps below.</p></div><b>STEP {step+1} OF 3</b></div><div className="progress"><i style={{width:`${(step+1)*100/3}%`}}/></div><nav>{names.map((n,i)=><span className={i===step?'active':i<step?'passed':''} key={n}>{i+1}. {n}</span>)}</nav>
 <h3>{names[step]}</h3>
 {step===0&&<div className="fields"><label>Competition Category *<select value={f.category} onChange={e=>{set('category',e.target.value);set('participants',blankRoster(e.target.value))}}><option value="">Choose category</option>{categories.map(x=><option key={x}>{x}</option>)}</select></label><label>Group Name *<input value={f.team_name} onChange={e=>set('team_name',e.target.value)}/></label><label>Group Leader's Full Name *<input value={f.representative_name} onChange={e=>set('representative_name',e.target.value)}/></label><div className="two"><label>Contact Number *<input value={f.contact_number} onChange={e=>set('contact_number',e.target.value)}/></label><label>Email Address *<input type="email" value={f.email} onChange={e=>set('email',e.target.value)}/></label></div><div className="two"><label>City / Municipality *{selectLocal(f.city_municipality,v=>S(p=>({...p,city_municipality:v,barangay:''})))}</label><label>Barangay *{selectBr(f.city_municipality,f.barangay,v=>set('barangay',v))}</label></div></div>}
 {step===1&&<div className="fields"><p className="note">{totalMembers} members are required. Age is calculated from each date of birth.</p>{f.participants.map((m,i)=><article className="member" key={i}><div className="membertitle"><b>MEMBER {i+1}</b></div><label>Complete Name *<input value={m.full_name} onChange={e=>member(i,'full_name',e.target.value)}/></label><div className="two"><label>Date of Birth *<input type="date" value={m.birth_date} onChange={e=>member(i,'birth_date',e.target.value)}/></label><label>Age<output>{m.birth_date?`${age(m.birth_date)} years old`:'Auto-calculated'}</output></label></div><div className="two"><label>City / Municipality *{selectLocal(m.city_municipality,v=>member(i,'city_municipality',v))}</label><label>Barangay *{selectBr(m.city_municipality,m.barangay,v=>member(i,'barangay',v))}</label></div></article>)}<p className="note">Exactly 10 members are required. Every member must be at least 7 years old, and at least 2 members must be aged 7–12. The remaining members may also be 7 years old or older; there is no upper age limit.</p></div>}
 {step===2&&<div className="fields"><div className="review"><b>{f.team_name}</b><p>{f.category} · {f.participants.length} participants</p><p>Group Leader: {f.representative_name}</p><p>{f.email} · {f.contact_number}</p></div><label className="check"><input type="checkbox" checked={f.eligibility_confirmed} onChange={e=>set('eligibility_confirmed',e.target.checked)}/> I confirm the information is accurate and our group meets the competition requirements.</label><label className="check"><input type="checkbox" checked={f.privacy_acknowledged} onChange={e=>set('privacy_acknowledged',e.target.checked)}/> I have read and understood the Data Privacy Notice.</label><label className="check"><input type="checkbox" checked={f.guardian_consent} onChange={e=>set('guardian_consent',e.target.checked)}/> I confirm parent/guardian permission has been secured for all minor participants.</label><label className="check"><input type="checkbox" checked={f.previous_champion_confirmed} onChange={e=>set('previous_champion_confirmed',e.target.checked)}/> I confirm that our group has NOT previously won or become champion in a Sunday Funday Dance Competition.</label><b>Optional photo/video promotional consent</b><label className="check"><input type="checkbox" checked={f.photo_video_consent} onChange={e=>set('photo_video_consent',e.target.checked)}/> I agree to the use of event photos/videos for official documentation and information dissemination.</label></div>}
 {err&&<p className="error">{err}</p>}<div className="actions">{step>0&&<button className="back" onClick={()=>{E('');T(step-1)}}><ChevronLeft size={16}/> Back</button>}<button className="next" onClick={next} disabled={busy}>{busy?'Submitting…':step===2?'Submit Registration':'Continue'}{step!==2&&<ChevronRight size={16}/>}</button></div><small className="foot">Fields marked * are required. Registration is subject to screening and confirmation.</small></section>}</main><footer>© 2026 City Government of Ligao</footer>
 </div>
}