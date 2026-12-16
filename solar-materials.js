/* 교사용 설명 장과 이미 같은 화면에 실린 표·시범을 활동지로 연다. */
(() => {
  'use strict';
  const weeks = [
  {
    "file": "solar-flow",
    "title": "1주 · 발전 에너지 흐름도",
    "lesson": "태양광발전은 어떻게 전기를 만드나",
    "board": 2
  },
  {
    "file": "solar-flow",
    "title": "2주 · 직류·교류 계통도",
    "lesson": "인버터가 하는 일",
    "board": 21
  },
  {
    "file": "solar-flow",
    "title": "3주 · 출력·발전량 단위표",
    "lesson": "전력 · 역률 · 3상",
    "board": 7
  },
  {
    "file": "solar-flow",
    "title": "4주 · 일간 발전 기록 그래프",
    "lesson": "모듈의 성능 지표",
    "board": 18
  },
  {
    "file": "solar-flow",
    "title": "5주 · 장치별 입출력 발전 계통도",
    "lesson": "독립형과 계통연계형",
    "board": 15
  },
  {
    "file": "site-compare",
    "title": "6주 · 설치 후보 조건표",
    "lesson": "현장을 먼저 읽는다",
    "board": 31
  },
  {
    "file": "site-compare",
    "title": "7주 · 음영 시간대별 출력 비교",
    "lesson": "바이패스 다이오드 — 그늘을 견디게",
    "board": 25
  },
  {
    "file": "site-compare",
    "title": "8주 · 방향별 발전 특성표",
    "lesson": "모듈의 성능 지표",
    "board": 18
  },
  {
    "file": "site-compare",
    "title": "9주 · 기울기 비교와 자료 한계",
    "lesson": "현장을 먼저 읽는다",
    "board": 31
  },
  {
    "file": "site-compare",
    "title": "10주 · 배치안 비교 메모",
    "lesson": "어디에 세우나 — 설치 유형",
    "board": 20
  },
  {
    "file": "site-compare",
    "title": "11주 · 설치 조건 비교표",
    "lesson": "현장을 먼저 읽는다",
    "board": 31
  },
  {
    "file": "output-review",
    "title": "12주 · 이상 구간 표시 일지",
    "lesson": "무엇이 전류를 바꾸고 무엇이 전압을 바꾸나",
    "board": 19
  },
  {
    "file": "output-review",
    "title": "13주 · 사례별 확인 항목표",
    "lesson": "바이패스 다이오드 — 그늘을 견디게",
    "board": 25
  },
  {
    "file": "output-review",
    "title": "14주 · 점검 근거 메모",
    "lesson": "점검의 종류와 주기",
    "board": 36
  },
  {
    "file": "output-review",
    "title": "15주 · 점검 오답 정정표",
    "lesson": "무엇이 가장 자주 고장 나나",
    "board": 38
  },
  {
    "file": "output-review",
    "title": "16주 · 개인 발전설비 점검 기록",
    "lesson": "점검의 종류와 주기",
    "board": 36
  },
  {
    "file": "output-review",
    "title": "17주 · 최종 점검 기록과 정정 사유",
    "lesson": "점검할 때 지킬 것",
    "board": 41
  }
];
  const companion = [2,11,19,1,6,5,37,9,8,17,2,10,14,18,21,17,16,14,25,31,24,21,15,40,19,25,28,27,28,31,20,30,41,35,34,38,40,36,41,24,43,43,41,43,47,35,45];
  const assessments = [
  [
    "공장 지붕의 발전기록에서 햇빛을 전력으로 바로 바꾸는 장치를 고르세요.",
    [
      "태양광 모듈",
      "조명 부하",
      "전력량계"
    ],
    0,
    "모듈은 햇빛을 받아 직류 전력을 냅니다."
  ],
  [
    "12 V를 6 Ω 저항에 걸었다고 적힌 모형 기록의 전류는?",
    [
      "0.5 A",
      "2 A",
      "72 A"
    ],
    1,
    "전류는 전압을 저항으로 나눈 값입니다. 12 ÷ 6 = 2 A입니다."
  ],
  [
    "모형 설비가 발전소 밖 전력망과 전력을 주고받습니다. 어느 방식인가요?",
    [
      "독립형",
      "계통연계형",
      "축전지만 사용하는 방식"
    ],
    1,
    "외부 전력 계통과 연결되었다는 기록이 근거입니다."
  ],
  [
    "모형 명판에 최대전력점 전압 20 V, 전류 4 A라고 적혀 있습니다. 그 점의 전력은?",
    [
      "5 W",
      "24 W",
      "80 W"
    ],
    2,
    "같은 최대전력점에서 읽은 전압과 전류를 곱하면 80 W입니다."
  ],
  [
    "인버터의 같은 시각 직류 입력은 4.0 kW, 교류 출력은 3.6 kW입니다. 변환효율은?",
    [
      "90%",
      "111%",
      "10%"
    ],
    0,
    "출력을 입력으로 나눈 뒤 100을 곱합니다. 3.6 ÷ 4.0 × 100 = 90%입니다."
  ],
  [
    "한 장의 모듈 일부에 그늘이 생겼습니다. 일부 셀을 돌아가는 전류 경로를 마련한 부품은?",
    [
      "전력량계",
      "바이패스 다이오드",
      "인버터 표시창"
    ],
    1,
    "바이패스 다이오드는 영향을 받은 셀 묶음을 우회하는 경로를 만듭니다."
  ],
  [
    "두 후보지의 그늘 영향만 비교하려면 무엇을 같게 두나요?",
    [
      "방향·경사·시각",
      "오전과 저녁의 서로 다른 시각",
      "방향과 모듈 수를 동시에 다르게"
    ],
    0,
    "그늘 외 조건을 맞춰야 출력 차이를 그늘과 연결해 설명할 수 있습니다."
  ],
  [
    "가상 발전 일지의 누적 전력량계가 20 kWh에서 24 kWh로 바뀌었습니다. 그 사이 생산량은?",
    [
      "44 kWh",
      "4 kWh",
      "4 kW"
    ],
    1,
    "같은 계기의 나중 값에서 처음 값을 빼면 구간 생산량 4 kWh를 얻습니다."
  ],
  [
    "어제보다 출력이 낮다는 기록만 있습니다. 원인을 확인하기 위해 추가할 기록은?",
    [
      "같은 시각 일사량과 경보 이력",
      "근거 없이 고장으로 확정",
      "단위가 없는 숫자 하나"
    ],
    0,
    "출력은 일사 조건이나 설비 상태에 따라 달라져 같은 시각의 조건과 경보를 함께 봅니다."
  ],
  [
    "교실 모의 점검기록에 추락 위험 구역의 출입 통제가 확인되지 않았습니다. 담당자는 무엇을 기록해야 하나요?",
    [
      "그대로 작업 진행",
      "작업 보류와 담당자 확인 요청",
      "발전량을 크게 수정"
    ],
    1,
    "확인하지 못한 안전 조건을 표시하고 담당자의 조치 확인 전까지 작업을 보류합니다."
  ],
  [
    "설비 검토표에 기준 이름만 있고 적용 시점이 없습니다. 같은 규정으로 대조하려면 추가할 정보는?",
    [
      "담당자 출석번호",
      "지붕 색깔",
      "적용 판본과 시행일"
    ],
    2,
    "적용한 기준의 판본과 시행일을 함께 기록하면 어떤 문서를 대조했는지 다시 확인할 수 있습니다."
  ]
];
  function boardUrl(number) {
    const url = new URL('index.html',location.href);
    url.searchParams.set('bp-slide','solar-book-'+number);
    return url.href;
  }
  function moduleUrl(week,part) {
    const item = weeks[week-1];
    const url = new URL(item.file+'.html',location.href);
    url.searchParams.set('w',week);
    if (part==='demo') url.searchParams.set('solar-part','demo');
    url.hash = part==='demo' ? 'solar-demo-'+week : 'slides';
    return url.href;
  }
  const references = {
  "1": [
    "재생에너지법 제2조 · 현행 정의",
    "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1035335029"
  ],
  "4": [
    "풍력의 강풍 정지 · 기종마다 다른 정지 풍속",
    "https://www.energy.gov/cmei/wind/articles/how-do-wind-turbines-survive-severe-weather-and-storms"
  ],
  "14": [
    "표준시험조건 · 미국 국립재생에너지연구소",
    "https://www.nrel.gov/docs/fy18osti/68696.pdf#page=4"
  ],
  "19": [
    "태양전지의 온도와 출력 · 미국 에너지부",
    "https://www.energy.gov/cmei/systems/solar-photovoltaic-performance-and-efficiency-basics"
  ],
  "34": [
    "전기사업법 시행규칙 제4조 · 허가 신청서",
    "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291405"
  ],
  "35": [
    "재생에너지법 시행령 제18조의8 · 공급인증서",
    "https://www.law.go.kr/LSW/lsInfoR.do?ancYnChk=0&chrClsCd=010202&efYd=20261117&lsiSeq=291877"
  ],
  "41": [
    "산업안전보건기준 제318조 · 전기작업자의 제한",
    "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1016699391"
  ],
  "42": [
    "산업안전보건기준 제323조 · 절연용 보호구",
    "https://law.go.kr/LSW/lsLinkCommonInfo.do?lsJoLnkSeq=1029199137"
  ],
  "43": [
    "산업안전보건기준 제42조 · 추락 방지",
    "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1028063341"
  ],
  "44": [
    "산업안전보건기준 제319조 · 정전전로 작업",
    "https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1030668601"
  ],
  "45": [
    "전기사업법 시행규칙 제2조 · 전압 구분",
    "https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1030592023"
  ],
  "46": [
    "재생에너지법 제5조 · 기본계획",
    "https://www.law.go.kr/LSW/lsLawLinkInfo.do?chrClsCd=010202&lsJoLnkSeq=900473154"
  ],
  "47": [
    "대한전기협회 · KEC 142.3.1 질의회신",
    "https://kec.kea.kr/sub_coun/qna.php?b_name=qna&mode=view&number=10850"
  ]
};
  function board(slides) {
    const seen = new Set();
    for (const [i,s] of slides.entries()) {
      const number=i+1, other=companion[i];
      s.materialId='solar-book-'+number;
      s.materials=[{label:'함께 볼 개념 · '+slides[other-1].t,url:boardUrl(other)}];
      if (references[number]) s.materials.push({label:references[number][0],url:references[number][1]});
      if(number===1)s.materials.unshift({label:'처음 여는 수업 · 에너지원과 장치 구분',note:'햇빛·바람·흐르는 물부터 말해 보세요. 이어서 태양광 모듈·풍력 터빈·수차를 해당 에너지원에 짝지어 봅니다. 햇빛과 햇빛을 받는 장치는 서로 다른 칸에 씁니다.'});
      for(const [w,item] of weeks.entries()) {
        if(item.board!==number)continue;
        s.materials.push({label:'응용 · '+item.title,url:moduleUrl(w+1)});
        const suffix = String(w+1).padStart(2,'0');
        s.materials.push({label:'응용 · '+(w+1)+'주 유인물',url:new URL('handout/w'+suffix+'.html',location.href).href},
          {label:'응용 · '+(w+1)+'주 PC 짝 실습',url:new URL('handout/class-w'+suffix+'.html#practice',location.href).href});
      }
      if(!seen.has(s.u)) {
        const [q,o,a,e]=assessments[seen.size];seen.add(s.u);
        if (!s.ansq) s.assessment={q,o,a,e};  // 장별 형성평가가 있으면 우선 사용
      }
    }
  }
  function modulePage(week,guide) {
    if (!window.SlideActivity || !guide) return;
    const section=document.getElementById('slides');
    if (guide.querySelector('.slide-activity-nav')) return;
    const item=weeks[week-1], title=document.getElementById('heading').textContent;
    const question=document.getElementById('ask').textContent;
    const tables=guide.querySelectorAll(':scope > .weekly-table');
    const demo=guide.querySelector(':scope > h3');
    const extra=guide.querySelector('nav a[href*="-plus.html"]');
    const weekly=guide.querySelector('nav a[href*="handout/w"]');
    const demoPart=new URLSearchParams(location.search).get('solar-part')==='demo';
    const common=[{label:'응용 · 관련 교실 수업 장 · '+item.lesson,url:boardUrl(item.board)},
      {label:'응용 · 유인물과 후속 문항',url:weekly.href},{label:'응용 · 쉬운 단계와 심화 (닫으면 보던 장으로)',url:extra.href}];
    const commonFields='짝이 대조할 수 있도록 표의 행·단위, 그림의 화살표 또는 사용한 문장을 적으세요.';
    const options={title,source:[document.getElementById('bodyText'),section.querySelector(':scope > .flow'),section.querySelector(':scope > svg.graph:not([hidden])'),tables[0]].filter(Boolean),
      questions:[question,commonFields],url:moduleUrl(week),key:'solar/module/'+week,current:!demoPart,
      items:[...common,{label:'응용 · 같은 화면의 교사 시범 · '+demo.textContent.trim(),url:moduleUrl(week,'demo')}],anchor:tables[0],where:'afterend'};
    if(window.SlideActivity.mount(options))return;
    window.SlideActivity.mount({title:demo.textContent.trim(),source:[tables[1]],questions:['시범 표의 첫 칸에서 출발해 마지막 칸의 답이 나온 까닭을 설명하세요.',commonFields],
      url:moduleUrl(week,'demo'),key:'solar/demo/'+week,current:demoPart,
      items:[{label:'이 주 설명 장으로 · '+title,url:moduleUrl(week)},...common],anchor:tables[1],where:'afterend'});
  }
  window.SolarMaterials={board,modulePage};
})();
