/* 보안 도구 시뮬레이터: nmap, hydra 명령을 가상 실습 네트워크에 대해 흉내 냅니다.
   실제 네트워크 요청은 없고, 모든 결과는 미리 정해진 값입니다. */

const TL_HOSTS = {
  "10.0.0.5": {
    name: "web-lab",
    ports: {
      22: ["ssh", "OpenSSH 8.9p1 Ubuntu"],
      80: ["http", "nginx 1.18.0"],
      3306: ["mysql", "MySQL 5.7.40"],
    },
    scripts: { 22: "ssh-hostkey: 실습용 호스트 키", 80: "http-title: 실습 웹 서버" },
    creds: { ssh: { user: "student", password: "summer2024" } },
    note: "3306(MySQL)이 외부에 열려 있습니다. 데이터베이스 포트는 내부망에서만 열어야 합니다.",
  },
  "10.0.0.7": {
    name: "file-lab",
    ports: {
      21: ["ftp", "vsftpd 3.0.3"],
      139: ["netbios-ssn", "Samba smbd 4.13"],
    },
    scripts: { 21: "ftp-anon: 익명(anonymous) 로그인 허용" },
    creds: { ftp: { user: "backup", password: "backup2019" } },
    note: "FTP 익명 로그인이 허용되어 있습니다. 불필요한 익명 접근은 끄는 것이 안전합니다.",
  },
  "10.0.0.9": {
    name: "secure-lab",
    ports: {
      22: ["ssh", "OpenSSH 9.6p1"],
      443: ["https", "nginx 1.24.0"],
    },
    scripts: {},
    creds: { ssh: { user: "admin", password: "Xk#9vQ!tL2mZ" } },
    note: "필요한 포트(22, 443)만 열려 있고 비밀번호도 충분히 길고 복잡합니다.",
  },
};

const TL_WORDLISTS = {
  "common.txt": ["123456", "password", "qwerty", "admin", "letmein", "welcome1", "summer2024", "dragon", "monkey", "backup2019"],
  "short.txt": ["1234", "root", "test"],
  "dirs.txt": ["index.html", "robots.txt", "admin", "backup", "uploads", "phpmyadmin", "images", "api", "test"],
};

/* 웹 점검 데이터 (gobuster, nikto, sqlmap 시뮬레이션용) */
const TL_WEB = {
  "10.0.0.5": {
    dirStatus: { "/index.html": 200, "/robots.txt": 200, "/admin": 403, "/backup": 403, "/uploads": 301, "/phpmyadmin": 403 },
    nikto: [
      "+ Server: nginx 1.18.0 (버전 정보가 노출됨)",
      "+ /phpmyadmin/: 데이터베이스 관리 페이지가 외부에 노출되어 있습니다.",
      "+ X-Frame-Options 헤더가 없습니다. 클릭재킹에 취약할 수 있습니다.",
      "+ /item.php?id=: 입력값 검증이 부족해 보입니다. sqlmap으로 확인해 보세요.",
    ],
    sqli: { "/item.php": ["id"] },
  },
  "10.0.0.9": {
    dirStatus: { "/index.html": 200 },
    nikto: [
      "+ Strict-Transport-Security 헤더가 설정되어 있습니다.",
      "+ X-Frame-Options 헤더가 설정되어 있습니다.",
      "+ 디렉터리 목록이 노출되지 않았습니다.",
    ],
    sqli: {},
  },
};

/* 오프라인 해시 크랙 실습용 가짜 해시 (plain은 시뮬레이션에서만 쓰는 정답) */
const TL_HASHES = [
  { user: "alice", hash: "fake-md5-0001", algo: "MD5", plain: "password" },
  { user: "bob", hash: "fake-md5-0002", algo: "MD5", plain: "abc123" },
  { user: "carol", hash: "fake-bcrypt-0003", algo: "bcrypt", plain: null },
];

