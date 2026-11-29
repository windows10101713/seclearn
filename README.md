# SecLearn - 보안 & 해킹 학습 사이트

브라우저에서 바로 열어 보는 보안·해킹 학습 사이트입니다. 개념 설명, 퀴즈, 가상 리눅스 서버 실습, 보안 도구(nmap, hydra 등) 시뮬레이션, 랜덤 모의 해킹 미션, Docker 기반 실제 Linux 명령 실습을 제공합니다.

> 보안 도구와 모의 서버는 브라우저 시뮬레이션입니다. 레슨 15의 Linux 실습만 로컬 Docker 컨테이너에서 실제 명령을 실행합니다. 허가 없는 시스템 점검이나 공격은 금지됩니다.

## 실행 방법

설치나 빌드가 필요 없습니다.

1. 저장소를 내려받습니다.
2. `index.html`을 브라우저(Chrome, Edge, Firefox 등)로 엽니다.

JS 파일을 수정했다면 브라우저 캐시 때문에 이전 코드가 실행될 수 있습니다. 주소 뒤에 `?v=숫자`를 바꿔서 새로고침하세요. 예: `index.html?v=6#linux`

## 학습 목차

| 번호 | 주제 | 형식 |
|---|---|---|
| 1 | 보안의 기본 원칙 (CIA) | 개념 + 퀴즈 |
| 2 | 네트워크와 HTTP 기초 | 개념 + 퀴즈 |
| 3 | OWASP Top 10 개요 | 개념 + 퀴즈 |
| 4 | SQL 인젝션 | 시뮬레이션 + 퀴즈 |
| 5 | XSS (크로스 사이트 스크립팅) | 시뮬레이션 + 퀴즈 |
| 6 | 비밀번호 저장: 해싱과 솔트 | 실습 + 퀴즈 |
| 7 | 인증과 세션 관리 | 개념 + 퀴즈 |
| 8 | 침투 테스트 절차와 윤리 | 개념 + 퀴즈 |
| 9 | 가상 서버 명령어 실습 | 가상 터미널 |
| 10 | 리눅스 기초 (파일·권한·파이프·프로세스) | 가상 터미널 + 퀴즈 |
| 11 | 보안 도구 실습 (nmap, hydra, gobuster, sqlmap 외) | 시뮬레이션 + 도전 과제 |
| 12 | 랜덤 모의 해킹 미션 | 매번 바뀌는 시나리오 |
| 13 | 추천 실습 환경 | 외부 플랫폼 안내 |
| 14 | 방어 실습: 서버 설정 강화 | 점검 → 수정 → 재점검 시뮬레이션 |
| 15 | Docker 실제 리눅스 명령어 실습 | 격리된 Debian 컨테이너에서 Bash 실습 |

상단 메뉴의 **용어집**에서 보안 용어를 찾아볼 수 있습니다.

## 가상 서버 (`labserver`)

`vshell.js`가 브라우저 안에 가상 리눅스 서버를 만듭니다. 사용자는 `student` 계정이고 홈은 `/home/student`입니다.

- 지원 명령: `pwd`, `ls [-a] [-l]`, `cd`, `cat`, `grep [-i]`, `head`, `tail`, `wc`, `sort`, `find`, `cp`, `mv`, `rm`, `mkdir`, `touch`, `chmod`, `echo`, `ps`, `whoami`, `id`, `uname`, `date`, `history`
- 파이프(`|`)와 리다이렉션(`>`, `>>`), 작은따옴표·큰따옴표 인자, 실행 권한(x)이 있는 셸 스크립트 실행을 지원합니다. (`;`, `&&`는 지원하지 않습니다.)
- `nmap 10.0.0.5`처럼 실습 대상만 시뮬레이션으로 응답합니다.
- `help`로 전체 명령을 볼 수 있고, `submit 답`으로 도전 과제를 제출합니다.

## 실제 Linux 명령 실습 (Docker)

Docker Desktop을 실행하고 저장소 폴더에서 이미지를 빌드합니다.

```powershell
docker build -t seclearn-linux .
```

아래 명령으로 일반 사용자 Bash 셸을 시작합니다. 컨테이너는 네트워크가 비활성화되어 있고, 호스트 폴더를 공유하지 않으며, 읽기 전용 루트 파일시스템과 임시 홈 디렉터리를 사용합니다. 종료하면 컨테이너와 실습 파일이 삭제됩니다.

