import { useEffect, useState } from 'react';
import { validateAnnotation } from '../engine/storyEngine';
import type { Annotation } from '../engine/storyEngine';
import type { Element, Scene } from '../content/story';

type Props = {
  scene: Scene;
  selectedSentenceIds: string[];
  annotations: Annotation[];
  onSave: (annotation: Annotation) => void;
  onMessage: (message: string) => void;
};

const kindLabels = {
  direct: '원문',
  inference: '추론',
  creative: '창작',
} as const;

export function AnnotationPanel({
  scene,
  selectedSentenceIds,
  annotations,
  onSave,
  onMessage,
}: Props) {
  const [activeElement, setActiveElement] = useState<Element | null>(null);
  const [kind, setKind] = useState<Annotation['kind']>('direct');
  const [evidenceIds, setEvidenceIds] = useState<string[]>([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!activeElement) return;
    const previous = annotations.find((item) => item.elementId === activeElement.id);
    setKind(previous?.kind ?? activeElement.kind);
    setEvidenceIds(previous?.sentenceIds ?? []);
    setNote(previous?.note ?? '');
  }, [activeElement, annotations]);

  const toggleEvidence = (sentenceId: string) => {
    setEvidenceIds((current) => current.includes(sentenceId)
      ? current.filter((id) => id !== sentenceId)
      : [...current, sentenceId]);
  };

  const save = () => {
    if (!activeElement) return;
    const annotation: Annotation = {
      elementId: activeElement.id,
      kind,
      sentenceIds: kind === 'creative' ? [] : evidenceIds,
      note: note.trim(),
    };
    const error = validateAnnotation(annotation, scene.id);
    if (error) {
      onMessage(error);
      return;
    }
    onSave(annotation);
    onMessage(`${activeElement.label}을(를) ${kindLabels[kind]}으로 저장했습니다.`);
  };

  return (
    <aside className="panel annotation-panel" aria-labelledby="annotation-title">
      <p className="panel-kicker">과제 B · 원문·추론·창작</p>
      <h2 id="annotation-title">요소 하나를 분류하세요</h2>
      <p className="muted">그림의 요소를 고른 뒤, 원문에 연결되는 문장 ID를 확인합니다.</p>
      <div className="elements" role="list">
        {scene.elements.map((element) => {
          const saved = annotations.find((item) => item.elementId === element.id);
          return (
            <button
              className={activeElement?.id === element.id ? 'element active' : 'element'}
              key={element.id}
              onClick={() => setActiveElement(element)}
              type="button"
            >
              <span>{element.label}</span>
              <small>{saved ? `저장됨 · ${kindLabels[saved.kind]}` : '미분류'}</small>
            </button>
          );
        })}
      </div>
      {activeElement && (
        <div className="annotation-editor">
          <div className="editor-heading">
            <b>{activeElement.label}</b>
            <span className="mono">{activeElement.id}</span>
          </div>
          <fieldset>
            <legend>이 요소의 출처</legend>
            {(Object.keys(kindLabels) as Annotation['kind'][]).map((value) => (
              <label className="radio-option" key={value}>
                <input
                  type="radio"
                  name={`annotation-kind-${activeElement.id}`}
                  checked={kind === value}
                  onChange={() => setKind(value)}
                />
                {kindLabels[value]}
              </label>
            ))}
          </fieldset>
          {kind !== 'creative' ? (
            <fieldset>
              <legend>연결할 문장 ID</legend>
              {selectedSentenceIds.length === 0 && (
                <p className="hint">과제 A에서 문장을 먼저 선택하세요.</p>
              )}
              {selectedSentenceIds.map((sentenceId) => (
                <label className="check-option" key={sentenceId}>
                  <input
                    type="checkbox"
                    checked={evidenceIds.includes(sentenceId)}
                    onChange={() => toggleEvidence(sentenceId)}
                  />
                  <span className="mono">{sentenceId}</span>
                </label>
              ))}
            </fieldset>
          ) : (
            <p className="hint">창작 요소는 원문 직접 근거 없이 남깁니다.</p>
          )}
          <label className="field-label">
            분류 이유
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="왜 이렇게 분류했는지 적어 보세요."
              rows={3}
            />
          </label>
          <button className="button-primary" onClick={save} type="button">이 요소 저장</button>
        </div>
      )}
    </aside>
  );
}