/* 패킷 캡처 예시 (sniff 시뮬레이션). 실제 캡처가 아닌 미리 정해진 기록입니다. */
const TL_PACKETS = {
  "10.0.0.7": [
    "1   0.000  10.0.0.20 -> 10.0.0.7  TCP   51000 -> 21 [SYN]",
    "4   0.012  10.0.0.7 -> 10.0.0.20  FTP   Response: 220 vsFTPd 3.0.3",
    "6   0.031  10.0.0.20 -> 10.0.0.7  FTP   Request: USER backup",
    "8   0.040  10.0.0.7 -> 10.0.0.20  FTP   Response: 331 Password required",
    "10  0.055  10.0.0.20 -> 10.0.0.7  FTP   Request: PASS backup2019",
    "12  0.070  10.0.0.7 -> 10.0.0.20  FTP   Response: 230 Login successful",
    "[분석] FTP는 아이디와 비밀번호를 평문으로 전송합니다. 같은 네트워크의 누구나 PASS 줄을 읽을 수 있습니다. SFTP나 FTPS를 사용하세요.",
  ],
  "10.0.0.9": [
    "1   0.000  10.0.0.20 -> 10.0.0.9  TCP   51002 -> 443 [SYN]",
    "2   0.003  10.0.0.9 -> 10.0.0.20  TCP   443 -> 51002 [SYN, ACK]",
    "4   0.010  10.0.0.20 -> 10.0.0.9  TLSv1.3  Client Hello",
    "6   0.020  10.0.0.9 -> 10.0.0.20  TLSv1.3  Application Data (암호화됨)",
    "[분석] HTTPS는 내용이 암호화되어 있어 패킷만 봐서는 비밀번호를 알 수 없습니다.",
  ],
};

const TL_TOP_PORTS = [21, 22, 23, 25, 80, 110, 139, 443, 445, 3306, 3389, 8080];
const TL_RISKY_PORTS = [21, 23, 139, 445, 3306, 3389];

const TL_NMAP_USAGE = [
  "사용법: nmap [옵션] 대상IP",
  "  -sV          서비스 버전 탐지",
  "  -sC          기본 스크립트 실행",
  "  -A           -sV + -sC",
  "  -Pn          호스트 응답 확인 생략",
  "  -p 목록      포트 지정 (예: 22,80 / 1-1000 / -)",
  "예: nmap -sV 10.0.0.5",
];

const TL_HYDRA_USAGE = [
  "사용법: hydra [옵션] 프로토콜://IP",
  "  -l 사용자    사용자 이름 지정",
  "  -p 비밀번호  비밀번호 하나 지정",
  "  -P 파일      비밀번호 목록 파일 지정",
  "  -t 숫자      동시 작업 수 (1~16, 기본 4)",
  "  -V           시도 과정 표시",
  "  -f           첫 번째 성공 시 중단",
  "프로토콜: ssh, ftp",
  "예: hydra -l student -P common.txt ssh://10.0.0.5 -V",
];

const TL_HELP = [
  "사용 가능한 명령:",
  "  nmap [옵션] IP                  포트와 서비스 스캔",
  "  hydra [옵션] 프로토콜://IP       로그인 대입(brute-force) 테스트",
  "  gobuster dir -u URL -w 파일      웹 숨은 경로 탐색",
  "  nikto -h URL                    웹 기본 취약점 점검",
  "  sqlmap -u URL                   URL 파라미터 SQL 인젝션 탐지",
  "  john --wordlist=파일 hashes.txt  해시 오프라인 크랙",
  "  sniff IP                        패킷 캡처 기록 보기 (tcpdump/Wireshark 대용)",
  "  hosts                           실습 네트워크의 호스트 목록",
  "  wordlists                       사용 가능한 목록 파일",
  "  defense on|off|status           로그인 실패 3회 시 잠금 정책 설정",
  "  help                            도움말",
  "  clear                           화면 지우기",
  "※ 모든 대상은 브라우저 안의 가상 주소입니다. 실제 네트워크로 요청을 보내지 않습니다.",
];