```powershell
docker run --rm -it --network none --read-only --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=128 --memory=512m --cpus=1 --tmpfs /tmp:rw,nosuid,nodev,noexec,size=64m --tmpfs /home/student:rw,nosuid,nodev,size=128m,uid=1000,gid=1000,mode=700 seclearn-linux
```

컨테이너 안의 `/opt/seclearn-lab/auth.log`는 가짜 데이터입니다. `cp`, `grep`, `awk`, 파이프, 리다이렉션, `chmod`를 이용해 로그 분석 보고서를 만들어 보세요. `exit`로 셸을 종료합니다.

## 보안 도구 시뮬레이션

`tools.js`는 가상 대상 `10.0.0.5`, `10.0.0.7`, `10.0.0.9`에 대해 다음 도구의 결과를 미리 정해 둔 값으로 보여 줍니다.

- nmap (포트 스캔), hydra (대입 공격), gobuster (디렉터리 탐색)
- nikto (웹 점검), sqlmap (SQL 인젝션 탐지), john (해시 크래킹), sniff (패킷 확인)

방어 설정을 켜면 같은 명령의 결과가 달라지는 것도 확인할 수 있습니다.

## 방어 설정 강화 실습

레슨 14에서는 `audit`로 가상 서버 설정을 점검하고, `fix database`, `fix headers`, `fix admin`으로 방어 설정을 적용한 뒤 `audit`를 다시 실행해 수정 결과를 확인합니다. 모든 변경은 브라우저 안의 시뮬레이션에만 적용됩니다.

## 랜덤 모의 해킹 미션

`mission.js`는 미션을 만들 때마다 IP, 열린 포트와 서비스 버전, 로그인 서비스(ssh 또는 ftp), 계정, 비밀번호 목록, 플래그 파일을 새로 정합니다. 외운 답으로는 풀 수 없고, 정보 수집 → 취약점 확인 → 침투 → 제출 순서를 매번 다시 밟아야 합니다. 터미널에서 `new`를 입력하면 새 미션이 시작됩니다.

## 파일 구성

| 파일 | 설명 |
|---|---|
| `index.html` | 진입점. 스크립트를 불러오는 순서가 정해져 있습니다 (`vshell.js` → `tools.js` → `mission.js` → `app.js`). |
| `app.js` | 레슨 데이터, 화면 렌더링, 퀴즈 채점 |
| `styles.css` | 화면 스타일 |
| `vshell.js` | 가상 리눅스 서버 |
| `tools.js` | 보안 도구 시뮬레이션 (레슨 11) |
| `mission.js` | 랜덤 모의 해킹 미션 (레슨 12) |
| `Dockerfile` | 실제 Linux 명령 실습용 격리 컨테이너 |
| `lab/auth.log` | 로그 분석에 사용하는 가짜 데이터 |

스크립트는 전역 범위를 공유하므로, 새 파일을 추가할 때 전역 이름이 겹치지 않도록 접두사(`VS_`, `TL_`, `MS_`)를 붙입니다.

## 레슨 추가 방법

`app.js`의 `lessons` 배열에 객체를 추가합니다.

```js
{
  id: "고유-id",          // 중복되면 안 됩니다
  title: "14. 제목",
  level: "입문",
  body: `<p>HTML 본문</p>`,
  sandbox: "terminal",    // 선택: 'sandbox' div를 붙일 실습 키
  quiz: [
    { q: "질문", options: ["보기1", "보기2"], answer: 0, explain: "해설" },
  ],
}
```

## 실습 환경 추천

이 사이트는 연습용 도구입니다. 실제 공격 기술을 익히려면 아래 플랫폼을 사용하세요.

- OWASP Juice Shop: `docker run --rm -p 3000:3000 bkimminich/juice-shop`
- DVWA, PortSwigger Web Security Academy, OverTheWire Bandit, TryHackMe, Hack The Box

## 면책

학습 목적으로만 사용하세요. 실습은 본인이 소유한 환경이나 CTF·교육용 플랫폼에서 진행해야 합니다. 허가 없이 남의 시스템을 대상으로 한 점검이나 공격은 불법입니다.
