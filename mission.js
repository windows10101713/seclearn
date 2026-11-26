/* 랜덤 모의 해킹 미션: 미션을 만들 때마다 대상 IP, 열린 포트와 버전, 로그인 서비스,
   계정, 비밀번호 목록, 플래그가 새로 정해집니다. 모든 결과는 브라우저 안의 시뮬레이션입니다. */

const MS_IP_POOL = ["10.0.1.11", "10.0.1.23", "10.0.1.42", "10.0.1.57", "10.0.1.88", "10.0.1.104"];

const MS_SERVICE_POOL = {
  ftp: { port: 21, versions: ["vsftpd 3.0.3", "ProFTPD 1.3.5"], note: "FTP는 아이디와 비밀번호를 평문으로 보냅니다." },
  ssh: { port: 22, versions: ["OpenSSH 8.2p1", "OpenSSH 9.3p1"], note: "SSH는 암호화되지만 약한 비밀번호는 대입 공격에 뚫립니다." },
  smtp: { port: 25, versions: ["Postfix 3.4.13", "Exim 4.94"], note: "메일 서버 배너에 소프트웨어 버전이 노출되고 있습니다." },
  http: { port: 80, versions: ["Apache httpd 2.4.41", "nginx 1.18.0"], note: "웹 서버는 불필요한 페이지와 버전 정보를 줄이는 것이 좋습니다." },
  mysql: { port: 3306, versions: ["MySQL 5.7.40", "MariaDB 10.3.39"], note: "데이터베이스 포트는 외부에 열지 않는 것이 원칙입니다." },
};

const MS_LOGIN_SERVICES = ["ssh", "ftp"];
const MS_USERS = ["admin", "backup", "dev", "operator", "webmaster", "support"];
const MS_PASSWORDS = [
  "123456", "password", "qwerty", "letmein", "welcome1", "summer2024", "Winter!2023",
  "dragon", "monkey", "backup2019", "football", "changeme", "P@ssw0rd", "iloveyou",
];
const MS_FLAG_FILES = ["flag.txt", "secret.txt", "root_key.txt"];
const MS_DECOY_FILES = ["notes.txt", "backup.sql", "todo.md", "config.bak"];

const MS_HELP = [
  "사용 가능한 명령:",
  "  target                          대상 IP와 목표 확인",
  "  nmap IP                         열린 포트와 서비스 확인",
  "  wordlist                        대입 공격용 비밀번호 목록(pass.txt) 보기",
  "  hydra -l 계정 -P pass.txt 프로토콜://IP   로그인 대입 공격 (ssh, ftp)",
  "  ssh 계정@IP  /  ftp 계정@IP     열린 로그인 서비스에 접속 (비밀번호 입력)",
  "  ls / cat 파일 / whoami / pwd    로그인 후 파일과 상태 확인",
  "  exit                            로그아웃",
  "  submit FLAG{...}                찾은 플래그 제출",
  "  new                             새 미션 시작 (대상이 바뀝니다)",
  "  help, clear",
  "※ 모든 대상은 브라우저 안의 가상 주소입니다. 실제 네트워크로 요청을 보내지 않습니다.",
];

function msPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function msShuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function msCreateMission() {
  const loginSvc = msPick(MS_LOGIN_SERVICES);
  const extraCount = 1 + Math.floor(Math.random() * 2);
  const extras = msShuffle(Object.keys(MS_SERVICE_POOL).filter((s) => s !== loginSvc)).slice(0, extraCount);

  const services = {};
  [loginSvc, ...extras].forEach((s) => {
    const info = MS_SERVICE_POOL[s];
    services[s] = { port: info.port, version: msPick(info.versions), note: info.note };
  });

  const user = msPick(MS_USERS);
  const password = msPick(MS_PASSWORDS);
  const wordlist = msShuffle(MS_PASSWORDS).slice(0, 10);
  if (!wordlist.includes(password)) wordlist[0] = password;

  const hex = Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, "0");
  const flag = `FLAG{${hex}}`;
  const flagFile = msPick(MS_FLAG_FILES);
  const files = {};
  msShuffle(MS_DECOY_FILES).slice(0, 2).forEach((f) => {
    files[f] = "(실습용 더미 파일)";
  });
  files[flagFile] = flag;

  return {
    ip: msPick(MS_IP_POOL),
    hostname: `target-${hex.slice(0, 4)}`,
    services,
    loginSvc,
    user,
    password,
    wordlist,
    flag,
    flagFile,
    files,
  };
}

