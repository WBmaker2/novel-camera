# 교육용 웹앱 이미지 자산 기록

작성일: 2026-09-15

이번 재개 작업은 문학 해석 활동의 가상 장면을 위한 일반 개념 일러스트 생성이다. 역사 사진·실제 인물·지도·도식·문서·브랜드 자산은 만들지 않았으며, 생성 픽셀은 원문 근거가 아니다.

| 원본/참조 | 새 파일 | 화면·역할 | 판정·상태 | 접근성·롤백 |
|---|---|---|---|---|
| 기존 SC01 기준 PNG | `output/imagegen-originals/scene-sc01-inner.png`, `scene-sc01-observer.png`, `scene-sc01-symbolic.png` → `public/assets/generated/scene-sc01-*.webp` | SC01 내부·관찰자·상징 카메라 | 일반 개념 자산 · 생성·시각 검토 완료 · 교과 검수 대기 | 장면 의미를 과장하지 않는 카메라 설명 alt 사용. `ImageFrame.tsx`에서 해당 키를 지우면 기존 기준 이미지로 복귀 |
| 기존 SC03 기준 PNG | `output/imagegen-originals/scene-sc03-inner.png`, `scene-sc03-observer.png`, `scene-sc03-symbolic.png` → `public/assets/generated/scene-sc03-*.webp` | SC03 내부·관찰자·상징 카메라 | 일반 개념 자산 · 생성·시각 검토 완료 · 교과 검수 대기 | 두 사람의 판단을 확정하지 않는 alt 사용. 키 제거 시 SC03 기준으로 복귀 |
| 기존 SC04 기준 PNG | `output/imagegen-originals/scene-sc04-inner.png`, `scene-sc04-observer.png`, `scene-sc04-symbolic.png` → `public/assets/generated/scene-sc04-*.webp` | SC04 내부·관찰자·상징 카메라 | 일반 개념 자산 · 생성·시각 검토 완료 · 교과 검수 대기 | 빛의 길을 가능한 읽기로만 설명. 키 제거 시 SC04 기준으로 복귀 |
| 없음 · SC05 기준 프롬프트 | `output/imagegen-originals/scene-sc05-base.png` → `public/assets/generated/scene-sc05-base.webp` | SC05 기준 장면 | 일반 개념 자산 · 신규 생성·시각 검토 완료 · 교과 검수 대기 | 손·손잡이·멈춤 중심 alt. 파일/매니페스트 참조를 이전 fallback으로 되돌리면 롤백 |
| SC05 기준 PNG | `output/imagegen-originals/scene-sc05-inner.png`, `scene-sc05-observer.png`, `scene-sc05-symbolic.png` → `public/assets/generated/scene-sc05-*.webp` | SC05 세 카메라 | 일반 개념 자산 · 생성·시각 검토 완료 · 교과 검수 대기 | 기록되지 않은 사건을 확정하지 않는 alt. 카메라 키 제거 시 SC05 기준으로 복귀 |
| 없음 · SC06 기준 프롬프트 | `output/imagegen-originals/scene-sc06-base.png` → `public/assets/generated/scene-sc06-base.webp` | SC06 기준 장면 | 일반 개념 자산 · 신규 생성·시각 검토 완료 · 교과 검수 대기 | 열린 창문·상자·빈 창틀·물자국 alt. 파일/매니페스트 참조를 이전 fallback으로 되돌리면 롤백 |
| SC06 기준 PNG | `output/imagegen-originals/scene-sc06-inner.png`, `scene-sc06-observer.png`, `scene-sc06-symbolic.png` → `public/assets/generated/scene-sc06-*.webp` | SC06 세 카메라 | 일반 개념 자산 · 생성·시각 검토 완료 · 교과 검수 대기 | 행위자를 미확정으로 남기는 alt. 카메라 키 제거 시 SC06 기준으로 복귀 |

생성 원본은 모두 `output/imagegen-originals/`에 보존했고, 앱은 `src/components/ImageFrame.tsx`의 안정적인 파일 매핑과 `public/assets/asset-manifest.json`을 갱신했다. 24개 자산의 매니페스트 상태는 `visual-pass-pending-content-review`이며, 독립 교과 정합성 검토 전에는 원문 근거 또는 유일한 해석으로 사용하지 않는다.
