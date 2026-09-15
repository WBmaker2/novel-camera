import { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnnotationPanel } from './components/AnnotationPanel';
import { CameraPanel, type CameraDraft, type CameraDraftMap } from './components/CameraPanel';
import { ComparisonExercise, type ComparisonAnswer } from './components/ComparisonExercise';
import { InterpretationPanel, type InterpretationDraft } from './components/InterpretationPanel';
import { UpdatesButton } from './components/UpdatesButton';
import { comparisonSets, scenes, sentences, story, type CameraId, type DChoice } from './content/story';
import {
  createSession,
  editInterpretation,
  newInterpretation,
  validateCameraAssignment,
  validateCameraComparison,
  validateInterpretation,
  validateInterpretationPair,
} from './engine/storyEngine';
import type { Annotation, CameraWriting, Interpretation, InterpretationRevision, SessionState } from './engine/storyEngine';
import './styles.css';

type PinMap = Record<string, string[]>;
type CameraMap = Record<string, CameraDraftMap>;

const cameraIds: CameraId[] = ['inner', 'observer', 'symbolic'];

const emptyCameraDraft = (): CameraDraft => ({
  text: '',
  evidenceIds: [],
  common: '',
  difference: '',
});

const emptyInterpretation = (): InterpretationDraft => ({
  text: '',
  evidenceIds: [],
  uncertain: [],
  revision: 0,
});

const emptyComparisonAnswer = (): ComparisonAnswer => ({
  choice: '' as DChoice | '',
  reason: '',
  correct: false,
});