function mountHardeningLab(root) {
  const state = { initialAudit: false, database: false, headers: false, admin: false, cleanAudit: false };
  const challenges = [
    { text: "audit로 가상 서버의 보안 설정을 점검하세요.", done: () => state.initialAudit },
    { text: "외부에서 접근 가능한 데이터베이스 포트를 차단하세요: fix database", done: () => state.database },
    { text: "웹 보안 헤더와 서버 버전 노출을 개선하세요: fix headers", done: () => state.headers },
    { text: "관리 페이지 접근을 제한하세요: fix admin", done: () => state.admin },
    { text: "audit를 다시 실행해 모든 항목이 해결됐는지 확인하세요.", done: () => state.cleanAudit },
  ];

  root.innerHTML = `
    <div class="term-wrap">
      <div class="term-bar">defender@hardening-lab (가상 보안 설정 실습)</div>
      <pre class="term-out"></pre>
      <div class="term-input-row">
        <span class="term-prompt">$</span>
        <input type="text" class="term-input" autocomplete="off" spellcheck="false" />
      </div>
    </div>
    <h3>실습 목표</h3>
    <ol class="term-challenges"></ol>
  `;

  const wrap = root.querySelector(".term-wrap");
  const out = root.querySelector(".term-out");
  const input = root.querySelector(".term-input");
  const list = root.querySelector(".term-challenges");

  function print(lines) {
    out.textContent += lines.join("\n") + "\n";
    out.scrollTop = out.scrollHeight;
  }

  function renderChallenges() {
    list.innerHTML = "";
    challenges.forEach((challenge) => {
      const li = document.createElement("li");
      const done = challenge.done();
      li.textContent = `${done ? "✔ " : "☐ "}${challenge.text}`;
      if (done) li.classList.add("result-ok");
      list.appendChild(li);
    });
  }

  function audit() {
    state.initialAudit = true;
    const findings = [];
    if (!state.database) findings.push("[높음] TCP/3306 데이터베이스 포트가 외부에 열려 있습니다.");
    if (!state.headers) findings.push("[중간] 웹 보안 헤더가 부족하고 서버 버전이 노출됩니다.");
    if (!state.admin) findings.push("[중간] /admin 관리 경로의 접근 제한이 설정되지 않았습니다.");
    if (findings.length === 0) {
      state.cleanAudit = true;
      return ["점검 결과: 해결되지 않은 항목이 없습니다.", "상태: 설정 강화 확인 완료"];
    }
    state.cleanAudit = false;
    return ["점검 결과: 개선이 필요한 항목", ...findings, "help로 안전한 수정 명령을 확인하세요."];
  }

  function run(line) {
    const trimmed = line.trim();
    if (!trimmed) return;
    print([`$ ${trimmed}`]);
    const [cmd, ...args] = trimmed.split(/\s+/);
    try {
      if (cmd === "help") {
        print([
          "사용 가능한 명령:",
          "  audit                   가상 서버 설정을 점검",
          "  fix database            데이터베이스 외부 접근 차단",
          "  fix headers             웹 보안 헤더 적용 및 버전 노출 축소",
          "  fix admin               관리 경로 접근 제한",
          "  status                  적용된 설정 확인",
          "  clear                   화면 지우기",
          "※ 변경은 브라우저 안의 시뮬레이션에만 적용됩니다.",
        ]);
      } else if (cmd === "audit") {
        if (args.length) throw new Error("사용법: audit");
        print(audit());
      } else if (cmd === "fix") {
        const change = args[0];
        if (args.length !== 1 || !["database", "headers", "admin"].includes(change)) {
          throw new Error("사용법: fix database|headers|admin");
        }
        state[change] = true;
        state.cleanAudit = false;
        const messages = {
          database: "방화벽 규칙을 적용했습니다. 데이터베이스 포트는 내부 서비스만 접근할 수 있습니다.",
          headers: "보안 헤더를 적용하고 서버 버전 배너 노출을 줄였습니다.",
          admin: "관리 경로에 인증 및 접근 제한을 적용했습니다.",
        };
        print([messages[change], "audit로 다시 확인하세요."]);
      } else if (cmd === "status") {
        if (args.length) throw new Error("사용법: status");
        print([
          `데이터베이스 접근 제한: ${state.database ? "적용됨" : "미적용"}`,
          `웹 보안 헤더: ${state.headers ? "적용됨" : "미적용"}`,
          `관리 경로 접근 제한: ${state.admin ? "적용됨" : "미적용"}`,
        ]);
      } else if (cmd === "clear") {
        if (args.length) throw new Error("사용법: clear");
        out.textContent = "";
      } else {
        throw new Error(`명령을 찾을 수 없습니다: ${cmd} (help 입력)`);
      }
    } catch (e) {
      print([`[ERROR] ${e.message}`]);
    }
    renderChallenges();
  }

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      run(input.value);
      input.value = "";
    }
  });
  wrap.addEventListener("click", () => input.focus());
  print(["가상 서버 방어 설정 실습입니다. audit로 시작하고 help로 명령을 확인하세요."]);
  renderChallenges();
}

