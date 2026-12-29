// Analytics appended to the Reportes (Doctor) view: patient demographics,
// overdue check-ups / follow-ups, attendance and visit volume.
// Non-invasive: wraps the existing reports() and reuses the demo dataset.

let anOverdueFilter='';
const anOpenStatuses=new Set(['Por contactar','Contactado','Programado']);
const anPct=(v,t)=>t?Math.round(v/t*100)+'%':'0%';
const anDays=(from,to)=>Math.round((new Date(to+'T12:00:00')-new Date(from+'T12:00:00'))/86400000);

function anAges(){return db.patients.map(ageOf).filter(a=>typeof a==='number')}
function anAvgAge(){let a=anAges();return a.length?Math.round(a.reduce((s,x)=>s+x,0)/a.length):0}
function anAgeBuckets(){let defs=[['0–17',0,17],['18–30',18,30],['31–45',31,45],['46–60',46,60],['61+',61,999]],ages=anAges();return defs.map(([label,lo,hi])=>({label,count:ages.filter(a=>a>=lo&&a<=hi).length}))}
function anGender(){let f=db.patients.filter(p=>p.sex==='Femenino').length,m=db.patients.filter(p=>p.sex==='Masculino').length;return {f,m,o:db.patients.length-f-m,total:db.patients.length}}
function anInsurance(){let map={};db.patients.forEach(p=>{let k=p.insurance||'Sin registrar';map[k]=(map[k]||0)+1});return Object.entries(map).sort((a,b)=>b[1]-a[1])}
function anOverdue(filter=''){return db.followups.filter(f=>f.due&&f.due<today&&anOpenStatuses.has(f.status)&&(!filter||f.type===filter)).map(f=>({...f,days:anDays(f.due,today)})).sort((a,b)=>b.days-a.days)}
function anMonths(n=12){let out=[],b=new Date(today+'T12:00:00');for(let i=n-1;i>=0;i--){let d=new Date(b.getFullYear(),b.getMonth()-i,1);out.push({key:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),label:String(d.getMonth()+1).padStart(2,'0')})}return out}

// Reusable vertical bar chart (scales to its container via viewBox).
function anBars(items){
 let n=items.length,max=Math.max(1,...items.map(i=>i.value)),padL=42,padR=12,padT=22,padB=30,
  w=Math.max(360,n*64+padL+padR),h=240,base=h-padB,top=padT,chartH=base-top,slot=(w-padL-padR)/n;
 let grid=[0,.5,1].map(v=>{let y=base-v*chartH;return '<line x1="'+padL+'" y1="'+y+'" x2="'+(w-padR)+'" y2="'+y+'" stroke="#eef2f6"/><text x="'+(padL-6)+'" y="'+(y+3)+'" text-anchor="end" font-size="9" fill="#9aa8b7">'+Math.round(max*v)+'</text>'}).join('');
 let bars=items.map((it,i)=>{let bw=Math.min(40,slot*.6),x=padL+i*slot+(slot-bw)/2,bh=it.value/max*chartH,y=base-bh,color=it.color||'#4b8fcf';
  return '<g><title>'+esc(it.label)+': '+it.value+'</title><rect x="'+x+'" y="'+y+'" width="'+bw+'" height="'+bh+'" rx="3" fill="'+color+'"/><text x="'+(x+bw/2)+'" y="'+(y-5)+'" text-anchor="middle" font-size="10" font-weight="600" fill="#4a6076">'+(it.value||'')+'</text><text x="'+(x+bw/2)+'" y="'+(base+16)+'" text-anchor="middle" font-size="10" fill="#5c7086">'+esc(it.label)+'</text></g>'}).join('');
 return '<svg viewBox="0 0 '+w+' '+h+'" role="img" preserveAspectRatio="xMidYMid meet">'+grid+'<line x1="'+padL+'" y1="'+base+'" x2="'+(w-padR)+'" y2="'+base+'" stroke="#c3d1de"/>'+bars+'</svg>'}

