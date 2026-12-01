'use strict';
const assert=require('node:assert/strict');
const cases=[
 ['Ит ғарышта қол бұлғайды',['Ит','Қол бұлғау','Ғарыш']],
 ['Мысық бөлмеде күледі',['Мысық','Күлу','Бөлме']],
 ['Көлік саябақта жүреді',['Көлік','Жүру','Саябақ']],
 ['Щенок приветствует друзей на луне',['Ит','Қол бұлғау','Ғарыш']],
 ['A kitten laughs at home',['Мысық','Күлу','Бөлме']],
 ['Кішкентай күшік бақта жүгіріп жүр',['Ит','Жүру','Саябақ']]
];
(async()=>{const status=await (await fetch('http://127.0.0.1:4173/api/status')).json();assert.equal(status.provider,'local');for(const [prompt,expected]of cases){const start=Date.now();const r=await fetch('http://127.0.0.1:4173/api/scene',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt,scene:{type:'3D',char:'Мысық',act:'Жүру',bg:'Саябақ',duration:12}}),signal:AbortSignal.timeout(95000)});const d=await r.json();assert.equal(r.status,200,JSON.stringify(d));assert.equal(d.provider,'local');assert.deepEqual([d.scene.char,d.scene.act,d.scene.bg],expected,prompt);console.log('PASS '+prompt+' => '+expected.join(' / ')+' ('+(Date.now()-start)+' ms)')}console.log('6 live local AI scenarios passed. No cloud API or key used.')})().catch(e=>{console.error(e);process.exitCode=1});