function tlHostFromUrl(text) {
  let url;
  try {
    url = new URL(text);
  } catch (e) {
    throw new Error(`잘못된 URL입니다: ${text}`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("http 또는 https URL을 입력하세요.");
  return { ip: url.hostname, url };
}

function tlGobuster(args, lab) {
  if (args[0] !== "dir") return ["사용법: gobuster dir -u URL -w 단어목록", "예: gobuster dir -u http://10.0.0.5 -w dirs.txt"];
  let target = null;
  let listName = null;
  for (let i = 1; i < args.length; i++) {
    if (args[i] === "-u") target = args[++i];
    else if (args[i] === "-w") listName = args[++i];
    else throw new Error(`알 수 없는 옵션: ${args[i]}`);
  }
  if (!target || !listName) throw new Error("-u URL과 -w 목록이 필요합니다.");
  if (!(listName in TL_WORDLISTS)) throw new Error(`파일을 찾을 수 없습니다: ${listName}`);
  const { ip } = tlHostFromUrl(target);
  if (!TL_HOSTS[ip]) throw new Error(`${ip}에 연결할 수 없습니다 (실습 네트워크에 없음).`);
  const web = TL_WEB[ip];
  if (!web) throw new Error(`${ip}에서 웹 서비스가 열려 있지 않습니다.`);

  const out = ["Gobuster v3.6 (실습용 시뮬레이션)", `[+] Url: ${target}`, `[+] Wordlist: ${listName} (${TL_WORDLISTS[listName].length}개)`];
  let found = 0;
  TL_WORDLISTS[listName].forEach((w) => {
    const p = `/${w}`;
    if (p in web.dirStatus) {
      out.push(`${p.padEnd(16)} (Status: ${web.dirStatus[p]})`);
      found++;
      if (ip === "10.0.0.5" && (p === "/admin" || p === "/backup")) lab.foundDirs = true;
    }
  });
  out.push(`찾은 경로: ${found}개`);
  out.push("[분석] 403 응답도 경로가 존재한다는 신호입니다. 관리 페이지는 인증 뒤에 두고, 불필요한 경로는 제거하세요.");
  return out;
}

function tlNikto(args) {
  if (args[0] !== "-h" || args[1] === undefined) return ["사용법: nikto -h URL", "예: nikto -h http://10.0.0.5"];
  const { ip } = tlHostFromUrl(args[1]);
  if (!TL_HOSTS[ip]) throw new Error(`${ip}에 연결할 수 없습니다 (실습 네트워크에 없음).`);
  const web = TL_WEB[ip];
  if (!web) return ["- Nikto v2.5 (시뮬레이션)", `${ip}에 웹 서비스가 없어 점검할 내용이 없습니다.`];
  return ["- Nikto v2.5 (실습용 시뮬레이션)", `- Target IP: ${ip}`, ...web.nikto, "[분석] 발견된 항목을 하나씩 고치고 다시 점검하면 점검 도구의 흐름을 익힐 수 있습니다."];
}

function tlSqlmap(args, lab) {
  if (args[0] !== "-u" || args[1] === undefined) return ["사용법: sqlmap -u \"http://IP/경로?파라미터=값\"", "예: sqlmap -u http://10.0.0.5/item.php?id=1"];
  const { ip, url } = tlHostFromUrl(args[1]);
  if (!TL_HOSTS[ip]) throw new Error(`${ip}에 연결할 수 없습니다 (실습 네트워크에 없음).`);
  const params = [...url.searchParams.keys()];
  if (params.length === 0) throw new Error("테스트할 파라미터가 없습니다. 예: ?id=1");

  const out = ["sqlmap (실습용 시뮬레이션)", `[INFO] 대상: ${url.href}`];
  const vulnParams = (TL_WEB[ip] && TL_WEB[ip].sqli[url.pathname]) || [];
  let any = false;
  params.forEach((p) => {
    if (vulnParams.includes(p)) {
      any = true;
      out.push(`[INFO] GET 파라미터 '${p}'가 SQL 인젝션에 취약해 보입니다.`);
    } else {
      out.push(`[INFO] GET 파라미터 '${p}'에서는 취약점이 발견되지 않았습니다.`);
    }
  });
  if (any) {
    out.push("[INFO] back-end DBMS: MySQL 5.7 (추정)");
    out.push("[분석] 실제 sqlmap은 여기서 데이터 조회 단계로 이어집니다. 이 실습은 탐지 단계까지만 보여줍니다.");
    out.push("[방어] 문자열을 이어 붙여 쿼리를 만들지 말고 prepared statement(매개변수 바인딩)를 사용하세요.");
    if (ip === "10.0.0.5") lab.sqliFound = true;
  }
  return out;
}

function tlJohn(args, lab) {
  let wordlist = null;
  let file = null;
  args.forEach((a) => {
    if (a.startsWith("--wordlist=")) wordlist = a.slice("--wordlist=".length);
    else if (a.startsWith("-")) throw new Error(`알 수 없는 옵션: ${a}`);
    else file = a;
  });
  if (!file) return ["사용법: john --wordlist=단어목록 hashes.txt", "예: john --wordlist=common.txt hashes.txt"];
  if (file !== "hashes.txt") throw new Error(`파일을 찾을 수 없습니다: ${file} (사용 가능: hashes.txt)`);
  if (!wordlist) throw new Error("--wordlist=파일을 지정하세요. 예: --wordlist=common.txt");
  if (!(wordlist in TL_WORDLISTS)) throw new Error(`파일을 찾을 수 없습니다: ${wordlist}`);

  const words = TL_WORDLISTS[wordlist];
  const out = ["John the Ripper (실습용 시뮬레이션)", `Loaded ${TL_HASHES.length} password hashes`];
  let cracked = 0;
  TL_HASHES.forEach((h) => {
    if (h.plain && words.includes(h.plain)) {
      out.push(`${h.plain.padEnd(12)} (${h.user})  [${h.algo}]`);
      cracked++;
    }
  });
  lab.johnCracked = Math.max(lab.johnCracked, cracked);
  out.push(`${cracked}/${TL_HASHES.length} 개의 해시를 찾았습니다.`);
  out.push("[분석] MD5처럼 빠른 해시는 약한 비밀번호가 쉽게 노출됩니다. bcrypt나 Argon2 같은 느린 해시와 솔트를 사용하세요.");
  return out;
}

function tlSniff(args, lab) {
  if (args.length !== 1) return ["사용법: sniff IP", "예: sniff 10.0.0.7"];
  const ip = args[0];
  const packets = TL_PACKETS[ip];
  if (!packets) throw new Error(`${ip}의 캡처 기록이 없습니다. 기록이 있는 주소: ${Object.keys(TL_PACKETS).join(", ")}`);
  if (ip === "10.0.0.7") lab.sniffedFtp = true;
  return ["No.  Time    Source -> Destination  Proto  Info (실습용 기록)", ...packets];
}

function tlPortFilter(spec) {
  if (spec === null) {
    const set = new Set(TL_TOP_PORTS);
    return { test: (p) => set.has(p), count: set.size };
  }
  if (spec === "-") return { test: () => true, count: 65535 };
  const set = new Set();
  spec.split(",").forEach((part) => {
    const m = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) throw new Error(`잘못된 포트 형식: ${part}`);
    const lo = Number(m[1]);
    const hi = m[2] !== undefined ? Number(m[2]) : lo;
    if (lo < 1 || hi > 65535 || lo > hi) throw new Error(`포트 범위 오류: ${part}`);
    for (let p = lo; p <= hi; p++) set.add(p);
  });
  return { test: (p) => set.has(p), count: set.size };
}

function tlNmap(args, lab) {
  if (args.length === 0 || args.includes("-h")) return TL_NMAP_USAGE;

  let sV = false;
  let sC = false;
  let pn = false;
  let portSpec = null;
  const targets = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "-sV") sV = true;
    else if (a === "-sC") sC = true;
    else if (a === "-A") { sV = true; sC = true; }
    else if (a === "-Pn") pn = true;
    else if (a === "-p") {
      if (args[i + 1] === undefined) throw new Error("-p 뒤에 포트를 입력하세요.");
      portSpec = args[++i];
    } else if (a.startsWith("-p")) portSpec = a.slice(2);
    else if (a.startsWith("-")) throw new Error(`알 수 없는 옵션: ${a}`);
    else targets.push(a);
  }
  if (targets.length !== 1) throw new Error("대상 IP를 하나 지정하세요. 예: nmap -sV 10.0.0.5");

  const ip = targets[0];
  const filter = tlPortFilter(portSpec);
  const host = TL_HOSTS[ip];
  const out = [`Starting Nmap 7.94 (실습용 시뮬레이션)`, `Nmap scan report for ${ip}`];

  if (!host) {
    if (!pn) {
      out.push("Note: Host seems down. 응답이 없다면 -Pn 옵션을 시도해 보세요.");
      out.push("Nmap done: 1 IP address (0 hosts up) scanned in 2.10 seconds");
    } else {
      out.push(`All ${filter.count} scanned ports on ${ip} are filtered (실습 네트워크에 없는 주소)`);
      out.push("Nmap done: 1 IP address (0 hosts up) scanned in 3.05 seconds");
    }
    return out;
  }

  if (sV) lab.scannedV[ip] = true;
  out.push("Host is up (0.0021s latency).");
  out.push(sV ? "PORT         STATE SERVICE       VERSION" : "PORT         STATE SERVICE");

  const openPorts = Object.keys(host.ports).map(Number).sort((a, b) => a - b).filter((p) => filter.test(p));
  openPorts.forEach((p) => {
    const [svc, ver] = host.ports[p];
    const portCol = `${p}/tcp`.padEnd(13);
    const line = `${portCol}open  ${svc.padEnd(14)}${sV ? ver : ""}`.trimEnd();
    out.push(line);
    if (sC && host.scripts[p]) out.push(`|_ ${host.scripts[p]}`);
  });
  out.push(`Not shown: ${filter.count - openPorts.length} closed ports`);

  const risky = openPorts.filter((p) => TL_RISKY_PORTS.includes(p));
  if (risky.length) {
    out.push(`[분석] 위험할 수 있는 포트가 열려 있습니다: ${risky.join(", ")}`);
  }
  out.push(`[분석] ${host.note}`);
  out.push("Nmap done: 1 IP address (1 host up) scanned in 1.42 seconds");
  return out;
}

