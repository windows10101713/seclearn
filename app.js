const LESSONS = [
  {
    id: "basics",
    title: "1. 보안의 기본 원칙",
    level: "입문",
    body: `
      <p>정보 보안은 대부분 <strong>CIA 삼각형</strong>으로 설명합니다.</p>
      <ul>
        <li><strong>기밀성(Confidentiality)</strong>: 허가된 사람만 정보에 접근</li>
        <li><strong>무결성(Integrity)</strong>: 정보가 임의로 변경되지 않음</li>
        <li><strong>가용성(Availability)</strong>: 필요할 때 시스템을 사용할 수 있음</li>
      </ul>
      <p>그 외 핵심 원칙:</p>
      <ul>
        <li><strong>최소 권한 원칙</strong>: 업무에 필요한 최소한의 권한만 부여</li>
        <li><strong>심층 방어</strong>: 한 겹이 뚫려도 다음 겹이 막도록 여러 계층으로 방어</li>
        <li><strong>기본 거부(Deny by default)</strong>: 명시적으로 허용하지 않은 것은 모두 차단</li>
      </ul>
      <div class="card"><strong>핵심:</strong> 해킹을 배우는 목적은 공격 기술 자체가 아니라, 공격자의 관점을 이해해 더 안전하게 만드는 데 있습니다.</div>
    `,
    quiz: [
      {
        q: "정보가 임의로 변경되지 않도록 보장하는 속성은?",
        options: ["기밀성", "무결성", "가용성", "인증"],
        answer: 1,
        explain: "무결성은 데이터가 허가 없이 변경되지 않음을 보장합니다.",
      },
      {
        q: "업무에 필요한 최소한의 권한만 주는 원칙은?",
        options: ["심층 방어", "최소 권한 원칙", "기본 거부", "이중 과금"],
        answer: 1,
        explain: "최소 권한 원칙(Principle of Least Privilege)입니다.",
      },
    ],
  },
  {
    id: "network",
    title: "2. 네트워크와 HTTP 기초",
    level: "입문",
    body: `
      <p>웹 보안을 이해하려면 HTTP 요청/응답 구조를 알아야 합니다.</p>
      <pre><code>GET /login?user=alice HTTP/1.1
Host: example.com
Cookie: session=abc123
User-Agent: Mozilla/5.0 ...</code></pre>
      <ul>
        <li><strong>메서드</strong>: GET(조회), POST(전송), PUT/DELETE 등</li>
        <li><strong>상태 코드</strong>: 200(성공), 301(이동), 401(인증 필요), 403(권한 없음), 404(없음), 500(서버 오류)</li>
        <li><strong>쿠키</strong>: 서버가 브라우저에 저장시키는 상태 정보 (세션 식별자 등)</li>
        <li><strong>포트</strong>: 80(HTTP), 443(HTTPS), 22(SSH)</li>
      </ul>
      <p>브라우저 개발자 도구(F12)의 <em>Network</em> 탭에서 실제 요청을 직접 관찰해 보세요.</p>
    `,
    quiz: [
      {
        q: "로그인 상태를 유지하기 위해 브라우저에 저장되는 상태 정보는?",
        options: ["쿠키", "DNS", "포트", "헤더 압축"],
        answer: 0,
        explain: "쿠키(Cookie)는 세션 식별자 등을 브라우저에 저장합니다.",
      },
      {
        q: "HTTPS의 기본 포트 번호는?",
        options: ["21", "22", "80", "443"],
        answer: 3,
        explain: "HTTPS는 443번 포트를 사용합니다.",
      },
    ],
  },
  {
    id: "owasp",
    title: "3. OWASP Top 10 개요",
    level: "입문",
    body: `
      <p><strong>OWASP Top 10</strong>은 웹 애플리케이션에서 가장 흔하고 위험한 취약점 목록입니다. (2021 기준)</p>
      <table>
        <tr><th>번호</th><th>항목</th><th>간단한 설명</th></tr>
        <tr><td>A01</td><td>접근 제어 실패</td><td>권한이 없는 사용자가 다른 사용자의 데이터에 접근</td></tr>
        <tr><td>A02</td><td>암호화 실패</td><td>민감 정보를 평문으로 저장/전송</td></tr>
        <tr><td>A03</td><td>인젝션</td><td>SQL/OS 명령 등을 입력값으로 조작</td></tr>
        <tr><td>A04</td><td>안전하지 않은 설계</td><td>설계 단계부터 보안 고려 부족</td></tr>
        <tr><td>A05</td><td>보안 설정 오류</td><td>기본 계정, 불필요한 기능 활성화</td></tr>
        <tr><td>A06</td><td>취약한 구성요소</td><td>오래된/취약한 라이브러리 사용</td></tr>
        <tr><td>A07</td><td>인증 실패</td><td>약한 비밀번호, 세션 관리 부실</td></tr>
        <tr><td>A08</td><td>무결성 실패</td><td>검증 없는 업데이트/라이브러리 사용</td></tr>
        <tr><td>A09</td><td>로깅/모니터링 실패</td><td>공격 흔적을 탐지하지 못함</td></tr>
        <tr><td>A10</td><td>SSRF</td><td>서버가 공격자가 지정한 주소로 요청을 보냄</td></tr>
      </table>
    `,
    quiz: [
      {
        q: "입력값을 조작해 DB 쿼리의 구조를 바꾸는 취약점은?",
        options: ["XSS", "CSRF", "SQL 인젝션", "DDoS"],
        answer: 2,
        explain: "SQL 인젝션은 입력값으로 쿼리 구조를 변경하는 취약점입니다.",
      },
    ],
  },
  {
    id: "sqli",
    title: "4. SQL 인젝션 (시뮬레이션)",
    level: "중급",
    body: `
      <p><strong>SQL 인젝션</strong>은 사용자 입력이 쿼리 문자열에 그대로 합쳐질 때 발생합니다.</p>
      <p>아래 시뮬레이터는 <strong>실제 DB에 전혀 접속하지 않고</strong>, 쿼리가 어떻게 만들어지는지만 보여줍니다.</p>
      <div id="sandbox"></div>
      <h2>방어 방법</h2>
      <ul>
        <li><strong>파라미터 바인딩(Prepared Statement)</strong>: 입력을 데이터로만 취급</li>
        <li>ORM 사용 시에도 원시 쿼리 문자열 연결을 피하기</li>
        <li>입력 검증은 보조 수단이며, 근본 해결은 바인딩</li>
        <li>DB 계정에는 최소 권한만 부여</li>
      </ul>
    `,
    sandbox: "sqli",
    quiz: [
      {
        q: "SQL 인젝션을 근본적으로 막는 가장 좋은 방법은?",
        options: ["입력 길이 제한만 두기", "파라미터 바인딩(Prepared Statement) 사용", "비밀번호를 길게 만들기", "HTTP를 HTTPS로 바꾸기"],
        answer: 1,
        explain: "바인딩은 입력을 쿼리 구조와 분리해 데이터로만 처리합니다.",
      },
    ],
  },
  {
    id: "xss",
    title: "5. XSS (크로스 사이트 스크립팅)",
    level: "중급",
    body: `
      <p><strong>XSS</strong>는 공격자가 만든 스크립트가 다른 사용자의 브라우저에서 실행되는 취약점입니다.</p>
      <p>아래 실습은 <strong>내가 입력한 내용을 내 화면에서만</strong> 렌더링해 차이를 비교합니다.</p>
      <div id="sandbox"></div>
      <h2>방어 방법</h2>
      <ul>
        <li>출력 시 HTML 이스케이프 (<code>textContent</code> 사용, <code>innerHTML</code> 지양)</li>
        <li>Content-Security-Policy(CSP) 헤더 설정</li>
        <li>쿠키에 <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code> 속성 부여</li>
        <li>프레임워크의 자동 이스케이프 기능 활용 (React, Vue 등)</li>
      </ul>
    `,
    sandbox: "xss",
    quiz: [
      {
        q: "사용자 입력을 안전하게 화면에 출력하기 위해 피해야 할 방식은?",
        options: ["textContent 사용", "innerHTML에 입력값 그대로 삽입", "출력 전 이스케이프", "CSP 설정"],
        answer: 1,
        explain: "innerHTML에 검증되지 않은 값을 넣으면 스크립트가 실행될 수 있습니다.",
      },
      {
        q: "쿠키에서 자바스크립트로 접근하지 못하도록 막는 속성은?",
        options: ["Secure", "HttpOnly", "Path", "Max-Age"],
        answer: 1,
        explain: "HttpOnly 속성은 document.cookie로 쿠키 접근을 막아 XSS 피해를 줄입니다.",
      },
    ],
  },
  {
    id: "hashing",
    title: "6. 비밀번호 저장: 해싱과 솔트",
    level: "중급",
    body: `
      <p>비밀번호는 <strong>암호화가 아니라 해싱</strong>하여 저장해야 합니다. 해시는 단방향이라 원래 값으로 되돌릴 수 없습니다.</p>
      <p>같은 비밀번호라도 같은 해시가 나오면 레인보우 테이블 공격에 취약하므로 <strong>솔트(Salt)</strong>를 함께 사용합니다.</p>
      <div id="sandbox"></div>
      <h2>실무 권장</h2>
      <ul>
        <li>빠른 해시(MD5, SHA-1, 단순 SHA-256)는 비밀번호 저장에 부적합</li>
        <li>bcrypt, scrypt, Argon2 같은 <strong>느린 전용 해시</strong> 사용</li>
        <li>서비스마다 고유한 솔트 사용</li>
      </ul>
    `,
    sandbox: "hash",
    quiz: [
      {
        q: "비밀번호 저장에 적합한 방식은?",
        options: ["평문 저장", "가역 암호화 후 저장", "솔트를 포함한 전용 해시(bcrypt/Argon2)", "MD5 단순 해시"],
        answer: 2,
        explain: "솔트와 느린 전용 해시를 함께 쓰는 것이 권장됩니다.",
      },
    ],
  },
  {
    id: "csrf-auth",
    title: "7. 인증과 세션 관리",
    level: "중급",
    body: `
      <p>인증 취약점은 로그인 자체뿐 아니라 <strong>세션 관리</strong>에서도 자주 발생합니다.</p>
      <ul>
        <li><strong>약한 비밀번호 정책</strong> → 다중 인증(MFA)으로 보완</li>
        <li><strong>세션 고정(Session Fixation)</strong> → 로그인 성공 시 세션 ID 재발급</li>
        <li><strong>CSRF</strong> → 로그인된 사용자의 의도치 않은 요청 방지: CSRF 토큰, <code>SameSite</code> 쿠키</li>
        <li><strong>로그아웃/만료</strong> → 서버 측에서 세션을 무효화해야 함</li>
      </ul>
      <div class="card">로그인 실패 메시지는 "아이디가 없습니다"와 "비밀번호가 틀렸습니다"를 구분하지 말고 <strong>"아이디 또는 비밀번호가 올바르지 않습니다"</strong>로 통일하세요. (사용자 열거 공격 방지)</div>
    `,
    quiz: [
      {
        q: "로그인 성공 직후 세션 ID를 새로 발급하는 이유는?",
        options: ["서버 속도를 높이기 위해", "세션 고정 공격을 막기 위해", "쿠키 용량을 줄이기 위해", "HTML을 압축하기 위해"],
        answer: 1,
        explain: "세션 고정 공격은 로그인 전 세션 ID를 탈취한 뒤 인증된 세션으로 사용하는 방식입니다.",
      },
    ],
  },
  {
    id: "pentest",
    title: "8. 침투 테스트 절차와 윤리",
    level: "고급",
    body: `
      <p>전문적인 모의 해킹은 정해진 절차를 따릅니다.</p>
      <ol>
        <li><strong>사전 협의(Scope):</strong> 대상, 범위, 기간, 금지 사항을 서면으로 확정</li>
        <li><strong>정찰(Reconnaissance):</strong> 공개 정보 수집 (허가된 범위 내)</li>
        <li><strong>스캐닝/분석:</strong> 서비스, 버전, 설정 확인</li>
        <li><strong>취약점 검증:</strong> 최소한의 영향으로 존재 여부만 확인</li>
        <li><strong>보고:</strong> 재현 절차, 영향도, 위험 등급(CVSS), 권장 조치 기재</li>
        <li><strong>재검증:</strong> 조치 후 수정 여부 확인</li>
      </ol>
      <div class="card">
        <strong>윤리 수칙</strong>
        <ul>
          <li>허가받지 않은 시스템에 접근하거나 테스트하지 않습니다.</li>
          <li>발견한 정보는 공개 전에 책임 있게(Responsible Disclosure) 제보합니다.</li>
          <li>데이터를 유출하거나 서비스를 방해하지 않습니다.</li>
        </ul>
      </div>
      <p>국내에서는 정보통신망법 등에 따라 허가 없는 침입이 처벌될 수 있으니 반드시 합법적인 환경에서만 연습하세요.</p>
    `,
    quiz: [
      {
        q: "모의 해킹을 시작하기 전 가장 먼저 해야 할 일은?",
        options: ["취약점 공개", "대상 범위와 허가 확인", "exploit 실행", "보고서 발송"],
        answer: 1,
        explain: "허가와 범위(Scope)의 확정이 가장 먼저입니다.",
      },
    ],
  },
  {
    id: "terminal",
    title: "9. 가상 서버 명령어 실습",
    level: "입문",
    body: `
      <p>아래 터미널은 브라우저 안에 만들어진 <strong>가상 리눅스 서버</strong>입니다. 실제 서버나 네트워크에 접속하지 않으며, 명령 결과는 시뮬레이션입니다.</p>
      <h2>자주 쓰는 명령어</h2>
      <table>
        <tr><th>명령어</th><th>설명</th></tr>
        <tr><td><code>pwd</code></td><td>현재 위치 확인</td></tr>
        <tr><td><code>ls -la</code></td><td>숨김 파일 포함 상세 목록</td></tr>
        <tr><td><code>cd 경로</code></td><td>디렉터리 이동</td></tr>
        <tr><td><code>cat 파일</code></td><td>파일 내용 출력</td></tr>
        <tr><td><code>grep 패턴 파일</code></td><td>로그 등에서 특정 문자열 찾기</td></tr>
        <tr><td><code>cat 파일 | grep 패턴</code></td><td>파이프(|)로 명령 결과를 다음 명령에 전달</td></tr>
        <tr><td><code>whoami</code>, <code>id</code></td><td>현재 계정과 권한 확인</td></tr>
        <tr><td><code>nmap 10.0.0.5</code></td><td>대상 서버의 열린 포트 확인 (실습 네트워크 전용)</td></tr>
      </table>
      <div class="card"><strong>팁:</strong> 위쪽 방향키(↑)로 이전 명령을 다시 불러올 수 있습니다. <code>help</code>로 전체 목록을 볼 수 있습니다.</div>
      <h2>가상 서버 터미널</h2>
      <div id="sandbox"></div>
    `,
    sandbox: "terminal",
    quiz: [
      {
        q: "ls -la 에서 -a 옵션의 의미는?",
        options: ["파일을 삭제", "숨김 파일(.으로 시작)도 표시", "파일을 압축", "권한을 변경"],
        answer: 1,
        explain: "-a 옵션은 .으로 시작하는 숨김 파일까지 표시합니다.",
      },
      {
        q: "가상 서버에서 /etc/shadow 파일을 읽을 때 Permission denied가 나오는 이유는?",
        options: ["서버가 고장나서", "최소 권한 원칙에 따라 일반 계정의 접근을 막기 때문", "파일이 존재하지 않아서", "명령어 철자가 틀려서"],
        answer: 1,
        explain: "민감한 파일은 일반 사용자에게 접근 권한을 주지 않는 것이 기본 방어입니다.",
      },
    ],
  },
  {
    id: "linux",
    title: "10. 리눅스 기초 (파일·권한·파이프·프로세스)",
    level: "입문",
    body: `
      <p>보안 실습의 대부분은 리눅스 서버에서 이뤄집니다. 아래 내용을 익힌 뒤 가상 터미널에서 직접 따라 해 보세요.</p>
      <h2>1. 디렉터리 구조</h2>
      <table>
        <tr><th>경로</th><th>역할</th></tr>
        <tr><td><code>/</code></td><td>최상위(루트) 디렉터리</td></tr>
        <tr><td><code>/home/계정</code></td><td>일반 사용자의 홈 (<code>~</code>로 표시)</td></tr>
        <tr><td><code>/etc</code></td><td>설정 파일 (<code>passwd</code>, <code>shadow</code> 등)</td></tr>
        <tr><td><code>/var/log</code></td><td>로그 파일 (침입 흔적을 찾을 때 가장 먼저 봅니다)</td></tr>
        <tr><td><code>/root</code></td><td>관리자(root) 계정의 홈</td></tr>
        <tr><td><code>/tmp</code></td><td>임시 파일</td></tr>
      </table>
      <h2>2. 파일 다루기</h2>
      <p><code>ls -la</code>, <code>cd</code>, <code>cat</code>, <code>cp 원본 대상</code>, <code>mv 원본 대상</code>, <code>rm 파일</code>(폴더는 <code>rm -r</code>), <code>find / -name "*.txt"</code></p>
      <h2>3. 권한 (rwx)</h2>
      <p><code>ls -l</code>의 <code>-rw-r--r--</code>는 <strong>소유자 / 그룹 / 기타</strong> 순서로 읽기(r)·쓰기(w)·실행(x) 권한을 나타냅니다.</p>
      <ul>
        <li><code>chmod 755 파일</code>처럼 숫자(r=4, w=2, x=1)로 지정하거나</li>
        <li><code>chmod u+x 파일</code>처럼 기호로 추가(+)·제거(-)합니다.</li>
      </ul>
      <div class="card"><strong>보안 포인트:</strong> <code>chmod 777</code>처럼 모두에게 쓰기 권한을 주면 누구나 파일을 바꿀 수 있습니다. 최소 권한 원칙을 지키세요.</div>
      <h2>4. 파이프와 리다이렉션</h2>
      <ul>
        <li><code>명령 | 명령</code> : 앞 결과를 다음 명령의 입력으로 전달</li>
        <li><code>명령 &gt; 파일</code> : 결과를 파일에 덮어쓰기 저장</li>
        <li><code>명령 &gt;&gt; 파일</code> : 결과를 파일 끝에 이어쓰기</li>
      </ul>
      <p>예) <code>grep Failed /var/log/auth.log | wc -l</code> → 실패 기록 줄 수 세기</p>
      <p>공백이 들어간 검색어는 따옴표로 감싸세요. 예) <code>grep "Failed password" /var/log/auth.log</code></p>
      <h2>5. 계정과 프로세스</h2>
      <p><code>whoami</code>, <code>id</code>로 현재 계정과 권한을 확인합니다. <code>ps</code>로 실행 중인 프로세스를 봅니다. <code>sudo</code>는 관리자 권한을 빌리는 명령이라 감사 기록이 남습니다.</p>
      <h2>6. 스크립트 실행</h2>
      <p>셸 스크립트는 실행 권한(x)이 있어야 <code>./hello.sh</code>처럼 실행할 수 있습니다. 권한이 없으면 <code>Permission denied</code>가 나옵니다.</p>
      <h2>가상 서버 실습</h2>
      <div class="card"><strong>실습 과제:</strong> <code>~/vault/flag.txt</code>는 읽기 권한이 없습니다. 권한을 바꾸고 flag를 submit 하세요. 파이프 실습 과제(로그 실패 횟수 세기)도 함께 있습니다.</div>
      <div id="sandbox"></div>
    `,
    sandbox: "terminal",
    quiz: [
      {
        q: "ls -l 출력에서 -rwxr-x--- 의 기타(others) 사용자 권한은?",
        options: ["rwx", "r-x", "---", "rw-"],
        answer: 2,
        explain: "권한은 소유자, 그룹, 기타 순서이며 마지막 세 글자(---)가 기타 권한입니다.",
      },
      {
        q: "grep Failed /var/log/auth.log | wc -l 명령의 의미는?",
        options: ["로그를 삭제한다", "Failed가 포함된 줄 수를 센다", "로그 파일을 압축한다", "비밀번호를 바꾼다"],
        answer: 1,
        explain: "파이프(|)로 grep 결과를 wc -l에 넘겨 줄 수를 셉니다.",
      },
      {
        q: "보안 점검에서 /var/log 디렉터리를 먼저 보는 이유는?",
        options: ["프로그램을 설치하려고", "접속 기록과 오류 기록으로 침입 흔적을 확인하려고", "시스템 시간을 바꾸려고", "임시 파일을 지우려고"],
        answer: 1,
        explain: "로그에는 로그인 시도, 명령 기록 등 침입 흔적이 남아 있습니다.",
      },
    ],
  },
  {
    id: "toollab",
    title: "11. 보안 도구 실습 (nmap, hydra, gobuster, sqlmap 외)",
    level: "입문~중급",
    body: `
      <p>이 실습에서는 보안 점검 도구들을 <strong>가상 실습 네트워크</strong>에 대해 직접 실행해 봅니다. 실제 네트워크로 요청이 나가지 않으며, 결과는 실습용으로 미리 정해진 값입니다.</p>
      <h2>nmap: 열린 포트와 서비스 확인</h2>
      <table>
        <tr><th>옵션</th><th>설명</th></tr>
        <tr><td><code>-sV</code></td><td>서비스 버전 탐지</td></tr>
        <tr><td><code>-sC</code></td><td>기본 스크립트 실행 (추가 정보 확인)</td></tr>
        <tr><td><code>-p 목록</code></td><td>포트 지정 (예: <code>22,80</code>, <code>1-1000</code>, <code>-</code>은 전체)</td></tr>
        <tr><td><code>-Pn</code></td><td>호스트 응답 확인 생략</td></tr>
      </table>
      <h2>hydra: 약한 비밀번호 찾기</h2>
      <table>
        <tr><th>옵션</th><th>설명</th></tr>
        <tr><td><code>-l 사용자</code></td><td>사용자 이름 지정</td></tr>
        <tr><td><code>-P 파일</code></td><td>비밀번호 목록 파일 지정</td></tr>
        <tr><td><code>-t 숫자</code></td><td>동시 작업 수 (낮을수록 대상에 부담이 적음)</td></tr>
        <tr><td><code>-V</code>, <code>-f</code></td><td>시도 과정 표시 / 첫 성공 시 중단</td></tr>
      </table>
      <h2>가상 실습 네트워크</h2>
      <p>아래 주소는 모두 브라우저 안의 가상 호스트입니다. <code>hosts</code> 명령으로 목록을 확인할 수 있습니다.</p>
      <ul>
        <li><code>10.0.0.5</code> web-lab: SSH, 웹, MySQL 포트 열림</li>
        <li><code>10.0.0.7</code> file-lab: FTP(익명 로그인 허용), SMB</li>
        <li><code>10.0.0.9</code> secure-lab: 필요한 포트만 열림</li>
      </ul>
      <div class="card"><strong>방어 관점:</strong> 스캔 결과에서 불필요한 포트를 찾아 닫고, 강한 비밀번호와 실패 횟수 제한(잠금)을 적용하는 것이 핵심입니다. <code>defense on</code>으로 잠금 정책이 공격을 어떻게 막는지 확인해 보세요.</div>
      <h2>웹 점검 도구: gobuster, nikto, sqlmap</h2>
      <table>
        <tr><th>도구</th><th>명령 예시</th><th>하는 일</th></tr>
        <tr><td>gobuster</td><td><code>gobuster dir -u http://10.0.0.5 -w dirs.txt</code></td><td>단어 목록으로 숨은 경로(/admin 등)를 찾음</td></tr>
        <tr><td>nikto</td><td><code>nikto -h http://10.0.0.5</code></td><td>웹 서버의 기본 설정 문제를 점검</td></tr>
        <tr><td>sqlmap</td><td><code>sqlmap -u "http://10.0.0.5/item.php?id=1"</code></td><td>URL 파라미터의 SQL 인젝션 여부를 탐지</td></tr>
      </table>
      <h2>해시 크랙과 패킷 확인: john, sniff</h2>
      <table>
        <tr><th>도구</th><th>명령 예시</th><th>하는 일</th></tr>
        <tr><td>john</td><td><code>john --wordlist=common.txt hashes.txt</code></td><td>저장된 해시를 단어 목록과 비교해 원래 비밀번호를 찾음</td></tr>
        <tr><td>sniff (tcpdump/Wireshark 대용)</td><td><code>sniff 10.0.0.7</code></td><td>네트워크 패킷 기록을 보고 평문 전송 여부를 확인</td></tr>
      </table>
      <p>이 도구들의 핵심은 <strong>공격 결과를 보고 방어를 생각하는 것</strong>입니다. 예를 들어 FTP는 비밀번호를 평문으로 보내고, MD5 해시는 너무 빨라 쉽게 깨집니다.</p>
      <h2>보안 도구 시뮬레이터</h2>
      <div id="sandbox"></div>
    `,
    sandbox: "toollab",
    quiz: [
      {
        q: "nmap의 -sV 옵션이 하는 일은?",
        options: ["SSL 인증서 생성", "서비스 버전 탐지", "가상 머신 실행", "스캔 속도 최대화"],
        answer: 1,
        explain: "-sV는 열린 포트에서 실행 중인 서비스와 버전을 확인합니다.",
      },
      {
        q: "hydra의 -P 옵션이 의미하는 것은?",
        options: ["단일 비밀번호 지정", "비밀번호 목록 파일 지정", "포트 번호 지정", "프로그램 버전 출력"],
        answer: 1,
        explain: "-P는 여러 비밀번호가 들어 있는 목록 파일을 지정합니다. 소문자 -p는 단일 비밀번호입니다.",
      },
      {
        q: "로그인 실패 횟수 제한(잠금) 정책이 대입 공격에 주는 효과는?",
        options: ["공격 속도가 빨라진다", "연속 실패 후 시도를 막아 대입 공격을 어렵게 한다", "비밀번호가 평문으로 저장된다", "열린 포트 수가 늘어난다"],
        answer: 1,
        explain: "시도 횟수를 제한하면 목록 전체를 대입하기 어려워집니다.",
      },
      {
        q: "FTP 패킷을 sniff로 보면 비밀번호가 어떻게 보이나요?",
        options: ["자동으로 암호화되어 보이지 않는다", "평문으로 보인다", "해시 값으로 보인다", "패킷에 포함되지 않는다"],
        answer: 1,
        explain: "FTP는 USER/PASS 명령을 평문으로 보냅니다. 그래서 SFTP나 FTPS 같은 암호화 프로토콜을 써야 합니다.",
      },
      {
        q: "gobuster에서 403 응답이 나온 경로에 대해 올바른 해석은?",
        options: ["존재하지 않는 경로다", "경로는 존재하지만 접근이 거부된 것이다", "서버가 꺼져 있다", "비밀번호가 맞았다는 뜻이다"],
        answer: 1,
        explain: "403은 경로가 있지만 접근이 막혔다는 뜻입니다. 이런 경로도 노출을 줄이는 것이 좋습니다.",
      },
    ],
  },
  {
    id: "mission",
    title: "12. 랜덤 모의 해킹 미션",
    level: "실전",
    body: `
      <p>이 미션은 <strong>매번 대상이 새로 만들어집니다.</strong> IP, 열린 포트와 버전, 로그인 서비스(ssh 또는 ftp), 계정, 비밀번호 목록, 플래그 파일이 미션마다 바뀌므로 앞에서 배운 절차를 그대로 따라 해야 합니다.</p>
      <h2>진행 순서</h2>
      <ol>
        <li><code>target</code>으로 대상 확인</li>
        <li><code>nmap IP</code>로 열린 포트와 서비스 버전 확인</li>
        <li><code>wordlist</code>로 목록을 보고 <code>hydra -l 계정 -P pass.txt 프로토콜://IP</code>로 대입 공격</li>
        <li>찾은 계정과 비밀번호로 <code>ssh</code> 또는 <code>ftp</code> 로그인</li>
        <li><code>ls</code>, <code>cat</code>으로 플래그 읽기 후 <code>submit</code>으로 제출</li>
      </ol>
      <div class="card"><strong>알고리즘 학습 포인트:</strong> 실제 점검에서는 정해진 답을 외우는 것이 아니라, 정보 수집 → 취약점 확인 → 침투 → 제출 순서를 매번 다시 밟는 것이 중요합니다. 미션이 바뀌어도 같은 흐름이 통하는지 확인해 보세요.</div>
      <div class="card"><strong>윤리 원칙:</strong> 이 미션의 모든 대상은 브라우저 안의 가상 주소입니다. 실제 서버나 남의 시스템에는 같은 방식으로 시도하면 안 됩니다.</div>
      <h2>모의 해킹 미션 터미널</h2>
      <div id="sandbox"></div>
    `,
    sandbox: "mission",
    quiz: [
      {
        q: "미션 대상을 바꾸려면 어떤 명령을 쓰나요?",
        options: ["clear", "new", "target", "exit"],
        answer: 1,
        explain: "new는 새 미션을 만들어 IP, 서비스, 계정, 비밀번호, 플래그를 모두 새로 정합니다.",
      },
      {
        q: "hydra 대입 공격 전에 nmap을 먼저 해야 하는 이유는?",
        options: ["플래그 파일 위치를 알기 위해", "열린 포트와 로그인 서비스를 확인해야 하므로", "비밀번호를 암호화하기 위해", "네트워크 속도를 올리기 위해"],
        answer: 1,
        explain: "어떤 서비스가 열려 있는지 알아야 올바른 프로토콜로 대입 공격을 할 수 있습니다.",
      },
      {
        q: "찾은 약한 비밀번호에 대한 올바른 방어는?",
        options: ["같은 비밀번호를 계속 쓴다", "긴 무작위 비밀번호와 MFA, 실패 횟수 제한을 적용한다", "포트를 모두 연다", "비밀번호를 평문 파일로 보관한다"],
        answer: 1,
        explain: "대입 공격은 목록에 있는 약한 비밀번호에 무력하므로 강한 인증과 잠금 정책이 필요합니다.",
      },
    ],
  },
  {
    id: "practice",
    title: "13. 추천 실습 환경",
    level: "실전",
    body: `
      <p>아래 플랫폼은 합법적으로 공격 기법을 연습할 수 있도록 설계된 곳입니다.</p>
      <div class="grid">
        <div class="card"><strong>OWASP Juice Shop</strong><br/>웹 취약점 전반 실습<br/><span class="tag">웹</span><span class="tag">입문~중급</span></div>
        <div class="card"><strong>DVWA</strong><br/>기초 웹 취약점 단계별 실습<br/><span class="tag">웹</span><span class="tag">입문</span></div>
        <div class="card"><strong>PortSwigger Web Security Academy</strong><br/>무료 웹 보안 강의 + 랩<br/><span class="tag">웹</span><span class="tag">중급</span></div>
        <div class="card"><strong>OverTheWire Bandit</strong><br/>리눅스 명령어 기초<br/><span class="tag">리눅스</span><span class="tag">입문</span></div>
        <div class="card"><strong>TryHackMe</strong><br/>가이드형 학습 경로<br/><span class="tag">종합</span><span class="tag">입문~중급</span></div>
        <div class="card"><strong>Hack The Box</strong><br/>실전형 머신 CTF<br/><span class="tag">종합</span><span class="tag">고급</span></div>
      </div>
      <h2>로컬 실습 예시 (Docker)</h2>
      <pre><code>docker run --rm -p 3000:3000 bkimminich/juice-shop</code></pre>
      <p>실행 후 <code>http://localhost:3000</code>에서 연습하세요.</p>
    `,
    quiz: [
      {
        q: "합법적으로 공격 기법을 연습할 수 있는 대상은?",
        options: ["이웃의 와이파이", "회사 서버 무단 접속", "Juice Shop 같은 로컬 실습 환경", "공개 쇼핑몰 테스트"],
        answer: 2,
        explain: "실습용으로 설계된 로컬 환경이나 CTF 플랫폼만 사용하세요.",
      },
    ],
  },
  {
    id: "hardening",
    title: "14. 방어 실습: 서버 설정 강화",
    level: "입문~중급",
    body: `
      <p>가상 서버의 보안 점검 결과를 확인하고, 설정을 직접 강화한 다음 다시 점검합니다. 모든 변경은 브라우저 안의 시뮬레이션에만 적용됩니다.</p>
      <h2>실습 순서</h2>
      <ol>
        <li><code>audit</code>로 외부에 열린 데이터베이스 포트, 웹 보안 헤더, 관리 경로 설정을 확인합니다.</li>
        <li><code>fix database</code>, <code>fix headers</code>, <code>fix admin</code>으로 항목별 방어 설정을 적용합니다.</li>
        <li><code>status</code>로 설정을 확인하고 <code>audit</code>를 다시 실행해 결과를 검증합니다.</li>
      </ol>
      <div class="card"><strong>학습 포인트:</strong> 점검은 취약점을 나열하는 데서 끝나지 않습니다. 위험도에 따라 수정하고, 다시 점검해 실제로 해결됐는지 확인하는 과정까지가 방어 업무입니다.</div>
      <h2>가상 서버 보안 설정 실습</h2>
      <div id="sandbox"></div>
    `,
    sandbox: "hardening",
    quiz: [
      {
        q: "설정 변경 후 audit를 다시 실행하는 가장 중요한 이유는?",
        options: ["로그를 지우기 위해", "수정 사항이 실제로 반영되어 문제가 해결됐는지 확인하기 위해", "새 취약점을 만들기 위해", "서버 주소를 바꾸기 위해"],
        answer: 1,
        explain: "보안 변경은 재점검으로 검증해야 합니다. 명령 성공 메시지만으로 문제가 해결됐다고 단정할 수 없습니다.",
      },
      {
        q: "데이터베이스 포트에 적용할 가장 적절한 방어는?",
        options: ["인터넷 전체에 계속 공개", "필요한 내부 서비스만 접근하도록 네트워크 접근을 제한", "관리자 암호를 코드에 기록", "로그를 비활성화"],
        answer: 1,
        explain: "최소 노출 원칙에 따라 데이터베이스는 필요한 서비스와 네트워크에서만 접근 가능해야 합니다.",
      },
    ],
  },
  {
    id: "real-linux",
    title: "15. Docker 실제 리눅스 명령어 실습",
    level: "입문",
    body: `
      <p>브라우저 시뮬레이터가 아닌 <strong>실제 Debian Linux 컨테이너</strong>에서 Bash와 Linux 명령을 실행합니다. Docker Desktop이 실행 중이어야 하며, PowerShell에서 프로젝트 폴더로 이동해 아래 명령을 실행하세요.</p>
      <h2>1. 실습 이미지 만들기</h2>
      <pre><code>docker build -t seclearn-linux .</code></pre>
      <h2>2. 격리된 Linux 셸 시작하기</h2>
      <pre><code>docker run --rm -it --network none --read-only --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=128 --memory=512m --cpus=1 --tmpfs /tmp:rw,nosuid,nodev,noexec,size=64m --tmpfs /home/student:rw,nosuid,nodev,size=128m,uid=1000,gid=1000,mode=700 seclearn-linux</code></pre>
      <p>셸을 끝내려면 <code>exit</code>를 입력하세요. 컨테이너에는 네트워크 연결과 호스트 폴더 공유가 없고, 종료하면 실습 중 만든 파일은 삭제됩니다.</p>
      <h2>3. 실제 명령으로 로그 분석하기</h2>
      <p>컨테이너 안에서 다음 과제를 직접 풀어 보세요. 정답 예시를 먼저 보지 않고 순서대로 시도해 보세요.</p>
      <ol>
        <li><code>pwd</code>, <code>whoami</code>, <code>id</code>로 현재 경로와 계정을 확인합니다.</li>
        <li><code>cp /opt/seclearn-lab/auth.log ~/auth.log</code>로 샘플 로그를 홈 폴더에 복사합니다.</li>
        <li><code>grep "Failed password" ~/auth.log</code>로 실패한 로그인 기록만 찾고, <code>grep -c "Failed password" ~/auth.log</code>로 개수를 셉니다.</li>
        <li><code>awk</code>, <code>sort</code>, <code>uniq -c</code>를 파이프로 연결해 실패 기록의 출발지 IP별 횟수를 집계합니다.</li>
        <li><code>mkdir</code>, <code>&gt;</code>, <code>cat</code>을 사용해 집계 결과를 보고서 파일로 저장하고 확인합니다.</li>
        <li><code>chmod 600</code>으로 보고서 권한을 제한한 뒤 <code>ls -l</code>로 검증합니다.</li>
      </ol>
      <details>
        <summary>IP 집계 및 보고서 저장 힌트</summary>
        <pre><code>grep "Failed password" ~/auth.log | awk '{for (i=1; i&lt;=NF; i++) if ($i=="from") print $(i+1)}' | sort | uniq -c
mkdir -p ~/reports
grep "Failed password" ~/auth.log | awk '{for (i=1; i&lt;=NF; i++) if ($i=="from") print $(i+1)}' | sort | uniq -c &gt; ~/reports/failed-ips.txt
chmod 600 ~/reports/failed-ips.txt
cat ~/reports/failed-ips.txt</code></pre>
        <p>샘플 데이터의 집계 결과는 <code>198.51.100.23</code> 1회, <code>203.0.113.7</code> 2회입니다.</p>
      </details>
      <div class="card"><strong>중요:</strong> 이 실습은 실제 Linux 명령을 실행하지만 컨테이너 내부에만 영향을 줍니다. 이 셸에서 네트워크 스캔이나 외부 시스템 점검은 하지 마세요. 보안 도구 레슨은 기존 브라우저 시뮬레이터를 사용하세요.</div>
    `,
    quiz: [
      {
        q: "이 Docker 실습 컨테이너의 네트워크 설정은?",
        options: ["호스트 네트워크에 연결", "네트워크를 비활성화한 격리 환경", "회사 네트워크에 연결", "자동으로 공개 서버에 배포"],
        answer: 1,
        explain: "--network none 옵션으로 컨테이너의 네트워크 연결을 비활성화합니다.",
      },
      {
        q: "컨테이너를 종료하면 실습 중 만든 파일은 어떻게 되나요?",
        options: ["호스트 폴더에 자동 저장", "컨테이너 삭제와 함께 사라짐", "인터넷에 업로드", "관리자에게 전송"],
        answer: 1,
        explain: "--rm과 임시 홈 디렉터리를 사용하므로 종료 시 컨테이너와 실습 파일이 제거됩니다.",
      },
    ],
  },
];

