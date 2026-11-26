/*
 * 브라우저 안에서만 동작하는 가상 리눅스 서버 시뮬레이터.
 * 실제 파일시스템, 프로세스, 네트워크에 접근하지 않습니다.
 */
const VS_HOST = "labserver";
const VS_USER = "student";
const VS_HOME = "/home/student";
const VS_LAB_TARGET = "10.0.0.5";
const VS_CLEAR = "__VS_CLEAR__";

const VS_CHALLENGES = [
  {
    id: "hidden",
    title: "숨겨진 파일 찾기",
    desc: "홈 디렉터리의 ctf 폴더에서 숨겨진 flag 파일을 찾아 내용을 submit 하세요. (힌트: ls -a)",
    answer: "FLAG{ls_dash_a_shows_hidden}",
  },
  {
    id: "attacker",
    title: "공격 IP 찾기",
    desc: "/var/log/auth.log에서 'Failed password' 기록을 찾아, 실패한 로그인을 시도한 IP를 submit 하세요. (힌트: cat, grep)",
    answer: "203.0.113.7",
  },
  {
    id: "count",
    title: "로그 실패 횟수 세기",
    desc: "grep과 wc를 파이프(|)로 연결해 auth.log에서 'Failed' 줄이 몇 개인지 세세요. 결과 N으로 FLAG{failed_logins_N} 형식을 submit 하세요. (힌트: grep Failed /var/log/auth.log | wc -l)",
    answer: "FLAG{failed_logins_2}",
  },
  {
    id: "chmod",
    title: "권한 바꾸기",
    desc: "~/vault/flag.txt 는 읽을 수 없습니다. chmod로 소유자에게 읽기 권한(u+r)을 준 뒤 내용을 submit 하세요. (힌트: ls -l 로 권한을 확인)",
    answer: "FLAG{chmod_grants_read}",
  },
];

function vsDir(children, extra) {
  return Object.assign({ type: "dir", children }, extra || {});
}

function vsFile(content, extra) {
  return Object.assign({ type: "file", content }, extra || {});
}

function vsCreateFS() {
  return vsDir({
    etc: vsDir({
      hostname: vsFile("labserver\n"),
      passwd: vsFile("root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000::/home/student:/bin/bash\n"),
      shadow: vsFile("", { restricted: true, owner: "root", mode: "rw-r-----" }),
    }),
    var: vsDir({
      log: vsDir({
        "auth.log": vsFile(
          [
            "Nov 25 09:01:12 labserver sshd[811]: Failed password for invalid user admin from 203.0.113.7 port 52211 ssh2",
            "Nov 25 09:01:15 labserver sshd[812]: Failed password for root from 203.0.113.7 port 52212 ssh2",
            "Nov 25 09:10:40 labserver sshd[850]: Accepted password for student from 192.168.0.10 port 40022 ssh2",
          ].join("\n")
        ),
      }),
    }),
    root: vsDir({}, { restricted: true, owner: "root", mode: "rwx------" }),
    tmp: vsDir({}),
    home: vsDir({
      student: vsDir({
        "readme.txt": vsFile("환영합니다! 'help'를 입력하면 사용할 수 있는 명령어를 볼 수 있습니다.\n"),
        notes: vsDir({
          "todo.txt": vsFile("- 리눅스 기본 명령어 복습\n- nmap 사용법 정리\n"),
        }),
        vault: vsDir({
          "flag.txt": vsFile("FLAG{chmod_grants_read}\n", { mode: "---------" }),
        }),
        scripts: vsDir({
          "hello.sh": vsFile(
            "#!/bin/bash\n# 실행 권한(x)이 있어야 실행됩니다\necho 안녕하세요, labserver 입니다\necho 스크립트 실행 완료\n",
            { mode: "rw-r--r--" }
          ),
        }),
        ctf: vsDir({
          "secret.txt": vsFile("이 파일에는 정답이 없습니다. 숨겨진 파일도 살펴보세요.\n"),
          ".hidden": vsDir({
            "flag.txt": vsFile("FLAG{ls_dash_a_shows_hidden}\n"),
          }),
        }),
      }),
    }),
  });
}

