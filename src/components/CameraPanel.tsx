import { useEffect, useState } from 'react';
import type { CameraId, Scene } from '../content/story';
import { ImageFrame } from './ImageFrame';

export type CameraDraft = {
  text: string;
  evidenceIds: string[];
  common: string;
  difference: string;
};

export type CameraDraftMap = Partial<Record<CameraId, CameraDraft>>;

type Props = {
  scene: Scene;
  cameraId: CameraId;
  drafts: CameraDraftMap;
  pinnedSentenceIds: string[];
  onCameraChange: (cameraId: CameraId) => void;
  onSave: (cameraId: CameraId, draft: CameraDraft) => void;
  onComplete: () => void;
  completionMessage?: string;
};

const emptyDraft: CameraDraft = {
  text: '',
  evidenceIds: [],
  common: '',
  difference: '',
};

export function CameraPanel({
  scene,
  cameraId,
  drafts,
  pinnedSentenceIds,
  onCameraChange,
  onSave,
  onComplete,
  completionMessage,
}: Props) {
  const [draft, setDraft] = useState<CameraDraft>(drafts[cameraId] ?? emptyDraft);
  const camera = scene.cameras.find((item) => item.id === cameraId)!;

  useEffect(() => {
    setDraft(drafts[cameraId] ?? emptyDraft);
  }, [cameraId, drafts]);

  const toggleEvidence = (sentenceId: string) => {
    setDraft((current) => ({
      ...current,
      evidenceIds: current.evidenceIds.includes(sentenceId)
        ? current.evidenceIds.filter((id) => id !== sentenceId)
        : [...current.evidenceIds, sentenceId],
    }));
  };

  return (
    <section className="panel visual-panel" aria-labelledby="camera-title">
      <div className="camera-tabs" role="tablist" aria-label="카메라 선택">
        {scene.cameras.map((item) => (
          <button
            className={cameraId === item.id ? 'selected' : ''}
            key={item.id}
            onClick={() => onCameraChange(item.id)}
            role="tab"
            aria-selected={cameraId === item.id}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>
      <ImageFrame scene={scene} cameraId={cameraId} />
      <div className="camera-heading">
        <div>
          <p className="panel-kicker">현재 시점</p>
          <h2 id="camera-title">{camera.label}</h2>
        </div>
        <span className="camera-count mono">보임 {camera.visible.length} · 생략 {camera.omitted.length}</span>
      </div>
      <p className="muted">{camera.note} 시점이 바뀌어도 장면의 사건과 문장 ID는 유지됩니다.</p>
      <div className="pin-strip" aria-live="polite">
        {pinnedSentenceIds.length > 0 ? (
          pinnedSentenceIds.map((id) => <span className="pin-label" key={id}>근거 핀 · {id}</span>)
        ) : (
          <span className="hint">아직 저장한 근거 핀이 없습니다.</span>
        )}
      </div>
      <div className="camera-editor">
        <label className="field-label">
          이 카메라가 보여 주는 방식
          <textarea
            value={draft.text}
            onChange={(event) => setDraft({ ...draft, text: event.target.value })}
            placeholder="시야에 들어온 대상과 생략한 대상을 설명하세요."
            rows={3}
          />
        </label>
        <fieldset>
          <legend>카메라 근거 문장</legend>
          <div className="sentence-options">
            {scene.sentenceIds.map((sentenceId) => (
              <label className="check-option" key={sentenceId}>
                <input
                  type="checkbox"
                  checked={draft.evidenceIds.includes(sentenceId)}
                  onChange={() => toggleEvidence(sentenceId)}
                />
                <span className="mono">{sentenceId}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="comparison-fields">
          <label className="field-label">
            세 카메라의 공통점
            <input
              value={draft.common}
              onChange={(event) => setDraft({ ...draft, common: event.target.value })}
              placeholder="공유하는 원문 근거"
            />
          </label>
          <label className="field-label">
            이 카메라의 차이점
            <input
              value={draft.difference}
              onChange={(event) => setDraft({ ...draft, difference: event.target.value })}
              placeholder="강조하거나 생략한 대상"
            />
          </label>
        </div>
        <div className="button-row">
          <button
            className="button-primary"
            onClick={() => onSave(cameraId, draft)}
            type="button"
          >
            이 카메라 기록
          </button>
          <button className="button-secondary" onClick={onComplete} type="button">
            세 카메라 비교 확인
          </button>
        </div>
        {completionMessage && <p className="feedback" aria-live="polite">{completionMessage}</p>}
      </div>
    </section>
  );
}
