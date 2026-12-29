const assert=require('node:assert/strict');
const {generateMedicalDemo}=require('./demo-generator.js');
const d=generateMedicalDemo('2026-12-18'),again=generateMedicalDemo('2026-12-18');
assert.deepEqual(d,again,'Seeded generation must be reproducible');
assert.equal(d.patients.length,360);
for(const list of ['patients','appointments','events','products','payments','moves','expenses','followups'])assert.equal(new Set(d[list].map(x=>x.id).filter(Boolean)).size,d[list].filter(x=>x.id).length);
assert.equal(new Set(d.patients.map(p=>p.ci)).size,360);
for(const e of d.events){
 const a=d.appointments.find(a=>a.id===e.appointment);assert(a);assert.equal(a.date,e.date);assert.equal(a.patient,e.patient);assert.equal(a.status,'Atendido');
 assert.equal(d.payments.filter(p=>p.event===e.id).reduce((s,p)=>s+p.amount,0),e.paid);
 for(const u of e.used){let p=d.products.find(p=>p.id===u.id);assert(p.received<=e.date);assert(p.expiry>=e.date);assert(d.moves.some(m=>m.product===u.id&&m.patient===e.patient&&m.date===e.date&&m.qty===-u.qty))}
}
for(const p of d.products){assert.equal(d.moves.filter(m=>m.product===p.id).reduce((s,m)=>s+m.qty,0),p.stock);assert(p.stock>=0)}
for(const a of d.appointments.filter(a=>a.status==='No asistió'))assert(!d.events.some(e=>e.appointment===a.id));
assert(d.appointments.some(a=>a.date>'2026-12-18'));
console.log('PASS: reproducible patients, unique IDs, dated appointments, event/payment links, no-show exclusions, valid lots, and inventory balance.');