function vsResolve(cwd, input) {
  let p = input || "";
  if (p === "~" || p.startsWith("~/")) p = VS_HOME + p.slice(1);
  if (!p.startsWith("/")) p = cwd + "/" + p;
  const segs = [];
  for (const s of p.split("/")) {
    if (!s || s === ".") continue;
    if (s === "..") segs.pop();
    else segs.push(s);
  }
  return segs;
}

function vsGet(fs, segs) {
  let node = fs;
  for (const s of segs) {
    if (node.type !== "dir" || !Object.prototype.hasOwnProperty.call(node.children, s)) return null;
    node = node.children[s];
  }
  return node;
}

function vsPathStr(segs) {
  return "/" + segs.join("/");
}

// 권한 문자열은 소유자/그룹/기타 각 rwx 3글자씩 총 9글자입니다.
function vsModeOf(node) {
  if (node.mode) return node.mode;
  return node.type === "dir" ? "rwxr-xr-x" : "rw-r--r--";
}

function vsOwnerOf(node) {
  return node.owner || VS_USER;
}

function vsCanRead(node) {
  return !node.restricted && vsModeOf(node)[0] === "r";
}

function vsCanWrite(node) {
  return !node.restricted && vsModeOf(node)[1] === "w";
}

function vsTokenize(text) {
  const tokens = [];
  let cur = null;
  let quote = null;
  for (const ch of text) {
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur = cur ?? "";
    } else if (/\s/.test(ch)) {
      if (cur !== null) tokens.push(cur);
      cur = null;
    } else {
      cur = (cur ?? "") + ch;
    }
  }
  if (quote) throw new Error("bash: 따옴표가 닫히지 않았습니다");
  if (cur !== null) tokens.push(cur);
  return tokens;
}

function vsOctalToMode(oct) {
  const table = ["---", "--x", "-w-", "-wx", "r--", "r-x", "rw-", "rwx"];
  return oct.split("").map((d) => table[Number(d)]).join("");
}

function vsApplyChmod(mode, expr) {
  const m = expr.match(/^([ugoa]*)([+-=])([rwx]+)$/);
  if (!m) throw new Error(`chmod: 잘못된 모드: '${expr}'`);
  const [, who, op, letters] = m;
  const triples = !who || who.includes("a") ? [0, 1, 2] : [...who].map((w) => "ugo".indexOf(w));
  const chars = mode.split("");
  for (const t of triples) {
    if (op === "=") for (let k = 0; k < 3; k++) chars[t * 3 + k] = "-";
    for (const b of letters) {
      const k = "rwx".indexOf(b);
      chars[t * 3 + k] = op === "-" ? "-" : "rwx"[k];
    }
  }
  return chars.join("");
}