function tlHydra(args, lab) {
  if (args.length === 0 || args.includes("-h")) return TL_HYDRA_USAGE;

  let user = null;
  let pass = null;
  let listName = null;
  let tasks = 4;
  let verbose = false;
  let failFast = false;
  let target = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const next = () => {
      if (args[i + 1] === undefined) throw new Error(`${a} 뒤에 값을 입력하세요.`);
      return args[++i];
    };
    if (a === "-l") user = next();
    else if (a === "-p") pass = next();
    else if (a === "-P") listName = next();
    else if (a === "-t") {
      tasks = Number(next());
      if (!Number.isInteger(tasks) || tasks < 1 || tasks > 16) throw new Error("-t 값은 1~16 사이여야 합니다.");
    } else if (a === "-V") verbose = true;
    else if (a === "-f") failFast = true;
    else if (a.startsWith("-")) throw new Error(`알 수 없는 옵션: ${a}`);
    else if (target !== null) throw new Error("대상은 하나만 지정할 수 있습니다.");
    else target = a;
  }

  if (!user) throw new Error("-l 사용자 이름이 필요합니다.");
  if (!target) throw new Error("대상이 필요합니다. 예: ssh://10.0.0.5");
  if ((pass === null) === (listName === null)) throw new Error("-p 또는 -P 중 하나만 지정하세요.");

  const m = target.match(/^(ssh|ftp):\/\/(\d+\.\d+\.\d+\.\d+)$/);
  if (!m) throw new Error("대상 형식은 ssh://IP 또는 ftp://IP 입니다.");
  const [, svc, ip] = m;

  const host = TL_HOSTS[ip];
  if (!host) throw new Error(`${ip}에 연결할 수 없습니다 (실습 네트워크에 없음).`);
  const portEntry = Object.entries(host.ports).find(([, info]) => info[0] === svc);
  if (!portEntry) throw new Error(`${ip}에서 ${svc} 서비스가 열려 있지 않습니다.`);
  const port = portEntry[0];

  let passwords;
  if (listName !== null) {
    if (!(listName in TL_WORDLISTS)) {
      throw new Error(`파일을 찾을 수 없습니다: ${listName} (사용 가능: ${Object.keys(TL_WORDLISTS).join(", ")})`);
    }
    passwords = TL_WORDLISTS[listName];
  } else {
    passwords = [pass];
  }

  const cred = host.creds[svc];
  const out = [
    "Hydra (실습용 시뮬레이션) 시작",
    `[DATA] max ${tasks} tasks, ${passwords.length} login tries (l:1/p:${passwords.length})`,
    `[DATA] attacking ${svc}://${ip}:${port}/`,
  ];

  let fails = 0;
  let tried = 0;
  let locked = false;
  const found = [];
  for (const pw of passwords) {
    if (lab.defense && fails >= 3) {
      out.push("[ERROR] 계정 잠금: 연속 실패 3회 후 서버가 로그인을 거부합니다.");
      locked = true;
      lab.sawLockout = true;
      break;
    }
    tried++;
    if (cred && user === cred.user && pw === cred.password) {
      found.push(pw);
      out.push(`[${port}][${svc}] host: ${ip}   login: ${user}   password: ${pw}`);
      if (ip === "10.0.0.5" && svc === "ssh" && user === "student") lab.cracked = true;
      if (failFast) break;
    } else {
      fails++;
      if (verbose) out.push(`[ATTEMPT] ${ip} - login "${user}" - pass "${pw}" - FAILED`);
    }
  }

  out.push(`[STATUS] ${tried}/${passwords.length} 시도 완료`);
  out.push(`1 of 1 target completed, ${found.length} valid password found`);
  if (found.length) {
    out.push("[분석] 대입 목록에 있던 약한 비밀번호가 뚫렸습니다. 긴 무작위 비밀번호, MFA, 실패 횟수 제한을 적용하세요.");
  } else if (locked) {
    out.push("[분석] 잠금 정책이 대입 공격을 막았습니다. 시도 횟수를 제한하는 것이 효과적인 방어입니다.");
  } else {
    out.push("[분석] 목록에 없는 비밀번호는 찾을 수 없습니다. 대입 공격의 성공은 목록 품질에 달려 있습니다.");
  }
  return out;
}