// Reusable donut. segments: [{label,value,color}]
function anDonut(segments,total,subtitle){
 let r=58,circ=2*Math.PI*r,offset=0;
 let arcs=segments.filter(s=>s.value>0).map(s=>{let frac=total?s.value/total:0,dash=frac*circ,a='<circle cx="90" cy="90" r="'+r+'" fill="none" stroke="'+s.color+'" stroke-width="22" stroke-dasharray="'+dash+' '+circ+'" transform="rotate('+(-90+offset*360)+' 90 90)"/>';offset+=frac;return a}).join('');
 return '<svg viewBox="0 0 180 180" role="img" aria-label="'+esc(subtitle)+'"><circle cx="90" cy="90" r="'+r+'" fill="none" stroke="#e3eaf1" stroke-width="22"/>'+arcs+'<text x="90" y="86" text-anchor="middle" font-size="30" font-weight="700" fill="#2b425a">'+total+'</text><text x="90" y="107" text-anchor="middle" font-size="11" fill="#718196">'+esc(subtitle)+'</text></svg>'}

function anKeys(segments,total){return '<div class="an-keys">'+segments.map(s=>'<div class="an-key"><span><i style="background:'+s.color+'"></i>'+esc(s.label)+'</span><b>'+s.value+' · '+anPct(s.value,total)+'</b></div>').join('')+'</div>'}

function analyticsBlocks(){
 let g=anGender(),ages=anAges(),avg=anAvgAge(),minA=ages.length?Math.min(...ages):0,maxA=ages.length?Math.max(...ages):0,
  buckets=anAgeBuckets(),ins=anInsurance(),seen=new Set(db.events.map(e=>e.patient)).size,
  months=anMonths(12),monthly=months.map(m=>({label:m.label,value:db.events.filter(e=>e.date.startsWith(m.key)).length,color:'#2b9488'})),
  events12=monthly.reduce((s,m)=>s+m.value,0),
  openTotal=db.followups.filter(f=>anOpenStatuses.has(f.status)).length,
  over=anOverdue(),filtered=anOverdue(anOverdueFilter),
  past=db.appointments.filter(a=>a.date<today),att=past.filter(a=>a.status==='Atendido').length,noshow=past.filter(a=>a.status==='No asistió').length,seenCitas=att+noshow;

 let genderSegs=[{label:'Femenino',value:g.f,color:'#cf7aa6'},{label:'Masculino',value:g.m,color:'#4b8fcf'}];
 if(g.o>0)genderSegs.push({label:'Otro / sin registrar',value:g.o,color:'#edb736'});

 let kpis=[
  ['Pacientes registrados',g.total,g.f+' F · '+g.m+' M'],
  ['Edad promedio',avg+' años',ages.length?'rango '+minA+'–'+maxA+' años':'sin datos'],
  ['Pacientes atendidos',seen,events12+' atenciones (12 m)'],
  ['Chequeos vencidos',over.length,'de '+openTotal+' seguimientos abiertos']
 ].map(e=>'<div class="stat report-stat"><small>'+e[0]+'</small><b>'+e[1]+'</b><em>'+e[2]+'</em></div>').join('');

 // Card 1 — demographics
 let demographics='<article class="card space">'+heading('Analítica de pacientes','Perfil demográfico de la base de pacientes · datos de demostración',button('Exportar analítica (CSV)','onclick="exportAnalytics()"'))+
  '<div class="inside"><div class="stats">'+kpis+'</div><div class="an-grid">'+
   '<div class="an-chart an-donut"><h3>Distribución por sexo</h3>'+anDonut(genderSegs,g.total,'pacientes')+anKeys(genderSegs,g.total)+'</div>'+
   '<div class="an-chart"><h3>Grupos de edad</h3><p class="muted">Pacientes por rango etario</p>'+anBars(buckets.map(b=>({label:b.label,value:b.count})))+'</div>'+
   '<div class="an-chart"><h3>Tipo de seguro</h3><div class="an-ins">'+ins.map(([name,count])=>'<div class="an-row"><span>'+esc(name)+'</span><b>'+count+' · '+anPct(count,g.total)+'</b></div><div class="track"><div class="fill" style="width:'+(g.total?count/g.total*100:0)+'%"></div></div>').join('')+'</div></div>'+
  '</div></div></article>';

 // Card 2 — overdue check-ups / follow-ups
 let overdue='<article class="card space">'+heading('Chequeos y seguimientos vencidos',over.length+' pendientes vencidos · requieren contacto con el paciente')+
  '<div class="inside"><label>Filtrar por tipo<select onchange="anOverdueFilter=this.value;render()">'+['','Control / llamada','Cirugía','Tratamiento'].map(t=>'<option value="'+t+'" '+(anOverdueFilter===t?'selected':'')+'>'+(t||'Todos los tipos')+'</option>').join('')+'</select></label>'+
  (filtered.length?'<div class="scroll-table"><table><thead><tr><th>Paciente</th><th>Tipo</th><th>Vencía</th><th>Atraso</th><th>Estado</th><th></th></tr></thead><tbody>'+
   filtered.slice(0,50).map(o=>'<tr><td><button class="text-button" onclick="patientCRM('+o.patient+')">'+esc(patient(o.patient)?.name||'#'+o.patient)+'</button></td><td>'+esc(o.type)+'</td><td>'+o.due+'</td><td class="alert overdue-days">'+o.days+' d</td><td>'+esc(o.status)+'</td><td>'+button('Abrir ficha','onclick="patientCRM('+o.patient+')"')+'</td></tr>').join('')+
   '</tbody></table>'+(filtered.length>50?'<small>Mostrando los 50 más atrasados de '+filtered.length+'. La exportación incluye todos.</small>':'')+'</div>':'<p class="empty">No hay chequeos ni seguimientos vencidos para este filtro.</p>')+
  '</div></article>';

 // Card 3 — attendance & volume
 let attSegs=[{label:'Atendidas',value:att,color:'#2b9488'},{label:'No asistió',value:noshow,color:'#ef7a86'}];
 let volume='<article class="card space">'+heading('Asistencia y volumen de atención','Cumplimiento de citas y atenciones por mes')+
  '<div class="inside"><div class="an-grid">'+
   '<div class="an-chart an-donut"><h3>Asistencia a citas</h3>'+anDonut(attSegs,seenCitas,'citas')+anKeys(attSegs,seenCitas)+'<p class="muted">Tasa de inasistencia: '+anPct(noshow,seenCitas)+'</p></div>'+
   '<div class="an-chart" style="grid-column:span 2"><h3>Atenciones por mes</h3><p class="muted">Últimos 12 meses</p>'+anBars(monthly)+'</div>'+
  '</div></div></article>';

 return demographics+overdue+volume;
}

