import { describe, expect, it } from 'vitest';
import { comparisonSets, scenes } from '../content/story';
import {
  createSession, editInterpretation, newInterpretation, selectCamera, selectScene,
  validateAnnotation, validateCameraAssignment, validateCameraComparison,
  validateContent, validateInterpretationPair,
} from './storyEngine';

describe('story content contract', () => {
  it('has six scenes, unique elements, valid evidence, and eight-plus elements each', () => {
    expect(scenes).toHaveLength(6);
    expect(validateContent()).toEqual([]);
  });

  it('defines six D sets with explicit original or comparison variant provenance', () => {
    expect(comparisonSets).toHaveLength(6);
    expect(comparisonSets.filter((item) => item.first.source === 'variant' || item.second.source === 'variant')).toHaveLength(2);
    expect(comparisonSets.map((item) => item.expected)).toEqual(['interpretation', 'gap', 'gap', 'contradiction', 'contradiction', 'interpretation']);
  });

  it('gives each camera a complete, meaningfully different valid view', () => {
    for (const scene of scenes) {
      const views = scene.cameras.map((camera) => camera.visible.join(','));
      expect(new Set(views).size).toBe(3);
      for (const camera of scene.cameras) expect(new Set([...camera.visible, ...camera.omitted]).size).toBe(scene.elements.length);
    }
  });
});

describe('session and task validation', () => {
  it('preserves a scene while switching cameras and clears only scene-local selection on scene change', () => {
    const initial = createSession('SC06');
    const withCamera = selectCamera({ ...initial, selectedSentenceIds: ['S010'] }, 'symbolic');
    expect(withCamera.sceneId).toBe('SC06');
    expect(withCamera.cameraId).toBe('symbolic');
    const changed = selectScene(withCamera, 'SC03');
    expect(changed.sceneId).toBe('SC03');
    expect(changed.cameraId).toBe('inner');
    expect(changed.selectedSentenceIds).toEqual([]);
  });

  it('accepts valid annotation evidence and rejects empty, cross-scene, and creative IDs', () => {
    expect(validateAnnotation({ elementId: 'SC06-E02', kind: 'direct', sentenceIds: ['S010'], note: '' }, 'SC06')).toBeNull();
    expect(validateAnnotation({ elementId: 'SC06-E02', kind: 'direct', sentenceIds: [], note: '' }, 'SC06')).toContain('근거');
    expect(validateAnnotation({ elementId: 'SC06-E02', kind: 'direct', sentenceIds: ['S001'], note: '' }, 'SC06')).toContain('현재 장면');
    expect(validateAnnotation({ elementId: 'SC06-E09', kind: 'creative', sentenceIds: ['S010'], note: '' }, 'SC06')).toContain('창작');
    expect(validateAnnotation({ elementId: 'SC06-E09', kind: 'creative', sentenceIds: [], note: '' }, 'SC06')).toBeNull();
  });

  it('requires all three camera writings to be independent non-empty entries with valid evidence', () => {
    const complete = {
      inner: { text: '인물의 제한된 범위를 쓴다.', evidenceIds: ['S010'] },
      observer: { text: '공간 관계를 쓴다.', evidenceIds: ['S010'] },
      symbolic: { text: '빛의 반복을 가능한 읽기로 쓴다.', evidenceIds: ['S011'] },
    };
    expect(validateCameraAssignment('SC06', 'inner', ['S010'])).toBeNull();
    expect(validateCameraAssignment('SC06', 'inner', [])).toContain('근거');
    expect(validateCameraComparison('SC06', complete)).toBeNull();
    expect(validateCameraComparison('SC06', { inner: complete.inner, observer: complete.observer })).toContain('세 카메라');
    expect(validateCameraComparison('SC06', { ...complete, symbolic: { text: '있음', evidenceIds: ['S001'] } })).toContain('유효한 근거');
  });

  it('requires two distinct interpretations with evidence and unresolved information', () => {
    const first = newInterpretation('누군가 창문을 열었다고 읽는다.', ['S010'], ['누가 열었는지는 모른다']);
    const second = newInterpretation('서윤의 선택이 이어졌다고 읽는다.', ['S008', 'S011'], ['그날 밤의 일은 기록되지 않았다']);
    expect(first.id).not.toBe(second.id);
    expect(validateInterpretationPair([first, second])).toBeNull();
    expect(validateInterpretationPair([first])).toContain('두 해석');
    expect(validateInterpretationPair([first, { ...second, uncertain: [] }])).toContain('미확정');
  });

  it('preserves interpretation ID and stores before and after snapshots when edited', () => {
    const first = newInterpretation('첫 읽기', ['S010'], ['행위자 미확정']);
    const state = { ...createSession('SC06'), interpretations: [first] };
    const edited = editInterpretation(state, first.id, { text: '수정한 읽기', evidenceIds: ['S011'], uncertain: ['누가 열었는지 모름'] });
    expect(edited.interpretations[0].id).toBe(first.id);
    expect(edited.interpretations[0].revision).toBe(1);
    expect(edited.interpretationRevisions[0].before.text).toBe('첫 읽기');
    expect(edited.interpretationRevisions[0].after.text).toBe('수정한 읽기');
  });
});