function mountMissionLab(root) {
  let m = null;
  let st = null;
  let pending = null;
  const history = [];
  let hIdx = -1;

  root.innerHTML = `
    <div class="term-wrap">
      <div class="term-bar">모의 해킹 미션 (미션을 만들 때마다 대상이 바뀝니다)</div>
      <pre class="term-out"></pre>
      <div class="term-input-row">
        <span class="term-prompt">$</span>
        <input type="text" class="term-input" autocomplete="off" spellcheck="false" />
      </div>
    </div>
    <p><button type="button" class="ms-new">새 미션 시작</button></p>
    <h3>미션 목표</h3>
    <ol class="term-challenges"></ol>
  `;
  const wrap = root.querySelector(".term-wrap");
  const out = root.querySelector(".term-out");
  const input = root.querySelector(".term-input");
  const prompt = root.querySelector(".term-prompt");
  const list = root.querySelector(".term-challenges");

  const challenges = [
    { text: "target으로 대상을 확인하고 nmap으로 열린 포트를 찾으세요.", done: () => st.scanned },
    { text: "wordlist와 hydra로 로그인 비밀번호를 찾으세요.", done: () => st.cracked },
    { text: "찾은 계정과 비밀번호로 ssh 또는 ftp에 로그인하세요.", done: () => st.loginDone },
    { text: "로그인 후 ls, cat으로 플래그 파일을 읽으세요.", done: () => st.flagRead },
    { text: "submit 명령으로 플래그를 제출하세요.", done: () => st.solved },
  ];

  function print(lines) {
    out.textContent += lines.join("\n") + "\n";
    out.scrollTop = out.scrollHeight;
  }

  function setPrompt() {
    if (pending) {
      prompt.textContent = "Password:";
      input.type = "password";
      return;
    }
    input.type = "text";
    prompt.textContent = st.loggedIn ? `${st.user}@${m.hostname}:~$` : "$";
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

  function newMission() {
    m = msCreateMission();
    st = { scanned: false, cracked: false, loggedIn: false, loginDone: false, user: null, flagRead: false, solved: false };
    pending = null;
    out.textContent = "";
    print([
      "새 미션이 시작되었습니다. 대상은 미션마다 바뀝니다.",
      `목표: ${m.hostname} 서버에 침투해 숨겨진 플래그(FLAG{...})를 찾아 submit 하세요.`,
      "'target'으로 대상을 확인하고, 'help'로 명령을 보세요.",
    ]);
    setPrompt();
    renderChallenges();
  }

  function cmdNmap(args) {
    const ip = args.find((a) => !a.startsWith("-"));
    if (!ip) throw new Error("사용법: nmap 대상IP");
    if (ip !== m.ip) {
      print([`Nmap scan report for ${ip}`, "Note: Host seems down (실습 네트워크에 없는 주소)", "Nmap done: 1 IP address (0 hosts up)"]);
      return;
    }
    st.scanned = true;
    const ports = Object.keys(m.services).sort((a, b) => m.services[a].port - m.services[b].port);
    const lines = [`Nmap scan report for ${ip}`, "PORT      STATE  SERVICE  VERSION"];
    ports.forEach((svc) => {
      const s = m.services[svc];
      lines.push(`${(s.port + "/tcp").padEnd(10)}open   ${svc.padEnd(9)}${s.version}`);
    });
    lines.push(`[정보] 공개된 안내 정보에 계정 이름 '${m.user}'가 노출되어 있습니다.`);
    ports.forEach((svc) => lines.push(`[분석] ${svc}: ${m.services[svc].note}`));
    lines.push("Nmap done: 1 IP address (1 host up)");
    print(lines);
  }

  function cmdHydra(args) {
    if (!st.scanned) throw new Error("먼저 nmap으로 열린 포트를 확인하세요.");
    let user = null;
    let listName = null;
    let target = null;
    for (let i = 0; i < args.length; i++) {
      if (args[i] === "-l") user = args[++i];
      else if (args[i] === "-P") listName = args[++i];
      else if (args[i].startsWith("-")) throw new Error(`알 수 없는 옵션: ${args[i]}`);
      else target = args[i];
    }
    if (!user || !listName || !target) throw new Error("사용법: hydra -l 계정 -P pass.txt ssh://IP");
    if (listName !== "pass.txt") throw new Error(`파일을 찾을 수 없습니다: ${listName} (사용 가능: pass.txt)`);
    const mt = target.match(/^(\w+):\/\/(\d+\.\d+\.\d+\.\d+)$/);
    if (!mt) throw new Error("대상 형식은 프로토콜://IP 입니다. 예: ssh://10.0.1.11");
    const [, svc, ip] = mt;
    if (ip !== m.ip) throw new Error(`${ip}에 연결할 수 없습니다 (실습 네트워크에 없음).`);
    if (!m.services[svc]) throw new Error(`${ip}에서 ${svc} 서비스가 열려 있지 않습니다.`);
    if (!MS_LOGIN_SERVICES.includes(svc)) throw new Error(`${svc}는 로그인 대입을 지원하지 않습니다 (ssh, ftp만 지원).`);

    const port = m.services[svc].port;
    const idx = user === m.user ? m.wordlist.indexOf(m.password) : -1;
    const lines = [
      "Hydra (실습용 시뮬레이션) 시작",
      `[DATA] ${m.wordlist.length} login tries`,
      `[DATA] attacking ${svc}://${ip}:${port}/`,
    ];
    if (idx >= 0) {
      lines.push(`[${port}][${svc}] host: ${ip}   login: ${user}   password: ${m.password}`);
      st.cracked = true;
      lines.push(`[STATUS] ${idx + 1}/${m.wordlist.length} 시도 완료`);
      lines.push("1 of 1 target completed, 1 valid password found");
      lines.push("[분석] 목록에 있던 약한 비밀번호가 뚫렸습니다. 긴 무작위 비밀번호와 MFA를 사용하세요.");
    } else {
      lines.push(`[STATUS] ${m.wordlist.length}/${m.wordlist.length} 시도 완료`);
      lines.push("1 of 1 target completed, 0 valid password found");
      lines.push("[분석] 계정 이름이 틀렸거나 목록에 정답이 없습니다.");
    }
    print(lines);
  }

  function cmdLogin(svc, args) {
    if (!st.scanned) throw new Error("먼저 nmap으로 열린 포트를 확인하세요.");
    const mt = (args[0] || "").match(/^([\w.-]+)@(\d+\.\d+\.\d+\.\d+)$/);
    if (!mt) throw new Error(`사용법: ${svc} 계정@IP`);
    const [, user, ip] = mt;
    if (ip !== m.ip) throw new Error(`${ip}에 연결할 수 없습니다.`);
    if (!m.services[svc]) throw new Error(`Connection refused: ${svc} 서비스(포트 ${MS_SERVICE_POOL[svc].port})가 열려 있지 않습니다.`);
    pending = { user, svc };
    print([`${user}@${ip}'s password:`]);
  }

  function cmdShell(cmd, args) {
    if (!st.loggedIn) throw new Error("로그인이 필요합니다. 예: ssh 계정@IP");
    if (cmd === "ls") {
      print([Object.keys(m.files).join("  ")]);
    } else if (cmd === "cat") {
      const name = args[0];
      if (!name || !(name in m.files)) throw new Error(`No such file: ${name || ""}`);
      if (name === m.flagFile) st.flagRead = true;
      print([m.files[name]]);
    } else if (cmd === "whoami") {
      print([st.user]);
    } else if (cmd === "pwd") {
      print([`/home/${st.user}`]);
    } else if (cmd === "exit") {
      st.loggedIn = false;
      st.user = null;
      print(["logout"]);
    }
  }

  function run(line) {
    const trimmed = line.trim();
    if (!trimmed) return;

    if (pending) {
      const p = pending;
      pending = null;
      print(["********"]);
      if (trimmed === m.password && p.user === m.user) {
        st.loggedIn = true;
        st.loginDone = true;
        st.user = p.user;
        print([`Welcome to ${m.hostname} (${p.svc})`, "ls로 파일을 보고 cat으로 읽어 보세요. 끝내려면 exit."]);
      } else {
        print(["[ERROR] Permission denied, please try again."]);
      }
      setPrompt();
      renderChallenges();
      return;
    }

    history.push(trimmed);
    hIdx = history.length;
    print([`$ ${trimmed}`]);

    const [cmd, ...args] = trimmed.split(/\s+/);
    try {
      if (cmd === "help") print(MS_HELP);
      else if (cmd === "clear") out.textContent = "";
      else if (cmd === "new") newMission();
      else if (cmd === "target") {
        print([`대상 IP: ${m.ip}`, `호스트명: ${m.hostname}`, "목표: 로그인해서 FLAG{...} 형식의 값을 찾아 submit 하세요."]);
      } else if (cmd === "nmap") cmdNmap(args);
      else if (cmd === "wordlist") print(["pass.txt (실습용 목록)", ...m.wordlist]);
      else if (cmd === "hydra") cmdHydra(args);
      else if (cmd === "ssh" || cmd === "ftp") cmdLogin(cmd, args);
      else if (["ls", "cat", "whoami", "pwd", "exit"].includes(cmd)) cmdShell(cmd, args);
      else if (cmd === "submit") {
        if (args[0] === m.flag && st.flagRead) {
          st.solved = true;
          print(["정답입니다! 미션 성공. 'new'로 새 미션(새 대상)을 시작하세요."]);
        } else {
          print(["틀렸습니다. 플래그는 로그인 후 파일에서 찾을 수 있습니다."]);
        }
      } else throw new Error(`명령을 찾을 수 없습니다: ${cmd} (help 입력)`);
    } catch (e) {
      print([`[ERROR] ${e.message}`]);
    }
    setPrompt();
    renderChallenges();
  }

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const value = input.value;
      input.value = "";
      run(value);
    } else if (e.key === "ArrowUp" && !pending && hIdx > 0) {
      hIdx--;
      input.value = history[hIdx];
    } else if (e.key === "ArrowDown" && !pending) {
      hIdx = Math.min(hIdx + 1, history.length);
      input.value = history[hIdx] || "";
    }
  });
  wrap.addEventListener("click", () => input.focus());
  root.querySelector(".ms-new").addEventListener("click", () => {
    newMission();
    input.focus();
  });

  newMission();
}