const state = { current: null, quizAnswers: {} };

const $ = (sel) => document.querySelector(sel);

function renderNav() {
  const nav = $("#nav");
  const menu = [
    ["home", "홈"],
    ["lessons", "학습"],
    ["glossary", "용어집"],
  ];
  nav.innerHTML = "";
  menu.forEach(([id, label]) => {
    const btn = document.createElement("button");
    btn.textContent = label;
    btn.dataset.route = id;
    btn.addEventListener("click", () => navigate(id));
    nav.appendChild(btn);
  });
}

function renderLessonList(activeId) {
  const list = $("#lesson-list");
  list.innerHTML = "";
  LESSONS.forEach((lesson) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.textContent = lesson.title;
    if (lesson.id === activeId) btn.classList.add("active");
    btn.addEventListener("click", () => navigate(lesson.id));
    li.appendChild(btn);
    list.appendChild(li);
  });
}

function renderHome() {
  renderLessonList(null);
  const content = $("#content");
  content.innerHTML = `
    <h1>해킹과 보안을 배우는 SecLearn</h1>
    <p>기초 개념부터 실습 시뮬레이션, 퀴즈까지 단계적으로 학습할 수 있습니다.</p>
    <div class="grid" id="home-grid"></div>
    <h2>학습 방법</h2>
    <ol>
      <li>왼쪽 목록에서 순서대로 학습 주제를 선택합니다.</li>
      <li>각 주제의 개념을 읽고 실습 시뮬레이터를 직접 조작해 봅니다.</li>
      <li>마지막 퀴즈로 이해도를 확인합니다.</li>
    </ol>
  `;
  const grid = $("#home-grid");
  LESSONS.forEach((lesson) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `<strong></strong><br/><span class="tag"></span>`;
    card.querySelector("strong").textContent = lesson.title;
    card.querySelector(".tag").textContent = lesson.level;
    card.addEventListener("click", () => navigate(lesson.id));
    grid.appendChild(card);
  });
}

