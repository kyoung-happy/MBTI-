/* 실행: node tests/browser.cjs (Playwright 및 Chromium 설치, 8123 HTTP 서버 필요).
   실제 브라우저에서 주요 흐름, 모바일 레이아웃, 개인정보 미저장 검증. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const root=process.env.AESOP_TEST_URL||'http://127.0.0.1:8123/aesop-me/';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
 // 외부 웹폰트를 차단하여 오프라인 환경의 기능도 확인합니다.
 await context.route('https://fonts.googleapis.com/**',r=>r.abort());await context.route('https://fonts.gstatic.com/**',r=>r.abort());
 const page=await context.newPage(),issues=[];
 page.on('pageerror',e=>issues.push(e.message));
 page.on('response',r=>{if(r.url().startsWith(root)&&r.status()>=400)issues.push(r.status()+' '+r.url())});
 await page.goto(root);await page.waitForSelector('.preview-card');assert.equal(await page.locator('.preview-card').count(),4);
 await page.screenshot({path:'/tmp/aesop-home.png',fullPage:true});
 await page.getByRole('link',{name:'나의 캐릭터 찾기'}).click();
 await page.locator('#nickname').fill('검증 학습자');await page.locator('#session').selectOption({index:1});await page.locator('#consent').check();await page.locator('#start').click();
 for(let i=0;i<24;i++){await page.locator('#choices input').nth(i<12?4:0).check();await page.locator('#q-next').click();}
 if(await page.locator('#tie-next').isVisible()){for(const fieldset of await page.locator('.tie-row').all())await fieldset.locator('input').first().check();await page.locator('#tie-next').click();}
 await page.locator('#element-mode').selectOption('detail');await page.locator('#birth-date').fill('1995-05-17');await page.locator('#birth-time').fill('08:24');await page.locator('#calc-element').click();assert.equal(await page.locator('#birth-date').inputValue(),'');assert.equal(await page.locator('#birth-time').inputValue(),'');
 assert.match(await page.locator('#element-preview').innerText(),/연주.*월주.*일주.*시주/s);
 await page.locator('#finish').click();await page.waitForURL('**/sub/result.html');assert.equal(await page.locator('#result-content').isVisible(),true);
 const store=await page.evaluate(()=>Object.entries(localStorage).concat(Object.entries(sessionStorage)));
 assert.ok(!JSON.stringify(store).includes('1995-05-17'));assert.ok(!JSON.stringify(store).includes('08:24'));assert.ok(!JSON.stringify(store).includes('pillars'));
 await page.screenshot({path:'/tmp/aesop-result.png',fullPage:true});
 await page.goto(root+'sub/characters.html');assert.equal(await page.locator('.character-card').count(),16);await page.locator('#character-search').fill('ENTP');assert.equal(await page.locator('.character-card').count(),1);
 await page.goto(root+'sub/comparison.html');assert.equal(await page.locator('#admin-content').isVisible(),false);await page.locator('#admin-login button').click();await page.locator('#total-users').waitFor();assert.equal(await page.locator('#total-users').innerText(),'1건');
 const downloadPromise=page.waitForEvent('download');await page.locator('#csv-export').click();const downloaded=await downloadPromise;const csv=fs.readFileSync(await downloaded.path(),'utf8');assert.ok(csv.includes('검증 학습자'));assert.ok(!csv.includes('1995-05-17'));
 await page.goto(root+'sub/admin.html');await page.locator('#session-name').fill('2회차 검증');await page.locator('#session-date').fill('2026-12-28');await page.locator('#session-form button').click();await page.getByText('2회차 검증',{exact:true}).waitFor();assert.equal(await page.locator('.session-row').count(),2);
 await page.goto(root+'sub/comparison.html');assert.equal(await page.locator('#comparison-body tr').count(),2);await page.locator('#session-filter').selectOption({label:'2회차 검증'});assert.equal(await page.locator('#total-users').innerText(),'0건');await page.locator('#session-filter').selectOption('all');
 await page.screenshot({path:'/tmp/aesop-dashboard.png',fullPage:true});
 await page.locator('#admin-logout').click();await page.locator('#admin-gate').waitFor();
 await page.goto(root+'sub/references.html');assert.ok(await page.getByText('개인정보 처리',{exact:true}).isVisible());
 await page.setViewportSize({width:390,height:844});await page.goto(root);await page.locator('#menu-toggle').click();assert.ok(await page.locator('#main-nav').isVisible());await page.locator('#main-nav a[href="sub/test.html"]').click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.screenshot({path:'/tmp/aesop-mobile.png',fullPage:true});
 assert.deepEqual(issues,[]);await browser.close();console.log('PASS: 메인/검사 24문항/상세 오행/원본 미저장/결과/도감 검색/관리자/CSV/회차 추가/비교/로그아웃/참고문헌/모바일/로컬 리소스 오류 없음');
})().catch(e=>{console.error(e);process.exit(1)});
