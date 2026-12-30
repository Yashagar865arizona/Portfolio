// A sample chatbot for the invented hire firm. Fixed rules, nothing is sent anywhere.
(()=>{const log=document.getElementById('log'),f=document.getElementById('bot'),i=f.querySelector('input');
const M=[[1.6,'0.8 tonne micro',95,'about 0.7 metres'],[2.3,'1.5 tonne mini',120,'about 1 metre'],[3.1,'3 tonne mini',165,'about 1.5 metres'],[4.2,'8 tonne midi',260,'about 2.2 metres'],[5.6,'14 tonne',340,'about 2.5 metres'],[6.6,'22 tonne',430,'about 3 metres']];
let last=null,queue=Promise.resolve();
const add=(t,u)=>{const p=document.createElement('p');p.textContent=t;if(u)p.className='u';log.append(p);log.scrollTop=log.scrollHeight;return p};
const pick=d=>{const m=M.find(m=>d<=m[0]);if(!m)return'That is deeper than anything we hire out. Leave your number and someone will ring you about it.';last=m;return`For ${+d.toFixed(1)} metres you want the ${m[1]}. It's €${m[2]} a day. How many days do you need it?`};
function answer(q){q=q.toLowerCase();const n=q.match(/(\d+(?:[.,]\d+)?)\s*(cm|centi|mm|m\b|met|ft|feet|foot|day|week)?/),v=n&&parseFloat(n[1].replace(',','.')),u=n&&n[2]||'';
 if(n&&/day|week/.test(u)||n&&!u&&last&&/^\D*\d+\D*$/.test(q)&&!/deep|hole|dig/.test(q)){const d=Math.max(1,Math.round(v*(/week/.test(u)?7:1)));if(!last)return'How deep is the hole? Then I can price the days.';return d>60?'For that long, leave your number and someone will ring you with a price.':`${d} ${d==1?'day':'days'} with the ${last[1]} is €${(d*last[2]).toLocaleString('en-US')}. Leave a name and number and we'll hold it for you.`}
 if(/gate|fit|narrow|wide|width|access/.test(q)){if(last)return`The ${last[1]} is ${last[3]} wide. Measure the gate and leave a hand's width each side.`;return'The smallest one is about 0.7 metres wide. How deep is the hole? Then I can tell you which one you need.'}
 if(n&&(u||/deep|hole|dig|metre|meter/.test(q))){const d=/cm|centi/.test(u)?v/100:/mm/.test(u)?v/1000:/ft|feet|foot/.test(u)?v*.3048:v;return d>0?pick(d):'A hole of nothing is free. How deep do you need it?'}
 if(/deliver|bring|drop|collect|pick ?up/.test(q))return'I don\'t have delivery prices, so I won\'t guess. Leave a name, number and postcode and someone will ring you back.';
 if(/pool|pond/.test(q))return pick(2);if(/septic|tank/.test(q))return pick(2.8);if(/fence|post/.test(q))return pick(.8);if(/foundation|footing|extension/.test(q))return pick(1.2);if(/basement|cellar/.test(q))return pick(3.4);
 if(/price|cost|much|cheap|rate/.test(q))return last?`The ${last[1]} is €${last[2]} a day. How many days?`:'From €95 a day for the smallest. How deep is the hole?';
 if(/licen|ticket|drive|operator/.test(q))return'I\'m not sure of the rules where you are, so I\'ll pass that to a person. Leave a number and they\'ll ring you.';
 if(/^(hi|hey|hello|good)\b/.test(q))return'Hello. How deep is the hole?';if(/thank|cheers|great/.test(q))return'No bother. Mind the edges.';
 if(/human|person|call|phone|ring|name is|my number/.test(q))return'On a real site I\'d send that to the owner now. This is a sample, so nothing has been sent.';
 return'I don\'t know that one, and I won\'t make it up. On a real site I\'d take your number and pass the question on.'}
function say(q){q=q.trim();if(!q)return;add(q,1);const t=answer(/\d{7,}/.test(q)?'my number':q);queue=queue.then(()=>new Promise(r=>{const p=add('…');setTimeout(()=>{p.textContent=t;log.scrollTop=log.scrollHeight;r()},650)}))}
add('Hello. How deep is the hole?');f.onsubmit=e=>{e.preventDefault();say(i.value);i.value=''};document.querySelectorAll('.ask button').forEach(b=>b.onclick=()=>say(b.textContent))})();