function renderLesson(id) {
  const lesson = LESSONS.find((l) => l.id === id);
  if (!lesson) return renderHome();

  state.current = id;
  state.quizAnswers = {};
  renderLessonList(id);

  const content = $("#content");
  content.innerHTML = `
    <span class="tag">${lesson.level}</span>
    <h1>${lesson.title}</h1>
    ${lesson.body}
    <h2>확인 퀴즈</h2>
    <div id="quiz"></div>
  `;

  if (lesson.sandbox === "sqli") mountSqlSandbox($("#sandbox"));
  if (lesson.sandbox === "xss") mountXssSandbox($("#sandbox"));
  if (lesson.sandbox === "hash") mountHashSandbox($("#sandbox"));
  if (lesson.sandbox === "terminal") mountTerminal($("#sandbox"));
  if (lesson.sandbox === "toollab") mountToolLab($("#sandbox"));
  if (lesson.sandbox === "mission") mountMissionLab($("#sandbox"));
  if (lesson.sandbox === "hardening") mountHardeningLab($("#sandbox"));

  renderQuiz(lesson);
  const nextIndex = LESSONS.indexOf(lesson) + 1;
  if (nextIndex < LESSONS.length) {
    const next = document.createElement("button");
    next.className = "btn secondary";
    next.textContent = `다음: ${LESSONS[nextIndex].title} →`;
    next.addEventListener("click", () => navigate(LESSONS[nextIndex].id));
    content.appendChild(next);
  }
}

