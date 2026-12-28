/* 유형명, 동물, 이야기 제목을 검색할 수 있는 16종 도감 */
(()=>{
 const grid=$('#character-grid'),search=$('#character-search');
 function render(){grid.replaceChildren();const v=search.value.toLowerCase().trim();const data=AesopCharacters.filter(c=>[c.type,c.animal,c.title,c.fable].join(' ').toLowerCase().includes(v));
 for(const c of data){const article=el('article','character-card');article.append(portrait(c),el('div','character-caption'));const b=article.lastElementChild;b.append(el('span','type-label',c.type),el('h3','',c.animal+' · '+c.title),el('p','muted',c.fable),el('p','',c.story),el('p','character-question','대화 질문: '+c.prompt));grid.append(article)}
 if(!data.length)grid.append(el('p','muted','검색 결과가 없습니다.'));setText('#character-count',data.length+'종');
 }search.addEventListener('input',render);render();
})();
