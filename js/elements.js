/* 오행 기능: 출생 원자료는 계산 함수 내부에만 전달됩니다. 반환값도 화면용으로 제한합니다.
   음력은 한국천문연구원 변환 페이지에서 양력으로 변환한 값을 입력합니다.
   1900~2050년 양력, UTC+09:00 고정, 자정 일주 변경. 절기 근사 계산/경계 주의.
   참고: USNO approximate solar coordinates, HKO 간지표 및 24절기표, KASI 일진 대조표, 국립민속박물관 한국민속대백과사전 천간점 및 인월. */
(()=> {
 const mod=(a,n)=>((a%n)+n)%n;
 const stems=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'], branches=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
 const stemElements=['wood','wood','fire','fire','earth','earth','metal','metal','water','water'];
 const branchElements=['water','earth','wood','wood','earth','fire','fire','earth','metal','metal','earth','water'];
 const empty=()=>({wood:0,fire:0,earth:0,metal:0,water:0});
 const pair=(s,b)=>({stem:mod(s,10),branch:mod(b,12),text:stems[mod(s,10)]+branches[mod(b,12)]});
 function getDate(date,time='12:00'){
  const [y,m,d]=date.split('-').map(Number), [h,min]=time.split(':').map(Number);
  const utc=Date.UTC(y,m-1,d,h,min)-9*3600000;
  const valid=new Date(Date.UTC(y,m-1,d));
  const max=new Date(Date.now()+9*3600000).toISOString().slice(0,10);
  if(!date.match(/^\d{4}-\d{2}-\d{2}$/)||!time.match(/^\d{2}:\d{2}$/)||y<1900||y>2050||date>max||valid.getUTCDate()!==d||valid.getUTCMonth()!==m-1||h<0||h>23||min<0||min>59) throw Error('1900년 이후의 유효한 과거 양력 날짜와 시간을 입력해 주세요.');
  return {y,m,d,h,min,utc,date};
 }
 // USNO의 J2000 기준 태양 겉보기 황경 근사식 (도 단위).
 function longitude(utc){
  const days=utc/86400000+2440587.5-2451545,g=(357.529+.98560028*days)*Math.PI/180;
  return mod(280.459+.98564736*days+1.915*Math.sin(g)+.020*Math.sin(2*g),360);
 }
 function yearOf(p,lon){return p.m<=2 && lon<315 && lon>270?p.y-1:p.y;}
 function simple(date){
  const p=getDate(date), lon=longitude(p.utc), y=yearOf(p,lon), year=pair(y-4,y-4);
  const warning=Math.abs(lon-315)<1.1?'입춘 전후(약 하루)로 정확한 연주 확인이 필요합니다. 간편형 결과는 잠정입니다.':'';
  return {mode:'simple',element:stemElements[year.stem],pillars:[year.text],warning};
 }
 function detail(date,time){
  const p=getDate(date,time),lon=longitude(p.utc),y=yearOf(p,lon);
  const month= Math.floor(mod(lon-315,360)/30), year=pair(y-4,y-4), monthP=pair(year.stem*2+2+month,2+month);
  // 2026-12-01 기유(己酉)일, 한국천문연구원 월별음양력 표 기준 (갑자=0).
  const days=Math.round((Date.UTC(p.y,p.m-1,p.d)-Date.UTC(2026,11,1))/86400000);
  const day=pair(45+days,45+days), hourBranch=mod(Math.floor((p.h+1)/2),12), hour=pair(day.stem*2+hourBranch,hourBranch);
  const pillars=[year,monthP,day,hour], counts=empty();
  pillars.forEach(k=>{counts[stemElements[k.stem]]++;counts[branchElements[k.branch]]++;});
  const max=Math.max(...Object.values(counts)),dominants=Object.keys(counts).filter(k=>counts[k]===max);
  const boundary=mod(lon-315,30);const warnings=[];
  if(Math.min(boundary,30-boundary)<.1)warnings.push('절입 전후 약 2~3시간 이내로 연·월주 근사 결과를 공식 절기 시각과 대조하세요.');
  if(p.h===23)warnings.push('23시대는 자시 일주 변경 기준에 따라 달라질 수 있습니다. 여기서는 자정을 기준으로 계산합니다.');
  return {mode:'detail',element:dominants.length===1?dominants[0]:null,dominants,counts,pillars:pillars.map(k=>k.text),warning:warnings.join(' ')};
 }
 window.AesopSaju={simple,detail,longitude};
})();