function renderQuiz(lesson) {
  const quiz = $("#quiz");
  lesson.quiz.forEach((item, qi) => {
    const box = document.createElement("div");
    box.className = "card";
    const title = document.createElement("p");
    title.textContent = `Q${qi + 1}. ${item.q}`;
    box.appendChild(title);

    item.options.forEach((opt, oi) => {
      const label = document.createElement("label");
      label.className = "quiz-option";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `q-${lesson.id}-${qi}`;
      radio.value = oi;
      radio.addEventListener("change", () => {
        state.quizAnswers[qi] = oi;
      });
      label.appendChild(radio);
      label.appendChild(document.createTextNode(opt));
      box.appendChild(label);
    });

    const result = document.createElement("div");
    result.className = "output-result";
    box.appendChild(result);
    quiz.appendChild(box);
  });

  const submit = document.createElement("button");
  submit.className = "btn";
  submit.textContent = "채점하기";
  submit.addEventListener("click", () => {
    let correct = 0;
    const boxes = quiz.querySelectorAll(".card");
    lesson.quiz.forEach((item, qi) => {
      const result = boxes[qi].querySelector(".output-result");
      const chosen = state.quizAnswers[qi];
      if (chosen === undefined) {
        result.className = "output-result result-bad";
        result.textContent = "선택하지 않았습니다.";
        return;
      }
      if (chosen === item.answer) {
        correct++;
        result.className = "output-result result-ok";
        result.textContent = `정답! ${item.explain}`;
      } else {
        result.className = "output-result result-bad";
        result.textContent = `오답. 정답은 "${item.options[item.answer]}" — ${item.explain}`;
      }
    });
    const summary = document.createElement("p");
    summary.textContent = `점수: ${correct} / ${lesson.quiz.length}`;
    quiz.appendChild(summary);
  });
  quiz.appendChild(submit);
}

