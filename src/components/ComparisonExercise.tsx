import type { ComparisonSet, DChoice } from '../content/story';
import { validateComparisonChoice } from '../engine/storyEngine';

export type ComparisonAnswer = {
  choice: DChoice | '';
  reason: string;
  correct: boolean;
};

type Props = {
  sets: ComparisonSet[];
  answers: Record<string, ComparisonAnswer>;
  onChange: (id: string, answer: ComparisonAnswer) => void;
  onMessage: (message: string) => void;
};

const choiceLabels: Record<DChoice, string> = {
  contradiction: '모순',
  gap: '정보 공백',
  interpretation: '해석 차이',
};

const sourceLabels = {
  original: '원문',
  variant: '비교용 변형',
  'interpretation-card': '가능한 읽기 카드',
} as const;

export function ComparisonExercise({ sets, answers, onChange, onMessage }: Props) {
  const submit = (set: ComparisonSet) => {
    const answer = answers[set.id] ?? { choice: '', reason: '', correct: false };
    if (!answer.choice || !answer.reason.trim()) {
      onMessage(`${set.id}: 분류와 이유를 함께 작성해 주세요.`);
      return;
    }
    const error = validateComparisonChoice(set.id, answer.choice);
    if (error) {
      onChange(set.id, { ...answer, correct: false });
      onMessage(`${set.id}: ${error}`);
      return;
    }
    onChange(set.id, { ...answer, correct: true });
    onMessage(`${set.id}: 분류와 이유를 기록했습니다.`);
  };

  return (
    <section className="section exercise-section" data-od-id="comparison" aria-labelledby="comparison-title">
      <div className="section-heading">
        <div>
          <p className="panel-kicker">과제 D · 모순인가, 공백인가?</p>
          <h2 id="comparison-title">같은 텍스트 안에서 관계를 구분하세요</h2>
        </div>
        <p className="muted">비교용 변형 문장은 원문과 분리해 표시했습니다. 정답을 외우기보다 시간·주어·상태를 다시 읽습니다.</p>
      </div>
      <div className="comparison-list">
        {sets.map((set) => {
          const answer = answers[set.id] ?? { choice: '', reason: '', correct: false };
          return (
            <article className={`comparison-card ${answer.correct ? 'is-correct' : ''}`} key={set.id}>
              <div className="comparison-meta">
                <span className="mono">{set.id}</span>
                <span>{answer.correct ? '기록 완료' : '다시 읽기'}</span>
              </div>
              <div className="sentence-pair">
                {[set.first, set.second].map((item, index) => (
                  <div className="quoted-sentence" key={`${set.id}-${index}`}>
                    <span className="source-label">{sourceLabels[item.source]}</span>
                    {item.sentenceId && <span className="mono">{item.sentenceId}</span>}
                    <p>{item.text}</p>
                  </div>
                ))}
              </div>
              <div className="comparison-controls">
                <label className="field-label">
                  관계 선택
                  <select
                    value={answer.choice}
                    onChange={(event) => onChange(set.id, {
                      ...answer,
                      choice: event.target.value as DChoice,
                      correct: false,
                    })}
                  >
                    <option value="">선택하세요</option>
                    {(Object.keys(choiceLabels) as DChoice[]).map((choice) => (
                      <option value={choice} key={choice}>{choiceLabels[choice]}</option>
                    ))}
                  </select>
                </label>
                <label className="field-label">
                  이유
                  <input
                    value={answer.reason}
                    onChange={(event) => onChange(set.id, { ...answer, reason: event.target.value, correct: false })}
                    placeholder="시간·주어·부정 표현을 근거로 적으세요."
                  />
                </label>
                <button className="button-secondary" onClick={() => submit(set)} type="button">
                  분류 확인
                </button>
              </div>
              {answer.correct && <p className="success-message">이유와 분류를 현재 세션에 기록했습니다.</p>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
