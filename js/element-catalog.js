/* 오행 다섯 가지 배지와 대화 질문 */
for(const [key,e] of Object.entries(AesopElements)){
 const row=el('div','session-row');row.append(elementBadge(key,'choose'),el('p','muted',e.prompt));$('#element-catalog').append(row)
}
