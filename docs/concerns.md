# Concerns & Open Issues Tracker

마지막 업데이트: 2026-03-27

---

## 🔴 Critical (출시 전 반드시 해결)

### [C-005] @apps-in-toss/web-framework SDK 통합 미완성
- **상태**: ✅ Resolved (2026-03-27)
- **해결**: `granite.config.ts`를 `defineConfig`로 전환, `appName`/`web`/`permissions` 필드 추가

---

## 🟡 Important (출시 전 해결 권장)

### [C-006] "구독" 워딩 심사 리스크
- **발생**: appintoss-nongame-launch-checklist 점검 중
- **내용**: 앱인토스 규칙 "실제 구독이 아닌데 '구독' 표현 금지"에 걸릴 수 있음.
  - "월 구독 가격" → "월 이용료" ✅
  - "구독을 취소했어요" → "무료체험을 취소했어요" ✅
  - "구독이 이어져요" → "유료 이용이 시작돼요" ✅
- **상태**: ✅ Resolved (2026-03-27)

### [C-001] DecisionPage 절약 금액 테스트 미완성
- **상태**: ✅ Resolved (2026-03-27)
- **해결**: mockMutate가 onSuccess를 즉시 호출하도록 수정 → 4개 테스트 모두 통과

---

## 🟠 Pending Confirmation (외부 확인 필요)

### [C-002] Smart Message 개인 개발자 계정 사용 가능 여부
- **발생**: 기획 단계
- **내용**: 앱인토스 Smart Message API를 개인 개발자 계정으로 사용 가능한지 미확인. Task 10 (푸시 알림) 전체가 이 확인에 달려 있음.
- **필요한 것**: 강사님께 확인
- **상태**: 🔴 Open

### [C-003] 토스 OAuth2 로그인 개인 계정 승인 여부
- **발생**: 기획 단계
- **내용**: 현재 익명 UUID로 구현했지만, 토스 로그인이 가능하면 더 나은 UX (기기 변경 시 데이터 유지). 사업자 등록 없이 개인 계정으로 가능한지 미확인.
- **필요한 것**: 강사님께 확인
- **상태**: 🔴 Open

### [C-004] Smart Message API 실제 엔드포인트/파라미터 미확인
- **발생**: Task 10 작성 중
- **내용**: Edge Function에 TODO 주석으로 표시됨. 실제 API 스펙이 다를 수 있음.
- **필요한 것**: 앱인토스 공식 문서 확인 또는 강사님 문서 제공
- **상태**: 🔴 Open

---

## 🟢 Resolved

### [C-001] DecisionPage 테스트 ✅
- 2026-03-27 해결: mockMutate onSuccess 즉시 호출 → 4개 테스트 통과

### [C-005] SDK 통합 미완성 ✅
- 2026-03-27 해결: `granite.config.ts`를 `defineConfig` 기반으로 전환

### [C-006] "구독" 워딩 심사 리스크 ✅
- 2026-03-27 해결: 모든 "구독" 표현을 "무료체험" / "이용료" / "유료 이용"으로 교체

---

## 업데이트 방법

새 concern 발견 시:
1. 이 파일에 `[C-XXX]` 항목 추가
2. 해결 시 🔴 Open → ✅ Resolved로 변경 후 🟢 섹션으로 이동
