# 소설의 카메라 구현 검토

작성일: 2026-09-15

## 완료한 확인

| 확인 층위 | 결과 | 근거 |
|---|---|---|
| 콘텐츠·엔진 | 통과 | `npm test` 8개 통과, 장면·요소·근거·카메라·D 세트 검사 |
| 통합 빌드 | 통과 | `npm run build` 성공 |
| 브라우저 첫 화면 | 통과 | ego-browser에서 `http://127.0.0.1:5187/` 작업대와 접근 가능한 제목·버튼·입력 확인 |
| 과제 A | 통과 | SC06 S010 선택 → 근거 핀 저장 → SC02 왕복 후 S010 핀 표시 |
| 과제 B | 통과 | 선택 요소 하나에 S010 근거 연결 후 원문 분류 저장, 장면 성취 수 1 표시 |
| 과제 C | 통과 | SC06 세 카메라에 각각 설명·근거·공통점·차이점 저장 후 비교 완료 표시 |
| 과제 D | 통과 | D01 오답 피드백 확인 후 해석 차이로 재시도하여 기록 완료 |
| 과제 E | 통과 | 두 해석 저장, 고유 ID 표시, 첫 해석 수정 후 before → after 기록 표시 |
| 이미지 경로 | 통과 | SC01~SC06의 기준·내부·관찰자·상징 WebP 전환에서 실제 이미지 경로와 `naturalWidth=1672`, `naturalHeight=941` 확인 |
| 신규 장면 이미지 | 통과 | SC05·SC06에서 내부·관찰자·상징 카메라를 순서대로 전환하고 각각 WebP 경로와 `1672×941` 자연 해상도 확인 |
| 이미지 실패 복구 | 유지 | 이미지 로드 실패 시 `IMAGE FALLBACK`와 원문 기반 대체 설명을 제공하는 기존 경로 유지 |
| 반응형 | 통과 | 320·360·1280px에서 `scrollWidth = clientWidth` 확인 |
| 키보드 | 통과 | 장면 버튼 포커스 후 Tab으로 다음 장면 버튼 이동 확인 |
| 모션 감소 | 통과 | `prefers-reduced-motion: reduce`에서 gi-pulse `animationName=none` 확인 |
| 업데이트·교사 안내 | 통과 | 상단 팝오버와 교사 질문 팝오버 표시 확인 |
| 공개 Pages | 통과 | [https://wbmaker2.github.io/novel-camera/](https://wbmaker2.github.io/novel-camera/)에서 제목, 첫 화면, `scene-sc01-inner.webp`, `naturalWidth=1672`, `naturalHeight=941` 확인 |
| GitHub 저장소 | 통과 | [https://github.com/WBmaker2/novel-camera](https://github.com/WBmaker2/novel-camera)의 `main` 커밋과 Pages 워크플로 확인 |
| HVC 관리자 등록 | 통과 | 관리자 카드에서 URL·GitHub URL·기존 태그 5개·직접 업로드 썸네일·과목·학년을 재확인 |

## 현재 제한

- 생성 이미지 24개와 원문 요소를 대조해 `CURRICULUM-REVIEW.md`에 내부 검수 결과를 기록했다. 생성 이미지는 교과 근거가 아니라 창작 시각화이며, 독립 교과 검수자 2인의 확인과 교실 수용성 검토는 아직 남아 있다.
- 공개 Pages와 HVC 관리자 등록은 확인했다. HVC 공개 랜딩의 정적 갤러리 동기화는 별도 스킬 범위라 실행하지 않았다.
- A~E의 상세 학생 흐름 측정은 로컬 ego-browser 실행 증거이며, 공개 Pages에서는 첫 화면·이미지 자산·가로 넘침을 별도로 확인했다.

## 재현 주소

[로컬 읽기 작업대](http://127.0.0.1:5187/)

[공개 GitHub Pages 작업대](https://wbmaker2.github.io/novel-camera/) · [GitHub 저장소](https://github.com/WBmaker2/novel-camera) · [HVC 관리자](https://hongs-vibe-coding-lab.vercel.app/admin)
