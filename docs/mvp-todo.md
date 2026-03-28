# MVP Todo List

무료체험 해지 알림 — MVP 출시 진행 현황
마지막 업데이트: 2026-03-28

---

## 진행 상태 범례
- ✅ 완료
- ⏳ 대기 중 (외부 의존)
- 🔲 예정

---

## 1. UI / 코드 구현

- [x] ✅ IntroPage — 첫 방문 감지 (localStorage), 헤드라인/서브카피/CTA
- [x] ✅ ListPage — 리스트 헤더, value prop subtitle, 빈 상태
- [x] ✅ SubscriptionCard — D-day pill, 결정 버튼, 결과 모달
- [x] ✅ RegisterPage — 서비스 등록 폼
- [x] ✅ DecisionPage — 결정 화면 (모달로 대체)
- [x] ✅ 배경색 통일 (bg-gray-50 전체)
- [x] ✅ Supabase 연동 (DB + RLS)

---

## 2. 브랜딩 / 앱 설정

- [x] ✅ 앱 이름 결정: 무료체험 해지 알림 / Trial Reminder
- [x] ✅ 앱 설명 결정: 3일 전에 알림 받고 돈 아끼기
- [x] ✅ 브랜드 컬러 결정: #E55A1C (오렌지)
- [x] ✅ granite.config.ts 설정 (appName, displayName, primaryColor)
- [x] ✅ index.html 메타태그 (title, og:title, description)

---

## 3. 앱인토스 콘솔 등록

- [x] ✅ 앱 심사 제출
- [x] ✅ 카테고리 선택: 편의 > 구독·렌탈 (메인) + 일상 > 자기계발 (서브)
- [x] ✅ 가로형 썸네일 제작 (1932x828, 오렌지 배경)
- [ ] 🔲 스크린샷 등록 (앱 화면 캡처해서 콘솔에 업로드)
- [ ] ⏳ 앱 심사 통과 대기

---

## 4. 기능성 푸시 알림

- [x] ✅ 기능성 메시지 작성
  - 제목: 종료 3일 전
  - 내용: 무료체험을 계속할지 해지할지 선택할 때에요.
  - 템플릿 코드: trial-reminder-trial-end-3days
- [x] ✅ 스마트 발송 콘솔 캠페인 생성 + 검토 요청 제출
- [ ] ⏳ 메시지 검토 통과 대기 (영업일 2~3일)
- [ ] 🔲 Day 0 알림 메시지 작성 (당일 종료 알림)

---

## 5. 사업자 등록 + 토스 로그인

- [ ] 🔲 사업자 등록 진행
- [ ] 🔲 mTLS 인증서 발급 (콘솔 > 개발 > mTLS 인증서)
- [ ] 🔲 토스 로그인 구현 (appLogin → authorizationCode → 서버 토큰 교환 → userKey 저장)
- [ ] 🔲 콘솔 callback URL 등록 (UNLINK, WITHDRAWAL_TERMS, WITHDRAWAL_TOSS)

---

## 6. 푸시 스케줄러 (백엔드)

- [ ] 🔲 매일 자정 D-3 체크 스케줄러 구현
- [ ] 🔲 sendMessage API 연동 (X-Toss-User-Key + templateSetCode)
- [ ] 🔲 Day 0 알림 스케줄러 구현

---

## 7. 출시 전 최종 검수

- [ ] 🔲 `/appintoss-nongame-launch-checklist` 11단계 통과
- [ ] 🔲 harness-validate 규칙 위반 스캔
- [ ] 🔲 최종 앱 출시 제출

---

## 현재 병목

| 항목 | 의존 | 예상 해소 시점 |
|------|------|--------------|
| 앱 심사 통과 | 토스팀 검토 | 영업일 3~5일 |
| 메시지 검토 통과 | 토스팀 검토 | 영업일 2~3일 |
| 토스 로그인 구현 | 사업자 등록 완료 | 사업자 등록 후 |
| 푸시 스케줄러 | 토스 로그인 + userKey | 사업자 등록 후 |