function exportAnalytics(){
 if(role!=='Doctor')return;
 let g=anGender(),buckets=anAgeBuckets(),ins=anInsurance(),over=anOverdue();
 downloadCSV('analitica-pacientes-'+today,[
  ['Analítica de pacientes','Generado '+today],[],
  ['Indicador','Valor'],
  ['Pacientes registrados',g.total],
  ['Edad promedio (años)',anAvgAge()],
  ['Pacientes atendidos (con atención)',new Set(db.events.map(e=>e.patient)).size],
  ['Chequeos / seguimientos vencidos',over.length],[],
  ['Distribución por sexo','Pacientes'],
  ['Femenino',g.f],['Masculino',g.m],['Otro / sin registrar',g.o],[],
  ['Grupo de edad','Pacientes'],...buckets.map(b=>[b.label,b.count]),[],
  ['Tipo de seguro','Pacientes'],...ins.map(i=>[i[0],i[1]]),[],
  ['Chequeos y seguimientos vencidos'],
  ['Paciente','Tipo','Vencía','Días de atraso','Estado'],
  ...over.map(o=>[patient(o.patient)?.name||('#'+o.patient),o.type,o.due,o.days,o.status])
 ])}

// Append analytics to the existing (financial) reports view for the Doctor role.
const _baseReports=reports;
reports=function(){let base=_baseReports();return role==='Doctor'?base+analyticsBlocks():base};
render();