function mountToolLab(root) {
  const lab = {
    defense: false,
    scannedV: {},
    cracked: false,
    sawLockout: false,
    foundDirs: false,
    sqliFound: false,
    johnCracked: 0,
    sniffedFtp: false,
  };
  const challenges = [
    { text: "nmap -sV 10.0.0.5 로 웹 서버들의 서비스 버전을 확인하세요.", done: () => !!lab.scannedV["10.0.0.5"] },
    { text: "hydra와 common.txt를 사용해 10.0.0.5 SSH 계정 student의 비밀번호를 찾으세요.", done: () => lab.cracked },
    { text: "defense on 으로 잠금 정책을 켠 뒤 같은 hydra 공격을 다시 실행해 잠금 메시지를 확인하세요.", done: () => lab.sawLockout },
    { text: "gobuster dir로 10.0.0.5의 숨은 경로(/admin 등)를 찾으세요.", done: () => lab.foundDirs },
    { text: "sqlmap으로 http://10.0.0.5/item.php?id=1 의 SQL 인젝션 취약점을 확인하세요.", done: () => lab.sqliFound },
    { text: "john으로 hashes.txt의 약한 해시를 크랙하세요.", done: () => lab.johnCracked > 0 },
    { text: "sniff 10.0.0.7 로 FTP 로그인 패킷을 보고, 비밀번호가 왜 노출되는지 분석 메시지를 읽으세요.", done: () => lab.sniffedFtp },
  ];

  root.innerHTML = `
    <div class="term-wrap">
      <div class="term-bar">analyst@lab-workstation (보안 도구 시뮬레이터)</div>
      <pre class="term-out"></pre>
      <div class="term-input-row">
        <span class="term-prompt">$</span>
        <input type="text" class="term-input" autocomplete="off" spellcheck="false" />
      </div>
    </div>
    <h3>실습 목표</h3>
    <ol class="term-challenges"></ol>
  `;
  const wrap = root.querySelector(".term-wrap");
  const out = root.querySelector(".term-out");
  const input = root.querySelector(".term-input");
  const list = root.querySelector(".term-challenges");
  const history = [];
  let hIdx = -1;

  function print(lines) {
    out.textContent += lines.join("\n") + "\n";
    out.scrollTop = out.scrollHeight;
  }

  function renderChallenges() {
    list.innerHTML = "";
    challenges.forEach((c) => {
      const li = document.createElement("li");
      const done = c.done();
      li.textContent = `${done ? "✔ " : "☐ "}${c.text}`;
      if (done) li.classList.add("result-ok");
      list.appendChild(li);
    });
  }

  function run(line) {
    const trimmed = line.trim();
    if (!trimmed) return;
    history.push(trimmed);
    hIdx = history.length;
    print([`$ ${trimmed}`]);

    const [cmd, ...args] = trimmed.split(/\s+/);
    try {
      if (cmd === "help") print(TL_HELP);
      else if (cmd === "clear") out.textContent = "";
      else if (cmd === "hosts") {
        print(Object.entries(TL_HOSTS).map(([ip, h]) => `${ip.padEnd(12)}${h.name}`));
      } else if (cmd === "wordlists") {
        print(Object.keys(TL_WORDLISTS).map((n) => `${n} (${TL_WORDLISTS[n].length}개 항목)`));
      } else if (cmd === "defense") {
        const mode = args[0];
        if (mode === "on") lab.defense = true;
        else if (mode === "off") lab.defense = false;
        else if (mode !== "status" && mode !== undefined) throw new Error("사용법: defense on|off|status");
        print([`잠금 정책: ${lab.defense ? "켜짐 (실패 3회 시 잠금)" : "꺼짐"}`]);
      } else if (cmd === "nmap") print(tlNmap(args, lab));
      else if (cmd === "hydra") print(tlHydra(args, lab));
      else if (cmd === "gobuster") print(tlGobuster(args, lab));
      else if (cmd === "nikto") print(tlNikto(args));
      else if (cmd === "sqlmap") print(tlSqlmap(args, lab));
      else if (cmd === "john") print(tlJohn(args, lab));
      else if (cmd === "sniff") print(tlSniff(args, lab));
      else throw new Error(`명령을 찾을 수 없습니다: ${cmd} (help 입력)`);
    } catch (e) {
      print([`[ERROR] ${e.message}`]);
    }
    renderChallenges();
  }

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      run(input.value);
      input.value = "";
    } else if (e.key === "ArrowUp" && hIdx > 0) {
      hIdx--;
      input.value = history[hIdx];
    } else if (e.key === "ArrowDown") {
      hIdx = Math.min(hIdx + 1, history.length);
      input.value = history[hIdx] || "";
    }
  });
  wrap.addEventListener("click", () => input.focus());

  print([
    "보안 도구 시뮬레이터입니다. 'help'를 입력하면 명령 목록을 볼 수 있습니다.",
    "먼저 'hosts'로 실습 네트워크를 확인해 보세요.",
  ]);
  renderChallenges();
}