/* ---------- 실습 1: SQL 인젝션 시뮬레이터 (DB 접속 없음) ---------- */
function mountSqlSandbox(root) {
  root.innerHTML = `
    <div class="card">
      <p><strong>로그인 쿼리 생성 시뮬레이터</strong></p>
      <label>아이디</label>
      <input type="text" id="sql-user" placeholder="예: alice" />
      <label>비밀번호</label>
      <input type="password" id="sql-pass" placeholder="예: secret" />
      <button class="btn" id="sql-vuln">취약한 방식 (문자열 연결)</button>
      <button class="btn secondary" id="sql-safe">안전한 방식 (바인딩)</button>
      <div class="output" id="sql-out">버튼을 눌러 쿼리가 어떻게 만들어지는지 확인하세요.</div>
    </div>
  `;
  const user = root.querySelector("#sql-user");
  const pass = root.querySelector("#sql-pass");
  const out = root.querySelector("#sql-out");

  root.querySelector("#sql-vuln").addEventListener("click", () => {
    const query = `SELECT * FROM users WHERE username = '${user.value}' AND password = '${pass.value}'`;
    const suspicious = /['";]|--/.test(user.value + pass.value);
    out.textContent =
      "생성된 쿼리:\n" + query +
      (suspicious
        ? "\n\n⚠ 입력에 SQL 구문 문자가 포함되어 쿼리의 구조가 바뀔 수 있습니다. (이것이 인젝션의 원리입니다.)"
        : "\n\n입력이 일반 문자열이라 구조 변화는 없습니다.");
  });

  root.querySelector("#sql-safe").addEventListener("click", () => {
    out.textContent =
      "준비된 쿼리(Prepared Statement):\n" +
      "SELECT * FROM users WHERE username = ? AND password = ?\n\n" +
      "바인딩 값 (데이터로만 처리됨):\n" +
      `  1 → ${JSON.stringify(user.value)}\n` +
      `  2 → ${JSON.stringify(pass.value)}\n\n` +
      "입력값은 쿼리 구조를 바꿀 수 없습니다.";
  });
}

/* ---------- 실습 2: XSS 렌더링 비교 (내 화면에서만 동작) ---------- */
function mountXssSandbox(root) {
  root.innerHTML = `
    <div class="card">
      <p><strong>입력값 렌더링 비교</strong></p>
      <p class="tag">주의: 이 실습은 내 화면에서만 렌더링됩니다.</p>
      <label>댓글 입력 (예: <code>&lt;b&gt;굵게&lt;/b&gt;</code>)</label>
      <textarea id="xss-input"></textarea>
      <button class="btn" id="xss-unsafe">innerHTML로 출력 (위험)</button>
      <button class="btn secondary" id="xss-safe">textContent로 출력 (안전)</button>
      <div class="output" id="xss-out1"></div>
      <div class="output" id="xss-out2"></div>
    </div>
  `;
  const input = root.querySelector("#xss-input");
  const out1 = root.querySelector("#xss-out1");
  const out2 = root.querySelector("#xss-out2");
  input.value = "<b>굵게</b> 이 글자는 HTML로 해석될까요?";

  root.querySelector("#xss-unsafe").addEventListener("click", () => {
    out1.innerHTML = input.value;
  });
  root.querySelector("#xss-safe").addEventListener("click", () => {
    out2.textContent = input.value;
  });
}

/* ---------- 실습 3: 해시 + 솔트 비교 (Web Crypto API) ---------- */
function mountHashSandbox(root) {
  root.innerHTML = `
    <div class="card">
      <p><strong>SHA-256 해시 비교</strong></p>
      <label>비밀번호</label>
      <input type="text" id="hash-pass" value="password123" />
      <button class="btn" id="hash-plain">솔트 없이 해시</button>
      <button class="btn secondary" id="hash-salt">랜덤 솔트 + 해시</button>
      <div class="output" id="hash-out">결과가 여기에 표시됩니다.</div>
    </div>
  `;
  const pass = root.querySelector("#hash-pass");
  const out = root.querySelector("#hash-out");

  const sha256 = async (text) => {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  root.querySelector("#hash-plain").addEventListener("click", async () => {
    const h1 = await sha256(pass.value);
    const h2 = await sha256(pass.value);
    out.textContent =
      `해시: ${h1}\n` +
      `다시 계산: ${h2}\n\n` +
      "같은 입력은 항상 같은 해시가 나옵니다. 미리 계산된 표(레인보우 테이블)로 역추적될 수 있습니다.";
  });

  root.querySelector("#hash-salt").addEventListener("click", async () => {
    const salt = [...crypto.getRandomValues(new Uint8Array(16))]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    const h = await sha256(salt + pass.value);
    out.textContent =
      `솔트: ${salt}\n` +
      `해시(솔트+비밀번호): ${h}\n\n` +
      "솔트가 매번 달라 같은 비밀번호도 다른 해시가 됩니다. 실무에서는 bcrypt/Argon2 같은 전용 해시를 사용하세요.";
  });
}

/* ---------- 용어집 ---------- */
function renderGlossary() {
  renderLessonList(null);
  const terms = [
    ["취약점(Vulnerability)", "시스템의 보안 약점"],
    ["익스플로잇(Exploit)", "취약점을 이용하는 코드나 기법"],
    ["페이로드(Payload)", "익스플로잇에 담긴 실행 내용"],
    ["침투 테스트(Pentest)", "허가받고 수행하는 모의 공격 점검"],
    ["CVE", "공개된 취약점 식별 번호"],
    ["CVSS", "취약점 심각도를 0~10으로 평가하는 표준"],
    ["제로데이(Zero-day)", "패치가 없는 상태의 취약점"],
    ["방화벽(Firewall)", "네트워크 트래픽을 규칙으로 허용/차단"],
    ["IDS/IPS", "침입 탐지/방지 시스템"],
    ["MFA", "다중 인증 (두 가지 이상의 인증 수단)"],
  ];
  const content = $("#content");
  content.innerHTML = `<h1>용어집</h1><div class="grid" id="terms"></div>`;
  const grid = $("#terms");
  terms.forEach(([name, desc]) => {
    const card = document.createElement("div");
    card.className = "card";
    const strong = document.createElement("strong");
    strong.textContent = name;
    const p = document.createElement("p");
    p.style.margin = "6px 0 0";
    p.textContent = desc;
    card.append(strong, p);
    grid.appendChild(card);
  });
}

/* ---------- 라우팅 (해시 기반) ---------- */
function navigate(route) {
  location.hash = route;
}

function route() {
  const id = location.hash.replace("#", "") || "home";
  window.scrollTo(0, 0);
  if (id === "home") return renderHome();
  if (id === "lessons") return renderLesson(LESSONS[0].id);
  if (id === "glossary") return renderGlossary();
  renderLesson(id);
}

renderNav();
window.addEventListener("hashchange", route);
route();
