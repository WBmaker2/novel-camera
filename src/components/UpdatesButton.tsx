import { useState } from 'react';

export function UpdatesButton() {
  const [open, setOpen] = useState(false);
  return (
    <div className="updates-wrap">
      <button
        className="updates"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="updates-popover"
        type="button"
      >
        업데이트 내역
      </button>
      {open && (
        <div className="popover" id="updates-popover" role="status">
          <b>v1.1 · 2026.09.15</b>
          <p>장면별 근거 연결과 다섯 과제를 작업대에 연결했습니다.</p>
          <p>이미지 대체 설명, 세션 기록, 모바일 읽기 흐름을 보완했습니다.</p>
          <small>직접 창작 원문 · 교과 검수 전</small>
        </div>
      )}
    </div>
  );
}
