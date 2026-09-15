import { comparisonSets, CameraId, Kind, sceneById, scenes, sentences, Element } from '../content/story';

export type Annotation = { elementId: string; kind: Kind; sentenceIds: string[]; note: string };
export type Interpretation = { id: string; text: string; evidenceIds: string[]; uncertain: string[]; revision: number };
export type InterpretationRevision = { id: string; before: Interpretation; after: Interpretation };
export type CameraWriting = { text: string; evidenceIds: string[] };
export type SessionState = {
  sceneId: string; cameraId: CameraId; selectedSentenceIds: string[]; annotations: Annotation[];
  cameraWritings: Record<string, Partial<Record<CameraId, CameraWriting>>>; interpretations: Interpretation[];
  interpretationRevisions: InterpretationRevision[]; revisionCount: number;
};

const validKinds: Kind[] = ['direct', 'inference', 'creative'];
const validCameraIds: CameraId[] = ['inner', 'observer', 'symbolic'];

export const validateContent = (): string[] => {
  const errors: string[] = [];
  const sentenceIds = new Set<string>();
  for (const sentence of sentences) {
    if (sentenceIds.has(sentence.id)) errors.push('문장 ID 중복: ' + sentence.id);
    sentenceIds.add(sentence.id);
    if (!sentence.text.trim()) errors.push('문장 누락: ' + sentence.id);
    for (const sceneId of sentence.sceneIds) {
      const target = sceneById(sceneId);
      if (!target) errors.push('장면 없음: ' + sceneId);
      else if (!target.sentenceIds.includes(sentence.id)) errors.push('장면 문장 연결 누락: ' + sentence.id);
    }
  }
  const elementIds = new Set<string>();
  for (const target of scenes) {
    if (target.elements.length < 8) errors.push('요소 부족: ' + target.id);
    for (const sentenceId of target.sentenceIds) if (!sentenceIds.has(sentenceId)) errors.push('장면의 고아 문장: ' + target.id + '/' + sentenceId);
    for (const item of target.elements) {
      if (elementIds.has(item.id)) errors.push('요소 ID 중복: ' + item.id);
      elementIds.add(item.id);
      if (item.kind === 'creative' && item.evidenceIds.length > 0) errors.push('창작 근거 금지: ' + item.id);
      if (item.kind !== 'creative' && item.evidenceIds.length === 0) errors.push('근거 누락: ' + item.id);
      for (const evidenceId of item.evidenceIds) {
        if (!sentenceIds.has(evidenceId)) errors.push('근거 없음: ' + item.id + '/' + evidenceId);
        if (!target.sentenceIds.includes(evidenceId)) errors.push('장면 밖 근거: ' + item.id + '/' + evidenceId);
      }
    }
    const localIds = new Set(target.elements.map((item) => item.id));
    for (const camera of target.cameras) {
      const all = [...camera.visible, ...camera.omitted];
      if (all.length !== localIds.size || new Set(all).size !== localIds.size || all.some((id) => !localIds.has(id))) errors.push('카메라 범위 오류: ' + target.id + '/' + camera.id);
      if (camera.visible.length === 0 || camera.omitted.length === 0) errors.push('카메라 시야 부족: ' + target.id + '/' + camera.id);
    }
    if (new Set(target.cameras.map((camera) => camera.visible.join('|'))).size !== 3) errors.push('카메라 차이 없음: ' + target.id);
  }
  return errors;
};

export const validateAnnotation = (annotation: Annotation, sceneId: string): string | null => {
  const target = sceneById(sceneId);
  if (!target) return '장면을 찾을 수 없습니다.';
  const item = target.elements.find((element) => element.id === annotation.elementId);
  if (!item) return '요소를 찾을 수 없습니다.';
  if (!validKinds.includes(annotation.kind) || item.kind !== annotation.kind) return '이 요소의 분류를 다시 읽어 보세요.';
  if (annotation.sentenceIds.some((id) => !target.sentenceIds.includes(id))) return '현재 장면의 문장 ID를 선택해 주세요.';
  if (annotation.kind === 'creative') return annotation.sentenceIds.length ? '창작 요소에는 직접 근거 ID를 붙이지 않습니다.' : null;
  if (!annotation.sentenceIds.length) return '근거 문장을 하나 이상 선택해 주세요.';
  if (!annotation.sentenceIds.some((id) => item.evidenceIds.includes(id))) return '이 요소의 근거 문장을 선택해 주세요.';
  return null;
};

export const createSession = (sceneId = 'SC01'): SessionState => ({
  sceneId, cameraId: 'inner', selectedSentenceIds: [], annotations: [], cameraWritings: {},
  interpretations: [], interpretationRevisions: [], revisionCount: 0,
});

export const selectScene = (state: SessionState, sceneId: string): SessionState => {
  if (!sceneById(sceneId)) return state;
  return { ...state, sceneId, cameraId: 'inner', selectedSentenceIds: [] };
};