function createVirtualShell() {
  const fs = vsCreateFS();
  const ctx = { cwd: VS_HOME, history: [], solved: new Set() };

  function readFileText(path, cmd) {
    const node = vsGet(fs, vsResolve(ctx.cwd, path));
    if (!node) throw new Error(`${cmd}: ${path}: No such file or directory`);
    if (node.type === "dir") throw new Error(`${cmd}: ${path}: Is a directory`);
    if (!vsCanRead(node)) throw new Error(`${cmd}: ${path}: Permission denied`);
    return node.content;
  }

  const commands = {
    help: () =>
      [
        "사용 가능한 명령어:",
        "  pwd                 현재 위치 출력",
        "  ls [-a] [-l] [경로]  파일 목록 (-a: 숨김 파일 포함)",
        "  cd [경로]           디렉터리 이동",
        "  cat 파일...          파일 내용 출력",
        "  grep [-i] 패턴 [파일] 패턴이 포함된 줄 찾기 (파이프 | 입력도 가능)",
        "  head [-n 줄수]       앞부분 출력 (파이프 입력용)",
        "  echo 텍스트          텍스트 출력",
        "  touch 파일 / mkdir 디렉터리  파일/폴더 생성",
        "  cp [-r] 원본 대상 / mv 원본 대상 / rm [-r] 대상",
        "  chmod 모드 파일      권한 변경 (예: chmod 755 파일, chmod u+x 파일)",
        "  find [경로] [-name 패턴] [-type f|d]  파일 찾기",
        "  sort [-r], tail [-n 줄수], wc [-l]  정렬 / 끝부분 / 세기 (파이프 입력 가능)",
        "  ps                   실행 중인 프로세스 목록 (시뮬레이션)",
        "  ./스크립트           실행 권한(x)이 있으면 스크립트 실행",
        "  명령 > 파일, 명령 >> 파일  출력을 파일에 저장 (덮어쓰기 / 이어쓰기)",
        "  whoami, id, hostname, uname -a, date",
        "  nmap 10.0.0.5        실습 네트워크의 대상 서버 포트 스캔 (시뮬레이션)",
        "  sudo ...             관리자 권한 실행 시도",
        "  history              입력 기록",
        "  submit 답            도전 과제 정답 제출",
        "  clear                화면 지우기",
      ].join("\n"),
    pwd: () => ctx.cwd,
    whoami: () => VS_USER,
    id: () => `uid=1000(${VS_USER}) gid=1000(${VS_USER}) groups=1000(${VS_USER})`,
    hostname: () => VS_HOST,
    uname: (args) =>
      args.includes("-a") ? `Linux ${VS_HOST} 5.15.0-lab x86_64 GNU/Linux` : "Linux",
    date: () => new Date().toString(),
    echo: (args) => args.join(" "),
    clear: () => VS_CLEAR,
    history: () => ctx.history.map((c, i) => `${String(i + 1).padStart(3)}  ${c}`).join("\n"),

    ls(args) {
      const flags = args.filter((a) => a.startsWith("-")).join("");
      const targets = args.filter((a) => !a.startsWith("-"));
      const path = targets[0] || ".";
      const node = vsGet(fs, vsResolve(ctx.cwd, path));
      if (!node) throw new Error(`ls: cannot access '${path}': No such file or directory`);
      if (node.type === "file") {
        return flags.includes("l") ? `-${vsModeOf(node)} ${vsOwnerOf(node)} ${path}` : path;
      }
      if (node.restricted) throw new Error(`ls: cannot open directory '${path}': Permission denied`);

      const showAll = flags.includes("a");
      let names = Object.keys(node.children).filter((n) => showAll || !n.startsWith("."));
      names.sort();
      if (showAll) names = [".", "..", ...names];

      const isDir = (n) => {
        const child = node.children[n];
        return !!child && child.type === "dir";
      };

      if (flags.includes("l")) {
        return names
          .map((n) => {
            const child = node.children[n] || { type: "dir" };
            const kind = child.type === "dir" ? "d" : "-";
            return `${kind}${vsModeOf(child)} ${vsOwnerOf(child)} ${isDir(n) ? n + "/" : n}`;
          })
          .join("\n");
      }
      return names.map((n) => (isDir(n) ? n + "/" : n)).join("  ");
    },

    cd(args) {
      const target = args[0] || VS_HOME;
      const segs = vsResolve(ctx.cwd, target);
      const node = vsGet(fs, segs);
      if (!node) throw new Error(`cd: ${target}: No such file or directory`);
      if (node.type !== "dir") throw new Error(`cd: ${target}: Not a directory`);
      if (node.restricted) throw new Error(`cd: ${target}: Permission denied`);
      ctx.cwd = vsPathStr(segs);
      return "";
    },

    cat(args, stdin) {
      if (!args.length) {
        if (stdin !== undefined) return stdin;
        throw new Error("cat: 파일 이름을 입력하세요");
      }
      return args.map((a) => readFileText(a, "cat")).join("\n");
    },

    grep(args, stdin) {
      const ignoreCase = args.includes("-i");
      const rest = args.filter((a) => !a.startsWith("-"));
      const pattern = rest[0];
      if (!pattern) throw new Error("grep: 사용법: grep [-i] 패턴 [파일]");

      let text;
      if (rest.length > 1) text = readFileText(rest[1], "grep");
      else if (stdin !== undefined) text = stdin;
      else throw new Error("grep: 파일 이름 또는 파이프 입력이 필요합니다");

      const needle = ignoreCase ? pattern.toLowerCase() : pattern;
      return text
        .split("\n")
        .filter((line) => (ignoreCase ? line.toLowerCase() : line).includes(needle))
        .join("\n");
    },

    head(args, stdin) {
      const nIndex = args.indexOf("-n");
      const count = nIndex >= 0 ? parseInt(args[nIndex + 1], 10) || 10 : 10;
      const files = args.filter((a, i) => !a.startsWith("-") && i !== nIndex + 1);
      const text = files.length ? readFileText(files[0], "head") : stdin;
      if (text === undefined) throw new Error("head: 파일 이름 또는 파이프 입력이 필요합니다");
      return text.split("\n").slice(0, count).join("\n");
    },

    touch(args) {
      if (!args[0]) throw new Error("touch: 파일 이름을 입력하세요");
      const segs = vsResolve(ctx.cwd, args[0]);
      const parent = vsGet(fs, segs.slice(0, -1));
      if (!parent || parent.type !== "dir") throw new Error(`touch: cannot touch '${args[0]}': No such file or directory`);
      const name = segs[segs.length - 1];
      if (!parent.children[name]) parent.children[name] = vsFile("");
      return "";
    },

    mkdir(args) {
      if (!args[0]) throw new Error("mkdir: 디렉터리 이름을 입력하세요");
      const segs = vsResolve(ctx.cwd, args[0]);
      const parent = vsGet(fs, segs.slice(0, -1));
      if (!parent || parent.type !== "dir") throw new Error(`mkdir: cannot create directory '${args[0]}': No such file or directory`);
      const name = segs[segs.length - 1];
      if (parent.children[name]) throw new Error(`mkdir: cannot create directory '${args[0]}': File exists`);
      parent.children[name] = vsDir({});
      return "";
    },

    chmod(args) {
      if (args.length < 2) throw new Error("chmod: 사용법: chmod 모드 파일  (예: chmod 755 파일, chmod u+x 파일)");
      const [expr, ...paths] = args;
      for (const p of paths) {
        const node = vsGet(fs, vsResolve(ctx.cwd, p));
        if (!node) throw new Error(`chmod: cannot access '${p}': No such file or directory`);
        if (vsOwnerOf(node) !== VS_USER) throw new Error(`chmod: changing permissions of '${p}': Operation not permitted`);
        node.mode = /^[0-7]{3}$/.test(expr) ? vsOctalToMode(expr) : vsApplyChmod(vsModeOf(node), expr);
      }
      return "";
    },

    cp(args) {
      const recursive = args.includes("-r");
      const paths = args.filter((a) => a !== "-r");
      if (paths.length !== 2) throw new Error("cp: 사용법: cp [-r] 원본 대상");
      const [src, dst] = paths;
      const source = sourceOf("cp", src);
      if (source.node.type === "dir" && !recursive) throw new Error(`cp: -r not specified; omitting directory '${src}'`);
      const dest = destinationOf("cp", dst, source.name);
      dest.parent.children[dest.name] = JSON.parse(JSON.stringify(source.node));
      return "";
    },

    mv(args) {
      if (args.length !== 2) throw new Error("mv: 사용법: mv 원본 대상");
      const [src, dst] = args;
      const source = sourceOf("mv", src);
      const dest = destinationOf("mv", dst, source.name);
      if (dest.parent === source.parent && dest.name === source.name) return "";
      delete source.parent.children[source.name];
      dest.parent.children[dest.name] = source.node;
      return "";
    },

    rm(args) {
      const flags = args.filter((a) => a.startsWith("-")).join("");
      const paths = args.filter((a) => !a.startsWith("-"));
      if (!paths.length) throw new Error("rm: 삭제할 대상을 지정하세요");
      for (const p of paths) {
        const source = sourceOf("rm", p);
        if (source.node.type === "dir" && !flags.includes("r")) throw new Error(`rm: cannot remove '${p}': Is a directory`);
        delete source.parent.children[source.name];
      }
      return "";
    },

    find(args) {
      const startPath = args[0] && !args[0].startsWith("-") ? args[0] : ".";
      const nameIdx = args.indexOf("-name");
      const typeIdx = args.indexOf("-type");
      const pattern = nameIdx >= 0 ? args[nameIdx + 1] : null;
      const type = typeIdx >= 0 ? args[typeIdx + 1] : null;
      const root = vsGet(fs, vsResolve(ctx.cwd, startPath));
      if (!root) throw new Error(`find: '${startPath}': No such file or directory`);
      const re = pattern
        ? new RegExp("^" + pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$")
        : null;
      const results = [];
      const walk = (node, p) => {
        if (node.type === "dir" && node.restricted) {
          results.push(`find: '${p}': Permission denied`);
          return;
        }
        const name = p.split("/").pop();
        const typeOk = !type || (type === "f" ? node.type === "file" : node.type === "dir");
        if ((!re || re.test(name)) && typeOk) results.push(p);
        if (node.type === "dir") {
          for (const c of Object.keys(node.children).sort()) {
            walk(node.children[c], p.endsWith("/") ? p + c : p + "/" + c);
          }
        }
      };
      walk(root, startPath.length > 1 ? startPath.replace(/\/+$/, "") : startPath);
      return results.join("\n");
    },

    sort(args, stdin) {
      const files = args.filter((a) => !a.startsWith("-"));
      const text = files.length ? readFileText(files[0], "sort") : stdin;
      if (text === undefined) throw new Error("sort: 파일 이름 또는 파이프 입력이 필요합니다");
      const lines = text.replace(/\n$/, "").split("\n").sort();
      if (args.includes("-r")) lines.reverse();
      return lines.join("\n");
    },

    tail(args, stdin) {
      const nIndex = args.indexOf("-n");
      const count = nIndex >= 0 ? parseInt(args[nIndex + 1], 10) || 10 : 10;
      const files = args.filter((a, i) => !a.startsWith("-") && i !== nIndex + 1);
      const text = files.length ? readFileText(files[0], "tail") : stdin;
      if (text === undefined) throw new Error("tail: 파일 이름 또는 파이프 입력이 필요합니다");
      return text.replace(/\n$/, "").split("\n").slice(-count).join("\n");
    },

    wc(args, stdin) {
      const files = args.filter((a) => !a.startsWith("-"));
      const text = files.length ? readFileText(files[0], "wc") : stdin;
      if (text === undefined) throw new Error("wc: 파일 이름 또는 파이프 입력이 필요합니다");
      const body = text.replace(/\n$/, "");
      const lines = body === "" ? 0 : body.split("\n").length;
      if (args.includes("-l")) return String(lines);
      const words = body.split(/\s+/).filter(Boolean).length;
      return `${lines} ${words} ${new TextEncoder().encode(text).length}`;
    },

    ps() {
      return [
        "USER         PID %CPU COMMAND",
        "root           1  0.0 /sbin/init (시뮬레이션)",
        "root         812  0.0 sshd: /usr/sbin/sshd -D",
        "www-data     905  0.1 apache2 -k start",
        `${VS_USER}    1020  0.0 -bash`,
        `${VS_USER}    1044  0.0 ps`,
      ].join("\n");
    },

    nmap(args) {
      const target = args.find((a) => !a.startsWith("-"));
      if (!target) throw new Error("nmap: 대상을 지정하세요. 예) nmap 10.0.0.5");
      if (target !== VS_LAB_TARGET) {
        throw new Error(`nmap: ${target} 에 도달할 수 없습니다. (실습 가상 네트워크에는 ${VS_LAB_TARGET} 서버만 있습니다)`);
      }
      return [
        `Nmap scan report for ${target} (시뮬레이션)`,
        "PORT      STATE   SERVICE  VERSION",
        "22/tcp    open    ssh      OpenSSH 8.9 (simulated)",
        "80/tcp    open    http     Apache httpd 2.4.54 (simulated)",
        "3306/tcp  closed  mysql",
        "",
        "열린 포트가 있는 서비스는 공격 표면이 됩니다. 필요한 서비스만 열어 두는 것이 방어의 기본입니다.",
      ].join("\n");
    },

    sudo() {
      throw new Error(`${VS_USER} 계정은 sudo 권한이 없습니다. (최소 권한 원칙)`);
    },

    submit(args) {
      const answer = args.join(" ").trim();
      if (!answer) throw new Error("submit: 답을 입력하세요. 예) submit FLAG{...}");
      const matched = VS_CHALLENGES.find((c) => c.answer === answer);
      if (!matched) return "틀렸습니다. 다시 확인해 보세요.";
      if (ctx.solved.has(matched.id)) return "이미 해결한 문제입니다.";
      ctx.solved.add(matched.id);
      return `정답! "${matched.title}" 해결 (${ctx.solved.size}/${VS_CHALLENGES.length})`;
    },
  };

  function sourceOf(cmd, path) {
    const segs = vsResolve(ctx.cwd, path);
    const name = segs[segs.length - 1];
    if (!name) throw new Error(`${cmd}: 루트 디렉터리(/)는 대상이 될 수 없습니다`);
    const node = vsGet(fs, segs);
    if (!node) throw new Error(`${cmd}: cannot stat '${path}': No such file or directory`);
    const parent = vsGet(fs, segs.slice(0, -1));
    if (node.restricted || parent.restricted) throw new Error(`${cmd}: cannot access '${path}': Permission denied`);
    return { node, parent, name };
  }

  function destinationOf(cmd, path, srcName) {
    const segs = vsResolve(ctx.cwd, path);
    const existing = vsGet(fs, segs);
    if (existing && existing.type === "dir") {
      if (existing.restricted) throw new Error(`${cmd}: ${path}: Permission denied`);
      return { parent: existing, name: srcName };
    }
    const name = segs[segs.length - 1];
    const parent = vsGet(fs, segs.slice(0, -1));
    if (!name || !parent || parent.type !== "dir") throw new Error(`${cmd}: cannot create '${path}': No such file or directory`);
    if (parent.restricted) throw new Error(`${cmd}: cannot create '${path}': Permission denied`);
    return { parent, name };
  }

  function writeFile(path, text, append) {
    const segs = vsResolve(ctx.cwd, path);
    const name = segs[segs.length - 1];
    const parent = vsGet(fs, segs.slice(0, -1));
    if (!name) throw new Error(`bash: ${path}: Is a directory`);
    if (!parent || parent.type !== "dir") throw new Error(`bash: ${path}: No such file or directory`);
    const existing = parent.children[name];
    if (existing) {
      if (existing.type === "dir") throw new Error(`bash: ${path}: Is a directory`);
      if (!vsCanWrite(existing)) throw new Error(`bash: ${path}: Permission denied`);
      existing.content = append ? existing.content + text : text;
    } else {
      if (parent.restricted) throw new Error(`bash: ${path}: Permission denied`);
      parent.children[name] = vsFile(text);
    }
  }

  let scriptDepth = 0;

  function runScript(path) {
    const node = vsGet(fs, vsResolve(ctx.cwd, path));
    if (!node) throw new Error(`bash: ${path}: No such file or directory`);
    if (node.type === "dir") throw new Error(`bash: ${path}: Is a directory`);
    if (vsModeOf(node)[2] !== "x") throw new Error(`bash: ${path}: Permission denied`);
    if (scriptDepth >= 5) throw new Error("bash: 스크립트 호출이 너무 깊습니다");
    scriptDepth++;
    try {
      return node.content
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("#"))
        .map((l) => execLine(l))
        .filter(Boolean)
        .join("\n");
    } finally {
      scriptDepth--;
    }
  }

  function runStage(stage, stdin) {
    const [name, ...args] = vsTokenize(stage);
    if (!name) return stdin;
    if (name.startsWith("./") || name.startsWith("/")) return runScript(name);
    const fn = Object.prototype.hasOwnProperty.call(commands, name) ? commands[name] : null;
    if (!fn) throw new Error(`bash: ${name}: command not found`);
    return fn(args, stdin);
  }

  function runPipeline(line) {
    let output = "";
    let stdin;
    for (const stage of line.split("|")) {
      output = runStage(stage, stdin);
      stdin = output;
    }
    return output;
  }

  function execLine(line) {
    const redirect = line.match(/^(.*?)\s*(>>|>)\s*(\S+)\s*$/);
    if (!redirect) return runPipeline(line);
    const output = runPipeline(redirect[1]);
    writeFile(redirect[3], output + "\n", redirect[2] === ">>");
    return "";
  }

  function run(line) {
    const trimmed = line.trim();
    if (!trimmed) return "";
    ctx.history.push(trimmed);
    return execLine(trimmed);
  }

  return { run, ctx, challenges: VS_CHALLENGES };
}

