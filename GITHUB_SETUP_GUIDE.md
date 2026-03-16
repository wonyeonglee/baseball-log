# MY KBO — GitHub 레포지토리 세팅 가이드

## 1단계: GitHub에서 레포지토리 생성

브라우저에서 아래 순서대로 진행하세요.

1. https://github.com/new 접속
2. 아래 설정으로 입력:
   - **Repository name:** `my-kbo`
   - **Description:** `KBO 리그 마이팀 라인업 알림 · 경기 요약 · 직관 일지`
   - **Visibility:** ✅ Private 선택
   - **Initialize:** 아무것도 체크하지 않음 (README, .gitignore, license 모두 체크 해제)
3. **Create repository** 클릭

## 2단계: 로컬 프로젝트에 GitHub 연결

터미널에서 아래 명령어를 순서대로 실행하세요.
`YOUR_USERNAME`을 본인의 GitHub 아이디로 바꿔주세요.

```bash
# 프로젝트 폴더로 이동
cd ~/my-kbo

# Git 초기화 (이미 했다면 생략)
git init

# GitHub 원격 저장소 연결
git remote add origin https://github.com/YOUR_USERNAME/my-kbo.git

# 기본 브랜치를 main으로 설정
git branch -M main

# 첫 커밋 & 푸시
git add .
git commit -m "🎉 Initial commit: Expo project setup"
git push -u origin main
```

> ⚠️ 푸시 시 GitHub 로그인을 요청할 수 있습니다.
> Personal Access Token이 필요하면 3단계를 먼저 진행하세요.

## 3단계: GitHub 인증 설정 (Personal Access Token)

GitHub는 2021년부터 비밀번호 대신 토큰을 사용합니다.

1. https://github.com/settings/tokens/new 접속
2. 설정:
   - **Note:** `my-kbo-dev`
   - **Expiration:** 90 days (또는 원하는 기간)
   - **Scopes:** ✅ `repo` 전체 체크
3. **Generate token** 클릭
4. 생성된 토큰을 복사 (다시 볼 수 없으므로 안전한 곳에 저장)
5. 터미널에서 `git push` 시 비밀번호 대신 이 토큰을 입력

```bash
# 토큰을 macOS 키체인에 저장 (한 번만 하면 됨)
git credential-osxkeychain store
# host=github.com
# protocol=https
# username=YOUR_USERNAME
# password=YOUR_TOKEN (여기에 토큰 붙여넣기)
# 빈 줄에서 Enter 두 번
```

또는 GitHub CLI를 사용하면 더 간편합니다:

```bash
brew install gh
gh auth login
# 안내에 따라 브라우저 인증 진행
```

## 4단계: 브랜치 전략 설정

```bash
# develop 브랜치 생성
git checkout -b develop
git push -u origin develop

# 기능 개발 시 feature 브랜치 생성
git checkout -b feature/team-selection
# ... 작업 후 ...
git add .
git commit -m "✨ feat: 팀 선택 화면 구현"
git push -u origin feature/team-selection
# GitHub에서 PR 생성 → develop에 머지
```

### 브랜치 구조

```
main              ← 출시 버전 (App Store 배포)
├── develop       ← 개발 통합 브랜치
│   ├── feature/team-selection
│   ├── feature/scoreboard
│   ├── feature/diary
│   └── fix/push-notification-bug
```

### 커밋 메시지 컨벤션

```
✨ feat:     새 기능 추가
🐛 fix:      버그 수정
♻️ refactor: 리팩토링
💄 style:    UI/스타일 변경
📝 docs:     문서 수정
🔧 chore:    설정, 빌드 관련
🚀 deploy:   배포 관련
```

## 5단계: 제공된 파일 적용

다운로드한 파일들을 프로젝트에 복사하세요:

```bash
cd ~/my-kbo

# 이미 있는 파일은 덮어쓰기
# .gitignore, .env.example, README.md → 프로젝트 루트에
# .github/ 폴더 → 프로젝트 루트에

# 적용 후 커밋
git add .
git commit -m "🔧 chore: GitHub 설정 파일 추가 (.gitignore, CI, templates)"
git push
```

## 포함된 파일 목록

| 파일 | 설명 |
|------|------|
| `.gitignore` | node_modules, .env, 빌드 파일 등 제외 규칙 |
| `.env.example` | 환경변수 템플릿 (실제 값은 .env에) |
| `README.md` | 프로젝트 소개, 설치 방법, 구조 설명 |
| `.github/workflows/ci.yml` | PR/Push 시 자동 lint + 타입 체크 |
| `.github/pull_request_template.md` | PR 작성 템플릿 |
| `.github/ISSUE_TEMPLATE/feature_request.md` | 기능 요청 이슈 템플릿 |
| `.github/ISSUE_TEMPLATE/bug_report.md` | 버그 리포트 이슈 템플릿 |

## 완료 후 확인

- [ ] https://github.com/YOUR_USERNAME/my-kbo 에서 코드가 보이는지 확인
- [ ] README.md가 메인 페이지에 렌더링되는지 확인
- [ ] develop 브랜치가 생성되어 있는지 확인
- [ ] .env 파일이 올라가지 않았는지 확인