export const selectCamera = (state: SessionState, cameraId: CameraId): SessionState => {
  const camera = sceneById(state.sceneId)?.cameras.find((item) => item.id === cameraId);
  return camera ? { ...state, cameraId } : state;
};

export const validateCameraAssignment = (sceneId: string, cameraId: CameraId, sentenceIds: string[]): string | null => {
  const target = sceneById(sceneId);
  if (!target) return '장면을 찾을 수 없습니다.';
  if (!validCameraIds.includes(cameraId) || !target.cameras.some((camera) => camera.id === cameraId)) return '장면의 카메라를 선택해 주세요.';
  if (!sentenceIds.length || sentenceIds.some((id) => !target.sentenceIds.includes(id))) return '카메라에는 현재 장면의 문장 근거가 필요합니다.';
  return null;
};

export const validateCameraComparison = (sceneId: string, writings: Partial<Record<CameraId, CameraWriting>>): string | null => {
  const target = sceneById(sceneId);
  if (!target) return '장면을 찾을 수 없습니다.';
  for (const cameraId of validCameraIds) {
    const writing = writings[cameraId];
    if (!writing?.text.trim()) return '세 카메라의 설명을 모두 작성해 주세요.';
    if (!writing.evidenceIds.length || writing.evidenceIds.some((id) => !target.sentenceIds.includes(id))) return '각 카메라에 현재 장면의 유효한 근거를 연결해 주세요.';
  }
  return null;
};

export const validateComparisonChoice = (setId: string, choice: string): string | null => {
  const set = comparisonSets.find((item) => item.id === setId);
  if (!set) return '비교 세트를 찾을 수 없습니다.';
  if (!['contradiction', 'gap', 'interpretation'].includes(choice)) return '모순·공백·해석 차이 중 하나를 선택해 주세요.';
  return choice === set.expected ? null : '문장 쌍을 다시 읽어 보세요. 같은 사실이 충돌하는지, 정보가 비어 있는지 구분해 주세요.';
};

let interpretationSequence = 0;
export const newInterpretation = (text: string, evidenceIds: string[], uncertain: string[], revision = 0): Interpretation => ({
  id: 'I-' + Date.now() + '-' + interpretationSequence++, text, evidenceIds: [...evidenceIds], uncertain: [...uncertain], revision,
});

export const validateInterpretation = (interpretation: Interpretation, sceneId = 'SC06'): string | null => {
  const target = sceneById(sceneId);
  if (!target) return '장면을 찾을 수 없습니다.';
  if (!interpretation.id || !interpretation.text.trim()) return '해석 ID와 내용을 입력해 주세요.';
  if (!interpretation.evidenceIds.length || interpretation.evidenceIds.some((id) => !sentences.some((sentence) => sentence.id === id && (sentence.sceneIds.includes(sceneId) || sentence.sceneIds.includes('SC05'))))) return '결말 해석에 유효한 근거 문장을 연결해 주세요.';
  if (!interpretation.uncertain.length || interpretation.uncertain.some((value) => !value.trim())) return '미확정 정보를 하나 이상 남겨 주세요.';
  return null;
};

export const validateInterpretationPair = (interpretations: Interpretation[], sceneId = 'SC06'): string | null => {
  if (interpretations.length !== 2) return '서로 다른 두 해석을 작성해 주세요.';
  if (interpretations[0].id === interpretations[1].id) return '두 해석은 고유한 ID를 가져야 합니다.';
  return interpretations.map((item) => validateInterpretation(item, sceneId)).find(Boolean) ?? null;
};

export const editInterpretation = (state: SessionState, id: string, patch: Pick<Interpretation, 'text' | 'evidenceIds' | 'uncertain'>): SessionState => {
  const before = state.interpretations.find((item) => item.id === id);
  if (!before) return state;
  const after = { ...before, ...patch, evidenceIds: [...patch.evidenceIds], uncertain: [...patch.uncertain], revision: before.revision + 1 };
  if (validateInterpretation(after, state.sceneId) !== null) return state;
  return { ...state, interpretations: state.interpretations.map((item) => item.id === id ? after : item), interpretationRevisions: [...state.interpretationRevisions, { id, before: { ...before }, after: { ...after } }], revisionCount: state.revisionCount + 1 };
};

export const classifyFeedback = (kind: Kind): string => kind === 'direct' ? '원문에 직접 쓰인 내용을 찾았습니다.' : kind === 'inference' ? '단서에서 확장한 가능한 읽기입니다. 근거의 한계를 함께 적어 보세요.' : '원문에 없는 시각적 추가입니다. 허위 근거 없이 창작으로 남겨 두세요.';
export const elementById = (sceneId: string, elementId: string): Element | undefined => sceneById(sceneId)?.elements.find((item) => item.id === elementId);
export const comparisonSetById = (id: string) => comparisonSets.find((item) => item.id === id);