function mountTerminal(root) {
  const shell = createVirtualShell();
  root.innerHTML = `
    <div class="term-wrap">
      <div class="term-bar">${VS_USER}@${VS_HOST} (가상 서버)</div>
      <pre class="term-out"></pre>
      <div class="term-input-row">
        <span class="term-prompt"></span>
        <input type="text" class="term-input" autocomplete="off" spellcheck="false" />
      </div>
    </div>
    <div class="card">
      <strong>도전 과제</strong>
      <ol class="term-challenges"></ol>
      <p class="tag">정답은 <code>submit 답</code> 명령으로 제출합니다.</p>
    </div>
  `;

  const wrap = root.querySelector(".term-wrap");
  const out = root.querySelector(".term-out");
  const prompt = root.querySelector(".term-prompt");
  const input = root.querySelector(".term-input");
  const challengeList = root.querySelector(".term-challenges");
  let historyIndex = -1;

  const displayCwd = () => {
    const cwd = shell.ctx.cwd;
    if (cwd === VS_HOME) return "~";
    if (cwd.startsWith(VS_HOME + "/")) return "~" + cwd.slice(VS_HOME.length);
    return cwd;
  };

  const refreshPrompt = () => {
    prompt.textContent = `${VS_USER}@${VS_HOST}:${displayCwd()}$`;
  };

  const print = (text) => {
    out.textContent += text + "\n";
    out.scrollTop = out.scrollHeight;
  };

  const refreshChallenges = () => {
    challengeList.innerHTML = "";
    shell.challenges.forEach((c) => {
      const li = document.createElement("li");
      const solved = shell.ctx.solved.has(c.id);
      li.textContent = `${solved ? "✔ " : ""}${c.title} - ${c.desc}`;
      if (solved) li.className = "result-ok";
      challengeList.appendChild(li);
    });
  };

  const execute = () => {
    const line = input.value;
    input.value = "";
    historyIndex = -1;
    print(`${prompt.textContent} ${line}`);

    let result;
    try {
      result = shell.run(line);
    } catch (e) {
      result = e.message;
    }

    if (result === VS_CLEAR) out.textContent = "";
    else if (result) print(result);

    refreshPrompt();
    refreshChallenges();
  };

  input.addEventListener("keydown", (e) => {
    const past = shell.ctx.history;
    if (e.key === "Enter") {
      execute();
    } else if (e.key === "ArrowUp" && past.length) {
      historyIndex = historyIndex < 0 ? past.length - 1 : Math.max(0, historyIndex - 1);
      input.value = past[historyIndex];
      e.preventDefault();
    } else if (e.key === "ArrowDown" && historyIndex >= 0) {
      historyIndex++;
      input.value = historyIndex < past.length ? past[historyIndex] : "";
      if (historyIndex >= past.length) historyIndex = -1;
      e.preventDefault();
    }
  });

  wrap.addEventListener("click", () => input.focus());

  print(`${VS_HOST} 가상 서버에 접속했습니다. 'help'를 입력하면 명령어 목록을 볼 수 있습니다.`);
  print("이 서버는 브라우저 안에서만 동작하는 시뮬레이션입니다. 실제 시스템에는 영향을 주지 않습니다.");
  refreshPrompt();
  refreshChallenges();
  input.focus();
}
