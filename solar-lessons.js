'use strict';
const {deck,records,fields,toolKey,taskName}=window.solarLesson;
const el=id=>document.getElementById(id),form=el('form');
const first=window.solarLesson.first;
const panels=Array.from(document.querySelectorAll('.weekly-guide'));
const weekNo=Number(location.hash.match(/^#quick-(\d+)$/)?.[1]||new URLSearchParams(location.search).get('w'));
let slide=weekNo>=first&&weekNo<first+deck.length&&Number.isInteger(weekNo)?weekNo-first:0;
panels.forEach(panel=>{
 const quiz=panel.querySelector('.practice-card');
 const buttons=quiz.querySelectorAll('button');
 buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach(btn=>btn.disabled=true);
  quiz.querySelector('[role=status]').textContent=(i===Number(quiz.dataset.key)?'정확합니다. ':'다시 살펴보세요. ')+quiz.dataset.feedback;
 });
});
function switchWeek(event){
 // 공용 이동 띠가 제목을 탐색할 때는 연습·과제의 바로가기 위치를 보존합니다.
 if(!event.isTrusted){drawSlide();return}
 const current=new URL(location.href);
 current.searchParams.set('w',first+slide);current.searchParams.delete('solar-part');current.hash='slides';
 history.replaceState(null,'',current);
 drawSlide();el('slides').scrollIntoView();
}

let solarMaterialsReady=false;
function drawSlide() {
  panels.forEach((panel,index) => { panel.hidden = index !== slide; });
  const [title,text,question] = deck[slide];
  el('heading').textContent = title;
  el('bodyText').textContent = text;
  el('ask').textContent = question;
  el('prev').disabled = slide === 0;
  el('next').disabled = slide === deck.length - 1;
  el('position').textContent = (slide + 1) + ' / ' + deck.length;
  if (solarMaterialsReady) window.SolarMaterials?.modulePage(first + slide,panels[slide]);
}
el('next').onclick=e=>{slide++;switchWeek(e)};el('prev').onclick=e=>{slide--;switchWeek(e)};drawSlide();
el('print').onclick=()=>window.print();
const val=n=>form.elements[n].value.trim();
let prior='',id='';
form.onsubmit=e=>{
 e.preventDefault();
 for(const field of form.querySelectorAll('[required]')){if(!field.value.trim()){field.focus();el('status').textContent='빈칸을 작성하세요.';return}}
 if(visited.size!==records.length){el('status').textContent='모형 기록을 마지막 시점까지 확인하세요.';el('forward').focus();return}
 const answer={type:'practice-answer-v1',tool:toolKey,task:taskName,cls:val('cls'),num:val('num'),name:val('student'),answers:collect()};
 const signature=JSON.stringify(answer);if(prior!==signature){id=crypto.randomUUID();prior=signature}answer.id=id;
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(answer,null,2)],{type:'application/json'}));
 link.href=url;link.download=(taskName+'_'+answer.cls+'_'+answer.num+'_'+answer.name).replace(/[<>:"/\\|?*]/g,'_')+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);el('status').textContent='답안 파일을 내려받았습니다. 선생님이 안내한 곳에 전달하세요.';
};
function renderTable(host,heads,rows){
 const table=document.createElement('table');table.className='log';const head=table.createTHead().insertRow();
 for(const title of heads){const th=document.createElement('th');th.scope='col';th.textContent=title;head.append(th)}
 const body=table.createTBody();for(const values of rows){const row=body.insertRow();for(const v of values)row.insertCell().textContent=v}
 host.replaceChildren(table);
}

let step=0;
const visited=new Set();
function show(){
 visited.add(step);
 const [title,heads,rows]=records[step];
 el('event').textContent=title;
 renderTable(el('liveLog'),heads,rows);
 el('step').textContent=(step+1)+' / '+records.length;
 el('back').disabled=step===0;
 el('forward').disabled=step===records.length-1;
}
el('back').onclick=()=>{step--;show()};
el('forward').onclick=()=>{step++;show()};
show();
function collect(){return fields.map(([name,title])=>title+' · '+val(name))}

if(location.hash.startsWith('#quick-'))requestAnimationFrame(()=>el('quick-'+(slide+first)).scrollIntoView());

solarMaterialsReady=true;
drawSlide();
