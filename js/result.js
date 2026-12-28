/* 최근 결과를 교육용 질문 중심으로 표시합니다. 개인 결과는 현재 탭에만 표시합니다. */
(()=>{
 const result=AesopStore.latest(),content=$('#result-content');
 if(!result){$('#result-empty').hidden=false;return}
 const c=AesopCharacters.find(x=>x.type===result.type);if(!c){$('#result-empty').hidden=false;return}
 content.hidden=false;$('#result-portrait').append(portrait(c,'result-portrait'));
 setText('#result-nickname',result.nickname+'님의 이야기');setText('#result-type',c.type+' · '+c.title);setText('#result-animal',c.animal);setText('#result-fable',c.fable);setText('#result-story',c.story);setText('#result-learning',c.learning);setText('#result-prompt',c.prompt);
 $('#result-badge').append(elementBadge(result.element,result.element_mode));
 const modeLabel={none:'오행 미참여',choose:'직접 선택한 상징',simple:'간편형 · 연주 천간',detail:'상세형 · 겉글자 오행'};
 setText('#result-mode',modeLabel[result.element_mode]||'');if(result.element)setText('#element-prompt',AesopElements[result.element].prompt);else $('#element-prompt').parentElement.hidden=true;
 for(const axis of Object.keys(axisNames))$('#result-axes').append(axisBar(axis,result.scores[axis]));
 $('#print-result').onclick=()=>window.print();
 const summary=()=>c.type+' · '+c.animal+' ('+c.title+')'+(result.element?' · '+AesopElements[result.element].label:'')+'\n'+c.prompt;
 $('#copy-result').onclick=async()=>{try{await navigator.clipboard.writeText(summary());setText('#copy-status','복사했습니다. 원하는 사람에게만 공유하세요.')}catch{setText('#copy-status','복사 기능을 사용할 수 없습니다. 결과를 직접 선택하여 복사하세요.')}};
})();
