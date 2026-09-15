import type { Interpretation, InterpretationRevision } from '../engine/storyEngine';
import type { Sentence } from '../content/story';

export type InterpretationDraft = {
  id?: string;
  text: string;
  evidenceIds: string[];
  uncertain: string[];
  revision: number;
};

type Props = {
  sentences: Sentence[];
  drafts: [InterpretationDraft, InterpretationDraft];
  saved: Interpretation[];
  revisions: InterpretationRevision[];
  onChange: (index: 0 | 1, draft: InterpretationDraft) => void;
  onSave: (index: 0 | 1) => void;
};

export function InterpretationPanel({
  sentences,
  drafts,
  saved,
  revisions,
  onChange,
  onSave,
}: Props) {
  const evidenceSentences = sentences.filter((sentence) =>
    sentence.sceneIds.includes('SC05') || sentence.sceneIds.includes('SC06'));

  return (
    <section className="section interpretation-section" data-od-id="interpretation" aria-labelledby="interpretation-title">
      <div className="section-heading">
        <div>
          <p className="panel-kicker">과제 E · 결말 다시 보기</p>
          <h2 id="interpretation-title">빈 창틀을 두 가지로 읽어 보세요</h2>
        </div>
        <p className="muted">서로 다른 근거를 사용해 가능한 읽기를 만들고, 아직 말해지지 않은 정보는 미확정으로 남깁니다.</p>
      </div>
      <div className="interpretation-grid">
        {drafts.map((draft, index) => (
          <article className="interpretation-card" key={index}>
            <div className="interpretation-heading">
              <span className="mono">READING 0{index + 1}</span>
              {draft.id && <span className="saved-badge">{draft.id}</span>}
            </div>
            <label className="field-label">
              가능한 읽기
              <textarea
                value={draft.text}
                onChange={(event) => onChange(index as 0 | 1, { ...draft, text: event.target.value })}
                placeholder="서윤의 선택을 어떻게 읽을 수 있을까요?"
                rows={4}
              />
            </label>
            <fieldset>
              <legend>근거 문장</legend>
              <div className="sentence-options">
                {evidenceSentences.map((sentence) => (
                  <label className="check-option" key={sentence.id}>
                    <input
                      type="checkbox"
                      checked={draft.evidenceIds.includes(sentence.id)}
                      onChange={() => {
                        const evidenceIds = draft.evidenceIds.includes(sentence.id)
                          ? draft.evidenceIds.filter((id) => id !== sentence.id)
                          : [...draft.evidenceIds, sentence.id];
                        onChange(index as 0 | 1, { ...draft, evidenceIds });
                      }}
                    />
                    <span className="mono">{sentence.id}</span>
                    <span>{sentence.text}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="field-label">
              미확정 정보
              <input
                value={draft.uncertain.join(', ')}
                onChange={(event) => onChange(index as 0 | 1, {
                  ...draft,
                  uncertain: event.target.value.split(',').map((value) => value.trim()).filter(Boolean),
                })}
                placeholder="예: 누가 창문을 열었는지는 알 수 없다"
              />
            </label>
            <button className="button-primary" onClick={() => onSave(index as 0 | 1)} type="button">
              {draft.id ? '수정 기록하기' : '해석 기록하기'}
            </button>
            {draft.id && <p className="hint">이 해석의 ID는 유지되며 수정 시 이전 내용이 기록됩니다.</p>}
          </article>
        ))}
      </div>
      {saved.length > 0 && (
        <div className="revision-log" aria-live="polite">
          <b>해석 기록</b>
          {saved.map((item) => (
            <p key={item.id}><span className="mono">{item.id}</span> · {item.text}</p>
          ))}
          {revisions.length > 0 && (
            <p className="hint">수정 스냅샷 {revisions.length}개가 보존되어 있습니다.</p>
          )}
        </div>
      )}
    </section>
  );
}
