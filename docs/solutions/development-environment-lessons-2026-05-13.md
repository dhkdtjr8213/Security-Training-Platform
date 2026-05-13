---
title: 피싱 훈련 플랫폼 개발환경 점검 메모
date: 2026-05-13
category: engineering-process
component: local-development
---

# 개발환경 점검 메모

## 배경

사내 모의 피싱 훈련 플랫폼 MVP를 구성하면서 테스트와 프로덕션 빌드는 통과했지만, Windows 로컬 개발환경과 샌드박스 권한 차이 때문에 실행 루프가 여러 번 막혔다. 이 문서는 다음 작업자가 같은 문제를 빠르게 피하도록 남기는 한국어 운영 메모다.

## 확인된 이슈와 대응

- Vitest가 esbuild 설정을 읽는 과정에서 상위 디렉터리 접근이 막힐 수 있다. 이 환경에서는 `npm.cmd run test`를 승인된 권한으로 실행한다.
- Windows 경로 해석 문제를 줄이기 위해 Vitest 설정은 `vitest.config.mjs`에 두고, alias 기준은 `process.cwd()`로 잡는다.
- `next lint`는 Next.js 16에서 제거될 예정이므로 `eslint .`와 `eslint.config.mjs` 기반으로 유지한다.
- DB를 조회하는 App Router 페이지는 `force-dynamic`으로 둔다. 그렇지 않으면 `next build`가 정적 생성 중 Prisma 쿼리를 실행할 수 있다.
- Prisma 검증과 DB 작업에는 `DATABASE_URL`이 필요하다. 환경변수가 없으면 실제 연결 전에 스키마 검증부터 실패한다.
- 로컬 PostgreSQL이 `5432`를 이미 사용할 수 있다. 이 프로젝트의 Docker PostgreSQL은 호스트 `55432`를 컨테이너 `5432`에 매핑한다.
- Docker Desktop 설치만으로는 충분하지 않다. `docker version`에서 Server 섹션이 보여야 Linux engine이 준비된 상태다.
- seed 스크립트는 `.env`를 직접 읽도록 `node --env-file=.env --import tsx prisma/seed.ts`로 실행한다. `tsx prisma/seed.ts`만 실행하면 `SEED_ADMIN_PASSWORD` 같은 값이 비어 실패한다.
- 이 셸 환경에서는 `next dev`가 foreground에서는 정상 Ready 상태에 도달하지만, 백그라운드 실행은 프로세스가 남아 포트를 점유할 수 있다. 문제가 생기면 `netstat -ano | Select-String ':3000'`로 점유 프로세스를 먼저 확인한다.

## 현재 검증 명령

```powershell
docker version
docker compose up -d
npx.cmd prisma db push --skip-generate
npm.cmd run prisma:seed
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

## 다음 작업 전 체크리스트

1. Docker Desktop을 실행하고 `docker version`의 Server 섹션을 확인한다.
2. `docker compose up -d`로 PostgreSQL 컨테이너를 올린다.
3. `.env`의 `DATABASE_URL`이 `postgresql://phishing:phishing@localhost:55432/phishing_training`인지 확인한다.
4. `npx.cmd prisma db push --skip-generate`와 `npm.cmd run prisma:seed`를 실행한다.
5. `npm.cmd run dev -- --hostname 127.0.0.1`로 dev 서버를 띄우고 `/campaigns`가 200으로 응답하는지 확인한다.
