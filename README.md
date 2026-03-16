# ⚾ MY KBO

> KBO 리그 마이팀 라인업 알림 · 경기 요약 · 직관 일지 서비스

## 📋 프로젝트 소개

MY KBO는 KBO 리그 팬을 위한 iOS 앱으로, 응원하는 팀의 선발 라인업 알림, AI 경기 요약, 직관 일지 기록 기능을 제공합니다.

### 핵심 기능

- 🏟️ **마이팀 선택** — KBO 10개 구단 중 응원팀 설정
- 📋 **라인업 알림** — 선발 라인업 공개 시 푸시 알림
- 📊 **경기 요약** — 경기 종료 후 AI 기반 요약 제공
- 📝 **직관 일지** — 사진, 좌석, 먹거리, 감상 기록
- 📈 **직관 통계** — 승률, 구장별/상대별 전적 대시보드

## 🛠 기술 스택

| 구분 | 기술 |
|------|------|
| **Client** | React Native (Expo SDK 52+), TypeScript |
| **State** | Zustand + React Query |
| **Backend** | Node.js, Express, TypeScript |
| **Database** | PostgreSQL + Redis |
| **ORM** | Prisma |
| **AI** | Claude API (Anthropic) |
| **Push** | expo-notifications (APNs/FCM) |
| **Storage** | AWS S3 (사진 업로드) |
| **CI/CD** | EAS Build + GitHub Actions |

## 📁 프로젝트 구조

```
my-kbo/
├── app/                    ← Expo Router (file-based routing)
│   ├── (tabs)/
│   │   ├── index.tsx       ← 홈 (내 팀 경기)
│   │   ├── lineup.tsx      ← 라인업
│   │   ├── diary.tsx       ← 직관 일지
│   │   ├── scores.tsx      ← 전체 스코어
│   │   └── settings.tsx    ← 설정
│   ├── game/[id].tsx       ← 경기 상세 (Deep Link)
│   ├── diary/new.tsx       ← 직관 일지 작성
│   ├── diary/[id].tsx      ← 직관 일지 상세
│   └── diary/stats.tsx     ← 직관 통계
├── src/
│   ├── features/           ← Feature 모듈
│   ├── api/                ← API 클라이언트
│   ├── store/              ← Zustand 상태
│   ├── types/              ← TypeScript 타입
│   └── theme/              ← 스타일 상수
├── server/                 ← Backend
│   ├── src/
│   ├── prisma/
│   └── package.json
└── assets/
```

## 🚀 시작하기

### 사전 요구사항

- macOS + Xcode (iOS 시뮬레이터)
- Node.js 20 LTS (nvm 권장)
- PostgreSQL 16 + Redis
- Expo 계정 (https://expo.dev)

### 설치

```bash
# 1. 레포지토리 클론
git clone https://github.com/YOUR_USERNAME/my-kbo.git
cd my-kbo

# 2. 환경변수 설정
cp .env.example .env
# .env 파일을 열어 값을 채워주세요

# 3. 클라이언트 의존성 설치
npm install

# 4. 백엔드 의존성 설치
cd server
npm install
npx prisma migrate dev
cd ..

# 5. 앱 실행
npx expo start
# i 키를 눌러 iOS 시뮬레이터 실행

# 6. 백엔드 서버 실행 (새 터미널)
cd server
npm run dev
```

## 📅 개발 로드맵

| Phase | 기간 | 내용 |
|-------|------|------|
| 1. 프로젝트 세팅 | 1주 | Expo 초기화, 탭 네비게이션, 팀 선택 UI |
| 2. 백엔드 | 2주 | Express + Prisma, KBO 크롤러 |
| 3. 클라이언트 UI | 2주 | 스코어보드, 라인업, 경기 요약 |
| 4. 직관 일지 | 2주 | 일지 CRUD, 사진 업로드, 통계 |
| 5. 알림 연동 | 1주 | APNs, Claude API 연동 |
| 6. 폴리싱 & 출시 | 2주 | UI 마무리, TestFlight, App Store |

## 🔒 환경변수

`.env.example` 파일을 참고하여 `.env` 파일을 생성하세요. **절대 `.env` 파일을 커밋하지 마세요.**

## 📄 라이선스

Private - All rights reserved.