function App() {
  const [sceneId, setSceneId] = useState('SC01');
  const [cameraId, setCameraId] = useState<CameraId>('inner');
  const [selectedSentenceIds, setSelectedSentenceIds] = useState<string[]>([]);
  const [pins, setPins] = useState<PinMap>({});
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [cameraDrafts, setCameraDrafts] = useState<CameraMap>({});
  const [cameraDone, setCameraDone] = useState<Record<string, boolean>>({});
  const [comparisonAnswers, setComparisonAnswers] = useState<Record<string, ComparisonAnswer>>({});
  const [interpretationDrafts, setInterpretationDrafts] = useState<[InterpretationDraft, InterpretationDraft]>([
    emptyInterpretation(),
    emptyInterpretation(),
  ]);
  const [interpretations, setInterpretations] = useState<Interpretation[]>([]);
  const [interpretationRevisions, setInterpretationRevisions] = useState<InterpretationRevision[]>([]);
  const [message, setMessage] = useState('문장이나 요소를 선택해 탐구를 시작해 보세요.');
  const [largeText, setLargeText] = useState(false);
  const [fullStory, setFullStory] = useState(false);
  const [teacherGuide, setTeacherGuide] = useState(false);

  const scene = useMemo(() => scenes.find((item) => item.id === sceneId) ?? scenes[0], [sceneId]);
  const currentSentences = sentences.filter((sentence) => scene.sentenceIds.includes(sentence.id));
  const pinKey = `${sceneId}:${cameraId}`;
  const currentCameraDrafts = useMemo(() => cameraDrafts[sceneId] ?? {}, [cameraDrafts, sceneId]);
  const currentPins = pins[pinKey] ?? [];
  const annotatedSceneIds = new Set(annotations.map((item) => item.elementId.split('-')[0]));
  const comparisonCount = Object.values(comparisonAnswers).filter((answer) => answer.correct).length;

  const selectScene = (nextSceneId: string) => {
    setSceneId(nextSceneId);
    setCameraId('inner');
    setSelectedSentenceIds([]);
    setMessage(`${scenes.find((item) => item.id === nextSceneId)?.label ?? '장면'}으로 이동했습니다. 저장한 기록은 유지됩니다.`);
  };

  const toggleSentence = (sentenceId: string) => {
    setSelectedSentenceIds((current) => current.includes(sentenceId)
      ? current.filter((id) => id !== sentenceId)
      : [...current, sentenceId]);
  };

  const savePin = () => {
    const error = validateCameraAssignment(sceneId, cameraId, selectedSentenceIds);
    if (error) {
      setMessage(error);
      return;
    }
    setPins((current) => ({ ...current, [pinKey]: [...selectedSentenceIds] }));
    setMessage(`${cameraId} 카메라에 ${selectedSentenceIds.join(', ')} 근거 핀을 저장했습니다.`);
  };

  const saveAnnotation = (annotation: Annotation) => {
    setAnnotations((current) => [
      ...current.filter((item) => item.elementId !== annotation.elementId),
      annotation,
    ]);
  };

  const saveCameraDraft = (draftCameraId: CameraId, draft: CameraDraft) => {
    if (!draft.text.trim()) {
      setMessage('카메라가 무엇을 강조하는지 먼저 작성해 주세요.');
      return;
    }
    const error = validateCameraAssignment(sceneId, draftCameraId, draft.evidenceIds);
    if (error) {
      setMessage(error);
      return;
    }
    setCameraDrafts((current) => ({
      ...current,
      [sceneId]: {
        ...current[sceneId],
        [draftCameraId]: { ...draft, text: draft.text.trim() },
      },
    }));
    setMessage(`${draftCameraId} 카메라의 설명과 근거를 저장했습니다.`);
  };

  const completeCameraComparison = () => {
    const drafts = cameraDrafts[sceneId] ?? {};
    const engineDrafts = cameraIds.reduce((result, id) => {
      const draft = drafts[id];
      if (draft) result[id] = { text: draft.text, evidenceIds: draft.evidenceIds };
      return result;
    }, {} as Partial<Record<CameraId, CameraWriting>>);
    const engineError = validateCameraComparison(sceneId, engineDrafts);
    const missingComparisonText = cameraIds.some((id) => !drafts[id]?.common.trim() || !drafts[id]?.difference.trim());
    if (engineError || missingComparisonText) {
      setMessage(engineError ?? '세 카메라의 공통점과 차이점을 모두 작성해 주세요.');
      return;
    }
    setCameraDone((current) => ({ ...current, [sceneId]: true }));
    setMessage('세 카메라 비교를 기록했습니다. 같은 근거에서 시야의 차이를 설명했습니다.');
  };

  const changeInterpretation = (index: 0 | 1, draft: InterpretationDraft) => {
    setInterpretationDrafts((current) => current.map((item, itemIndex) => itemIndex === index ? draft : item) as [InterpretationDraft, InterpretationDraft]);
  };

  const saveInterpretation = (index: 0 | 1) => {
    const draft = interpretationDrafts[index];
    if (!draft.text.trim() || !draft.evidenceIds.length || !draft.uncertain.length) {
      setMessage('해석·근거 문장·미확정 정보를 모두 작성해 주세요.');
      return;
    }
    if (draft.id) {
      const engineState: SessionState = {
        ...createSession('SC06'),
        interpretations,
        interpretationRevisions,
        revisionCount: interpretationRevisions.length,
      };
      const nextState = editInterpretation(engineState, draft.id, {
        text: draft.text.trim(),
        evidenceIds: draft.evidenceIds,
        uncertain: draft.uncertain,
      });
      if (nextState.interpretations === interpretations) {
        setMessage('해석을 수정하지 못했습니다. 근거와 미확정 정보를 다시 확인해 주세요.');
        return;
      }
      const updated = nextState.interpretations.find((item) => item.id === draft.id)!;
      setInterpretations(nextState.interpretations);
      setInterpretationRevisions(nextState.interpretationRevisions);
      changeInterpretation(index, { ...draft, revision: updated.revision });
      setMessage(`${updated.id}의 수정 이력을 저장했습니다.`);
      return;
    }
    const created = newInterpretation(draft.text.trim(), draft.evidenceIds, draft.uncertain);
    const error = validateInterpretation(created, 'SC06');
    if (error) {
      setMessage(error);
      return;
    }
    setInterpretations((current) => [...current, created]);
    changeInterpretation(index, { ...draft, id: created.id });
    setMessage(`해석 ${index + 1}을(를) ${created.id}로 기록했습니다.`);
  };

  const completeInterpretations = () => {
    const error = validateInterpretationPair(interpretations, 'SC06');
    if (error) {
      setMessage(error);
      return;
    }
    setMessage('서로 다른 두 해석과 미확정 정보를 기록했습니다.');
  };

  const updateComparison = (id: string, answer: ComparisonAnswer) => {
    setComparisonAnswers((current) => ({ ...current, [id]: answer }));
  };

  return (
    <div className={largeText ? 'app large-text' : 'app'}>
      <header className="topnav">
        <div className="topnav-inner">
          <a className="brand" href="#top" aria-label="소설의 카메라 처음으로 이동">
            소설의 카메라 <span>읽기 작업대</span>
          </a>
          <nav className="top-actions" aria-label="도구">
            <button type="button" onClick={() => setLargeText((value) => !value)}>글자 {largeText ? '작게' : '크게'}</button>
            <button type="button" onClick={() => setTeacherGuide((value) => !value)} aria-expanded={teacherGuide}>교사 안내</button>
            <UpdatesButton />
          </nav>
        </div>
      </header>

      {teacherGuide && (
        <aside className="teacher-guide" role="note">
          <b>한 차시 질문</b>
          <p>어떤 문장이 이 요소를 보여 주나요?</p>
          <p>말하지 않은 것과 반대로 말한 것은 어떻게 다른가요?</p>
          <p>같은 근거로 다른 결말을 읽을 수 있나요?</p>
        </aside>
      )}

      <main id="top">
        <section className="section intro" data-od-id="hero">
          <div className="intro-copy">
            <p className="eyebrow">TEXT · VIEW · READING</p>
            <h1>그림에서 본 것 중,<br />원문이 실제로 말한 것은?</h1>
            <p className="lead">「창문에 남은 별빛」을 여섯 장면과 세 카메라로 다시 읽어 보세요. 그림은 하나의 정답이 아니라 근거를 살피는 출발점입니다.</p>
            <div className="intro-actions">
              <button className="button-secondary" type="button" onClick={() => setFullStory((value) => !value)}>
                {fullStory ? '이야기 전문 접기' : '이야기 전문 보기'}
              </button>
              <span className="story-meta">{story.version} · {story.rights}</span>
            </div>
          </div>
          {fullStory && (
            <div className="full-story" aria-label="이야기 전문">
              {sentences.map((sentence) => (
                <p key={sentence.id}><span className="mono">{sentence.id}</span>{sentence.text}<small>{sentence.timeHint}</small></p>
              ))}
            </div>
          )}
        </section>

        <section className="section scene-nav-section" data-od-id="scenes" aria-labelledby="scene-nav-title">
          <div className="section-heading compact-heading">
            <div>
              <p className="panel-kicker">장면 순서</p>
              <h2 id="scene-nav-title">여섯 장면을 오가며 근거를 모으세요</h2>
            </div>
            <span className="muted">현재 {scene.id} · {scene.paragraph}</span>
          </div>
          <nav className="scenes" aria-label="장면 선택">
            {scenes.map((item, index) => (
              <button className={item.id === sceneId ? 'scene-button active' : 'scene-button'} key={item.id} onClick={() => selectScene(item.id)} type="button">
                <span className="scene-number mono">0{index + 1}</span>
                <span>{item.label}</span>
                {cameraDone[item.id] && <small>카메라 비교 완료</small>}
              </button>
            ))}
          </nav>
        </section>

        <section className="section workbench" data-od-id="workbench" aria-label="현재 장면 작업대">
          <aside className="panel source-panel" aria-labelledby="source-title">
            <p className="panel-kicker">과제 A · 문장에 카메라 놓기</p>
            <h2 id="source-title">{scene.label}</h2>
            <p className="muted">장면을 설명하는 문장에 체크하고, 현재 카메라의 근거 핀으로 저장하세요.</p>
            <div className="source-sentences">
              {currentSentences.map((sentence) => (
                <label className="sentence-option" key={sentence.id}>
                  <input type="checkbox" checked={selectedSentenceIds.includes(sentence.id)} onChange={() => toggleSentence(sentence.id)} />
                  <span>
                    <span className="mono sentence-id">{sentence.id}</span>
                    {sentence.text}
                    <small>{sentence.timeHint}</small>
                  </span>
                </label>
              ))}
            </div>
            <button className={selectedSentenceIds.length ? 'button-primary gi-pulse' : 'button-primary'} disabled={!selectedSentenceIds.length} onClick={savePin} type="button">
              근거 핀 저장
            </button>
            <p className="hint">장면을 바꿔도 저장한 핀과 분류는 현재 세션에 남습니다.</p>
          </aside>

          <CameraPanel
            scene={scene}
            cameraId={cameraId}
            drafts={currentCameraDrafts}
            pinnedSentenceIds={currentPins}
            onCameraChange={setCameraId}
            onSave={saveCameraDraft}
            onComplete={completeCameraComparison}
            completionMessage={cameraDone[sceneId] ? '이 장면의 세 카메라 비교가 완료되었습니다.' : undefined}
          />

          <AnnotationPanel
            scene={scene}
            selectedSentenceIds={selectedSentenceIds}
            annotations={annotations.filter((item) => item.elementId.startsWith(`${scene.id}-`))}
            onSave={saveAnnotation}
            onMessage={setMessage}
          />
        </section>

        <section className="section feedback-section" data-od-id="feedback" aria-live="polite">
          <div className="feedback-banner">
            <span className="mono">READING NOTE</span>
            <p>{message}</p>
          </div>
          <div className="progress-line">
            <span>근거를 연결한 장면 {annotatedSceneIds.size} / 6</span>
            <span>카메라 비교 {Object.values(cameraDone).filter(Boolean).length} / 6</span>
            <span>공백·모순·해석 차이 {comparisonCount} / 6</span>
          </div>
        </section>

        <ComparisonExercise
          sets={comparisonSets}
          answers={comparisonAnswers}
          onChange={updateComparison}
          onMessage={setMessage}
        />

        <InterpretationPanel
          sentences={sentences}
          drafts={interpretationDrafts}
          saved={interpretations}
          revisions={interpretationRevisions}
          onChange={changeInterpretation}
          onSave={saveInterpretation}
        />
        <section className="section completion-section" data-od-id="completion">
          <div>
            <p className="panel-kicker">성취 증거</p>
            <h2>읽기의 흔적을 확인하세요</h2>
            <p className="muted">형식이 갖춰진 기록을 보여 주며 자유 서술을 하나의 점수로 환산하지 않습니다.</p>
          </div>
          <div className="evidence-summary">
            <div><span className="mono">A / B</span><b>{annotatedSceneIds.size} 장면</b><small>문장·요소 근거 연결</small></div>
            <div><span className="mono">C</span><b>{Object.values(cameraDone).filter(Boolean).length} 비교</b><small>세 카메라의 공통·차이</small></div>
            <div><span className="mono">D</span><b>{comparisonCount} 분류</b><small>이유와 재읽기 기록</small></div>
            <div><span className="mono">E</span><b>{interpretations.length} 해석</b><small>미확정 정보 포함</small></div>
          </div>
          <button className="button-primary" type="button" onClick={completeInterpretations}>두 결말 해석 확인</button>
        </section>

        <section className="section session-section" data-od-id="log" aria-labelledby="session-title">
          <div className="section-heading compact-heading">
            <div>
              <p className="panel-kicker">현재 세션 기록</p>
              <h2 id="session-title">수정한 생각을 다시 볼 수 있습니다</h2>
            </div>
            <span className="muted">새로고침하면 사라집니다.</span>
          </div>
          {interpretationRevisions.length > 0 ? (
            <div className="revision-list">
              {interpretationRevisions.map((revision) => (
                <p key={`${revision.id}-${revision.after.revision}`}><span className="mono">{revision.id}</span> · {revision.before.text} → {revision.after.text}</p>
              ))}
            </div>
          ) : (
            <p className="hint">아직 해석 수정 기록이 없습니다. 처음 기록한 뒤 문장을 바꾸어 보세요.</p>
          )}
        </section>
      </main>

      <footer className="pagefoot">{story.version} · {story.rights} · 런타임 AI 채점과 VoiceOver 구현·검증 제외</footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
