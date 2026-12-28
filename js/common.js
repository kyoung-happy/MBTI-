/* 공통 화면 도우미: 사용자 입력은 textContent를 이용해 HTML 삽입을 방지합니다. */
window.$=(s,p=document)=>p.querySelector(s);
window.$$=(s,p=document)=>[...p.querySelectorAll(s)];
window.el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
window.setText=(s,t)=>{const e=$(s);if(e)e.textContent=t};
window.reportError=(e,target='#status')=>{const n=$(target);if(n){n.textContent=e.message||String(e);n.classList.add('error')}else alert(e.message||String(e))};
window.assetPrefix=document.body.dataset.root||'';
window.portrait=(c,extra='')=>{const node=el('div','portrait '+extra);node.style.backgroundPosition=(c.index%4)*100/3+'% '+Math.floor(c.index/4)*100/3+'%';node.setAttribute('role','img');node.setAttribute('aria-label',c.animal+' 수채화');return node};
window.elementBadge=(key,mode)=>{if(!key)return el('span','element-badge neutral',mode==='detail'?'오행 공동 최다/미선택':'오행 미참여');const e=AesopElements[key],b=el('span','element-badge',e.label+' · '+e.title);b.style.setProperty('--element',e.color);return b};
window.axisNames={EI:['외향 E','내향 I'],SN:['감각 S','직관 N'],TF:['사고 T','감정 F'],JP:['판단 J','인식 P']};
window.axisBar=(axis,score)=>{const box=el('div','axis');const labels=el('div','axis-label');labels.append(el('span','',axisNames[axis][0]+' '+score+'%'),el('span','',100-score+'% '+axisNames[axis][1]));const track=el('div','axis-track');const fill=el('div','axis-fill');fill.style.width=score+'%';track.append(fill);box.append(labels,track);return box};
const toggle=$('#menu-toggle');if(toggle)toggle.addEventListener('click',()=>{const nav=$('#main-nav');const show=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(show))});
const mode=$('#storage-mode');if(mode)mode.textContent=AesopStore.isCloud()?'Supabase 연결 모드':'이 기기에 저장 · 로컬 모드';
