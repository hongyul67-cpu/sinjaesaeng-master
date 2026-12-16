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

const solarReasons = [
  "표의 ‘다’ 인버터가 ‘나’ 모듈의 직류 전력을 ‘가’ 조명이 쓰는 교류 전력으로 바꾼다.",
  "㉠은 모듈에서 인버터로 가는 직류, ㉡은 인버터에서 조명으로 가는 교류다. 그림에서 인버터가 변환 경계다.",
  "한순간의 출력만으로는 지속 시간을 모른다. 09시와 12시의 누적 차이는 11.5−2.0=9.5 kWh다.",
  "11시에서 12시로 가며 출력은 5에서 4 kW로 낮아졌지만 누적량은 7.0에서 11.5 kWh로 4.5 kWh 늘었다.",
  "모듈은 빛을 받아 직류를 낸다. 인버터에서 교류로 바뀐 뒤 조명이 전력을 받아 빛과 열을 낸다.",
  "그늘을 비교하려면 방향과 기울기 등을 같게 맞춘다. 두 곳 모두 남향 30°이고 09시 출력은 A 2.0 kW, B 0.8 kW다.",
  "정오에는 둘 다 3.0 kW다. 그늘이 있는 09시의 차이 2.0−0.8=1.2 kW를 놓친다.",
  "최고 출력은 동향 E가 3.2 kW로 더 크지만 하루 발전량은 남향 S가 15.0 kWh로 더 많다.",
  "여름 대표일은 15°가 15.4 kWh, 겨울 대표일은 35°가 8.5 kWh로 앞선다. 두 날짜만으로 연간 순위를 정할 수 없다.",
  "표는 시험일의 09시만 보여 준다. 태양의 높이와 방향은 계절에 따라 달라지므로 다른 계절의 배치도와 음영 기록이 필요하다.",
  "09시와 정오 기록만으로 하루 최고 시점을 확정할 수 없다. 하루 합계는 A 15.0, B 13.1 kWh로 A가 1.9 kWh 앞선다.",
  "10시 10분 두꺼운 구름과 함께 두 구역이 0.9, 1.0 kW까지 낮아졌다가 회복했다. 이 기록만으로 고장을 확정할 수 없다.",
  "B의 11시 20분 동서 차이는 2.4−0.8=1.6 kW다. A 동쪽의 10분간 감소량은 2.4−0.9=1.5 kW다.",
  "서쪽 11시 20분을 보여 주는 장면이 필요하다. 서쪽 11시 50분과 동쪽 11시 20분 자료는 각각 시각이나 위치가 다르다.",
  "구름이 지난 10시 20분 동쪽 2.3, 서쪽 2.4 kW로 회복했다. 이 자료가 빠지면 일사 변화 가능성을 검토할 근거가 줄어든다.",
  "740 W/m²는 서쪽의 14시 10분 기록이다. 동쪽은 미확인으로 남기고 같은 시각·지점의 기록을 요청한다.",
  "동쪽 14시 10분의 별도 출력 기록으로 표시 오류를 대조한다. 실제 발전량은 같은 구간의 누적 전력량 차이로 확인한다."
];
const specialFlow = {
  8:'동향 E · 남향 S → 최고 출력(kW)과 하루 발전량(kWh) 구분',
  9:'15° · 35° → 여름과 겨울의 대표일 두 개 비교',
  12:'일지 A → 두 구역의 출력과 하늘 상태 대조',
  13:'일지 A와 B → 시각별 변화와 구역별 차이 구분',
  14:'일지 B → 서쪽 11시 20분을 확인할 자료 찾기',
  15:'일지 A → 10시부터 10시 20분까지 두 구역 변화',
  16:'일지 C → 14시 10분 일사 기록의 빈칸 찾기',
  17:'일지 C → 표시값과 별도 계측 기록 비교'
};
let solarMaterialsReady=false;
function drawSlide() {
  panels.forEach((panel,index) => { panel.hidden = index !== slide; });
  const [title,text,question] = deck[slide];
  el('heading').textContent = title;
  el('bodyText').textContent = text;
  const week = first + slide;
  const figure = document.querySelector('#slides > svg.graph');
  const line = document.querySelector('#slides > .flow');
  if(line){
    if(!line.dataset.original)line.dataset.original=line.textContent;
    line.textContent=specialFlow[week] || line.dataset.original;
  }
  if(figure)figure.toggleAttribute('hidden', ![3,4,6,7,10,11].includes(week));
  const review=el('solarReview');
  if(review){
    review.open=false;
    review.querySelector('details').open=false;
    panels[slide].querySelector('.weekly-table').after(review);
  }
  el('ask').textContent = question;
  el('solarReason').textContent = solarReasons[week-1];
  el('prev').disabled = slide === 0;
  el('next').disabled = slide === deck.length - 1;
  el('position').textContent = (slide + 1) + ' / ' + deck.length;
  if (solarMaterialsReady) {
    window.SolarMaterials?.modulePage(week,panels[slide]);
    if (review && document.body.contains(review)) {
      const links=panels[slide].querySelector('.slide-activity-nav');
      if (links) links.before(review);
    }
  }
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
