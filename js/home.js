/* 메인 페이지에 대표 캐릭터 4종 표시 */
for(const t of ['ENTP','ISTJ','INTJ','ENFJ']){
 const c=AesopCharacters.find(x=>x.type===t),article=el('article','character-card preview-card'),body=el('div','character-caption');
 body.append(el('span','type-label',c.type),el('h3','',c.animal),el('p','muted',c.title));article.append(portrait(c),body);$('#home-characters').append(article);
}
