# AESOP & ME — 교육용 성향 탐색 v1.0
이솝우화 캐릭터 16종과 선택형 오행 배지를 활용하는 아이스브레이킹 정적 웹사이트입니다.

## 1. 내 PC에서 실행 (설치·빌드 불필요)
1. ZIP 압축을 풉니다. 폴더 안의 index.html이 시작 파일입니다.
2. index.html을 더블 클릭하면 메인 소개 화면이 열립니다.
3. **전체 기능을 테스트하려면 HTTP 주소로 실행하는 것을 권장**합니다. 파일(file://)로 열 경우 브라우저가 페이지별 localStorage를 다르게 취급할 수 있습니다.
   - Python 설치 환경: 탐색기에서 압축을 푼 폴더에 들어가 주소창에 cmd를 입력하고 Enter.
   - 명령창에서 `python -m http.server 8000` 실행(Windows에서 python이 없으면 `py -m http.server 8000`).
   - 브라우저에서 http://localhost:8000 접속.
   - 또는 VS Code의 Live Server 확장 이용. Windows에서는 START_LOCAL.bat를 이용할 수 있습니다(Python 설치 필요).
4. 교육 체험 회차가 기본 등록되어 있어 즉시 테스트할 수 있습니다.
5. 관리자 화면에서 로컬 관리자 모드를 열면 회차 등록 및 결과 조회가 가능합니다. 이것은 보안 로그인과 다릅니다.
6. 테스트 결과는 동일 브라우저/동일 origin의 LocalStorage에 저장됩니다. 최근 결과 화면은 현재 탭 세션을 사용하며, 다른 기기/브라우저로 데이터가 공유되지 않습니다.

## 2. GitHub Pages 배포 (gh-pages 브랜치)
실제 GitHub 계정 및 저장소 지정은 아직 받지 않아 직접 배포하지 않았습니다.
1. GitHub에서 새 repository를 만듭니다. 예: aesop-me.
2. 압축을 푼 폴더 **안의 파일/폴더 전체**를 저장소 최상단에 업로드합니다(상위 aesop-me 디렉터리를 중첩하지 마세요).
3. gh-pages 브랜치를 만들고 같은 파일을 올립니다. Settings > Pages > Build and deployment > Deploy from a branch > gh-pages / (root) > Save.
4. 배포 완료 후 표시되는 https://<계정>.github.io/<저장소>/ 주소를 열어 테스트합니다.
5. source에 .nojekyll 포함. 모든 내부 링크는 상대경로이므로 repository 하위 경로에서도 동작합니다.
6. 비밀번호, service_role 키, 데이터 파일은 저장소에 올리지 않습니다.

공식 문서: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 3. Supabase 연결 (내일 설정)
기본값은 local이며 아직 실제 프로젝트에 연결하지 않았습니다. 다음 절차로 연결합니다.
1. Supabase에서 새 프로젝트를 만듭니다. SQL Editor에 sql/schema.sql 내용을 실행합니다. 선택적으로 seed.sql로 체험 회차 생성.
2. Authentication > Sign In / Providers에서 Anonymous sign-ins를 활성화합니다.
3. Authentication > Users에 이메일/비밀번호 관리자 사용자 생성. 해당 UUID를 확인하여 SQL Editor에서 다음 명령 실행:
   `insert into public.aesop_admins(user_id) values ('실제-관리자-UUID') on conflict do nothing;`
4. Project Settings 또는 Connect 화면에서 Project URL과 공개용 publishable key(또는 legacy anon key)를 확인합니다.
5. js/config.js에서 mode를 'supabase'로, url과 publishableKey를 실제 값으로 변경합니다. service_role/secret은 금지.
6. 웹을 HTTPS(GitHub Pages) 또는 localhost에서 실행합니다. 관리자 메뉴에서 등록한 계정으로 로그인하고 회차를 만듭니다.
7. 다른 시크릿 창/기기에서 참여 링크를 열어 테스트한 뒤 관리자 화면의 새로고침을 눌러 응답이 합산되는지 검증합니다.
8. 비관리자 계정으로 관리자 화면 접근, 다른 응답 SELECT/DELETE, 관리자 테이블 INSERT가 차단되는지 검증한 뒤 실교육에 사용합니다. CAPTCHA 및 rate limit, 개인정보 안내, 삭제 정책도 운영 전에 설정하세요. 로컬 자료는 자동 이관하지 않으며 CSV는 로컬 운영용 내보내기입니다.

### 데이터베이스
- aesop_admins: SQL Editor에서 등록한 관리자 UUID
- aesop_sessions: 교육 회차
- aesop_results: 닉네임, 회차 ID, 사용자 UUID, 성향 및 점수, 선택 오행 배지·방식, 응답 시각
- 출생정보/원본 간지/문항별 답변은 저장하지 않음. 참가자 별도 테이블은 만들지 않고 최소 정보를 결과 테이블에 통합했습니다.
- RLS: 인증 사용자는 활성 회차만 조회하고 자기 응답만 삽입/조회, 관리자만 전체 응답 조회·삭제 및 회차 생성·종료. 무인증 접근과 사용자에 의한 관리자 등록 차단.
- 이 버전은 정적 프론트엔드이며 브라우저 응답 점수의 진위·중복 참가·비정상 요청 방지 기능은 운영 단계에서 보강해야 합니다. 브라우저의 관리자 세션에 접속 권한이 있는 사람은 해당 기능을 사용할 수 있으므로 공유 기기에서는 반드시 로그아웃하세요.

## 4. 수정 위치
| 파일 | 설명 |
|---|---|
| index.html | 메인 페이지 |
| sub/test.html, result.html | 성향 검사, 결과 |
| sub/characters.html | 캐릭터 도감 |
| sub/admin.html, comparison.html | 회차 관리, 분석 |
| sub/references.html | 공식 출처, 계산 기준과 한계 |
| css/style.css | 다크 그린 #103B2B, 로열 그린 #008A50, 폰트 및 공통 디자인 |
| css/responsive.css | 모바일 디자인 |
| js/questions.js | 24문항 및 점수 계산 |
| js/characters.js | 16종 원전, 이야기, 학습 질문, 오행 배지 |
| js/elements.js | 간편·상세 오행 모듈 |
| js/storage.js, config.js | 저장 계층 및 Supabase 설정 |
| js/test.js, result.js, dashboard.js, manage.js | 동작 |
| img/characters.png | AI 생성 4×4 캐릭터 이미지 아틀라스(위치 순서는 characters.js와 일치) |
| img/hero.png | AI 생성 메인 이미지 |
| sql/schema.sql, seed.sql | 데이터베이스 설정 |
| tests/ | 실행 검증 스크립트 및 기록 |

나눔고딕은 Google Fonts에서 불러오고 로컬 설치 나눔고딕도 지원합니다. 네트워크가 차단되어 있으면 본문은 시스템 한글 글꼴로 대체됩니다.

## 5. 해석 및 오행 기능의 한계
- 공식 MBTI 검사 문항·평가지가 아닌 네 가지 선호쌍을 참고한 자체 24문항입니다. 결과는 심리학적 진단, 평가, 선별에 사용할 수 없습니다.
- 동점은 학습자가 직접 선택하여 16가지 중 하나로 결과를 만들며, 점수 표시에는 50:50을 유지합니다.
- 캐릭터·오행 의미는 교육용 창작이며 대응 관계가 학술적으로 검증된 것은 아닙니다.
- 간편형: 양력 생년월일 기준 정오의 입춘 연주 천간. 상세형: UTC+09:00 고정(한국), 1900년 이후 과거 유효한 양력 날짜, 태양 황경 근사식, 자정 일주 기준, 표면 8글자 오행 개수. 공동 최다 배지의 경우 본인이 선택하거나 미선택. 지장간·강약·용신·출생지/과거 표준시·정밀 절기 등을 반영하지 않습니다.
- 음력은 한국천문연구원 공식 음양력 변환 페이지에서 먼저 양력으로 변환해 입력해야 합니다. 자동 음력/윤달 변환은 제공하지 않습니다.
- 태양 황경 근사식은 USNO, 간지·절기표는 홍콩천문대, 일진 기준은 한국천문연구원 자료에 근거했습니다. 상세형은 정통 만세력과 동일한 결과를 보장하지 않습니다.
- 참조한 원전 및 개발 내역은 웹의 참고문헌 메뉴에 있습니다.

## 6. 배포 전 확인
- PC/모바일 테스트, 회차 등록/종료, 개인 결과, CSV, 출생 정보 미저장 여부.
- 실제 Supabase 연결 후 RLS 및 다중 장치 참여 확인. 학습자의 결과 공개는 본인의 의사에 따라 진행하세요.
