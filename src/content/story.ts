export type Kind = 'direct' | 'inference' | 'creative';
export type CameraId = 'inner' | 'observer' | 'symbolic';
export type Sentence = { id: string; text: string; sceneIds: string[]; timeHint: string };
export type Element = { id: string; label: string; kind: Kind; evidenceIds: string[]; note: string };
export type Camera = { id: CameraId; label: string; note: string; visible: string[]; omitted: string[] };
export type Scene = { id: string; label: string; paragraph: string; sentenceIds: string[]; elements: Element[]; cameras: Camera[] };
export type DChoice = 'contradiction' | 'gap' | 'interpretation';
export type ComparisonSet = {
  id: string;
  first: { source: 'original' | 'variant' | 'interpretation-card'; sentenceId?: string; text: string };
  second: { source: 'original' | 'variant' | 'interpretation-card'; sentenceId?: string; text: string };
  expected: DChoice;
  reason: string;
};

export const story = {
  id: 'window-starlight',
  title: '창문에 남은 별빛',
  version: 'v1.1 · 제작팀 창작 초안',
  rights: '직접 창작 원문 · 학습용 재구성',
};

export const sentences: Sentence[] = [
  { id: 'S001', text: '비가 그친 밤, 복도 창문에는 물방울이 길게 매달려 있었다.', sceneIds: ['SC01'], timeHint: '밤 · 비가 그친 뒤' },
  { id: 'S002', text: '서윤은 과학실 창문 옆에서 젖은 상자를 발견했다.', sceneIds: ['SC02'], timeHint: '같은 밤' },
  { id: 'S003', text: '상자 안에는 오래된 별자리 투영기가 들어 있었다.', sceneIds: ['SC02'], timeHint: '같은 밤' },
  { id: 'S004', text: '민재는 창문을 열어 두면 상자가 마를 거라고 말했다.', sceneIds: ['SC03'], timeHint: '같은 밤' },
  { id: 'S005', text: '서윤은 빗물이 다시 들어올지도 모른다고 대답했다.', sceneIds: ['SC03'], timeHint: '같은 밤' },
  { id: 'S006', text: '둘은 말없이 작은 스탠드의 불빛을 바라보았다.', sceneIds: ['SC04'], timeHint: '대화 뒤' },
  { id: 'S007', text: '불빛은 꺼지지 않은 채 젖은 바닥에 가느다란 길을 만들었다.', sceneIds: ['SC04'], timeHint: '대화 뒤' },
  { id: 'S008', text: '서윤의 손이 창문 손잡이 위에서 멈췄다.', sceneIds: ['SC05'], timeHint: '그날 밤' },
  { id: 'S009', text: '그날 밤, 과학실에서 무슨 일이 일어났는지는 아무도 기록하지 않았다.', sceneIds: ['SC05'], timeHint: '그날 밤' },
  { id: 'S010', text: '다음 날 아침, 창문은 열려 있었고 상자는 창가에 놓여 있었다.', sceneIds: ['SC06'], timeHint: '다음 날 아침' },
  { id: 'S011', text: '아침빛이 빈 창틀을 지나 바닥의 물자국을 비추고 있었다.', sceneIds: ['SC06'], timeHint: '다음 날 아침' },
];

const element = (id: string, label: string, kind: Kind, evidenceIds: string[], note: string): Element => ({ id, label, kind, evidenceIds, note });
const scene = (id: string, label: string, paragraph: string, sentenceIds: string[], elements: Element[], views: Record<CameraId, string[]>): Scene => ({
  id, label, paragraph, sentenceIds, elements,
  cameras: (['inner', 'observer', 'symbolic'] as CameraId[]).map((cameraId) => ({
    id: cameraId,
    label: cameraId === 'inner' ? '내부 카메라' : cameraId === 'observer' ? '관찰자 카메라' : '상징 카메라',
    note: cameraId === 'inner' ? '서윤이 확인할 수 있는 범위와 감각에 머뭅니다.' : cameraId === 'observer' ? '인물과 공간의 관계를 바깥에서 살핍니다.' : '물·빛·창틀의 반복을 가능한 읽기로 살핍니다.',
    visible: views[cameraId],
    omitted: elements.map((item) => item.id).filter((elementId) => !views[cameraId].includes(elementId)),
  })),
});

export const scenes: Scene[] = [
  scene('SC01', '물방울이 남은 복도', 'P01', ['S001'], [
    element('SC01-E01', '비가 그친 밤', 'direct', ['S001'], '시간이 직접 쓰여 있습니다.'),
    element('SC01-E02', '복도', 'direct', ['S001'], '장소가 직접 쓰여 있습니다.'),
    element('SC01-E03', '창문', 'direct', ['S001'], '대상이 직접 쓰여 있습니다.'),
    element('SC01-E04', '매달린 물방울', 'direct', ['S001'], '물방울의 상태가 직접 쓰여 있습니다.'),
    element('SC01-E05', '밤의 고요함', 'inference', ['S001'], '비가 그친 밤이라는 단서에서 만든 가설이며 원문이 확정하지 않습니다.'),
    element('SC01-E06', '서윤의 젖은 신발', 'creative', [], '원문에 없는 소품입니다.'),
    element('SC01-E07', '복도 끝의 문', 'creative', [], '원문에 없는 배경입니다.'),
    element('SC01-E08', '차가운 공기', 'inference', ['S001'], '비가 그친 밤에서 가능한 감각으로 확장했습니다.'),
    element('SC01-E09', '창밖의 달빛', 'creative', [], '원문에 없는 하늘의 빛을 창작 요소로 표시합니다.'),
  ], { inner: ['SC01-E01', 'SC01-E03', 'SC01-E04', 'SC01-E08', 'SC01-E09'], observer: ['SC01-E02', 'SC01-E03', 'SC01-E04', 'SC01-E07', 'SC01-E09'], symbolic: ['SC01-E01', 'SC01-E04', 'SC01-E05', 'SC01-E08', 'SC01-E09'] }),
  scene('SC02', '젖은 상자와 투영기', 'P02', ['S002', 'S003'], [
    element('SC02-E01', '서윤', 'direct', ['S002'], '발견 주체가 직접 쓰여 있습니다.'),
    element('SC02-E02', '과학실 창문', 'direct', ['S002'], '장소와 창문이 직접 쓰여 있습니다.'),
    element('SC02-E03', '젖은 상자', 'direct', ['S002'], '발견한 대상이 직접 쓰여 있습니다.'),
    element('SC02-E04', '오래된 별자리 투영기', 'direct', ['S003'], '상자 안의 물건이 직접 쓰여 있습니다.'),
    element('SC02-E05', '상자 안쪽의 어둠', 'inference', ['S003'], '“안에는”에서 내부 시야를 확장했습니다.'),
    element('SC02-E06', '민재의 발자국', 'creative', [], '원문에 없는 흔적입니다.'),
    element('SC02-E07', '켜진 투영기의 빛', 'creative', [], '투영기가 작동한다는 사건은 원문에 없어 창작으로 남깁니다.'),
    element('SC02-E08', '나무 상자의 갈색', 'creative', [], '원문에 없는 색입니다.'),
    element('SC02-E09', '과학실의 행성 모형', 'creative', [], '생성 이미지에 보이는 배경 소품이며 원문에 없는 창작 요소입니다.'),
    element('SC02-E10', '실험실 유리 기구', 'creative', [], '생성 이미지에 보이는 배경 소품이며 원문에 없는 창작 요소입니다.'),
  ], { inner: ['SC02-E01', 'SC02-E02', 'SC02-E03', 'SC02-E04', 'SC02-E09'], observer: ['SC02-E01', 'SC02-E02', 'SC02-E03', 'SC02-E06', 'SC02-E10'], symbolic: ['SC02-E03', 'SC02-E04', 'SC02-E05', 'SC02-E07', 'SC02-E09', 'SC02-E10'] }),
  scene('SC03', '서로 다른 판단', 'P03', ['S004', 'S005'], [
    element('SC03-E01', '민재', 'direct', ['S004'], '말한 인물이 직접 쓰여 있습니다.'),
    element('SC03-E02', '서윤', 'direct', ['S005'], '대답한 인물이 직접 쓰여 있습니다.'),
    element('SC03-E03', '창문을 열어 두자는 말', 'direct', ['S004'], '민재의 제안이 직접 쓰여 있습니다.'),
    element('SC03-E04', '빗물이 다시 들어올 가능성', 'direct', ['S005'], '서윤의 말에 담긴 가능성입니다.'),
    element('SC03-E05', '두 사람의 침묵', 'inference', ['S004', 'S005'], '대화 사이를 가능한 읽기로 둡니다.'),
    element('SC03-E06', '민재가 창문을 가리키는 손', 'creative', [], '원문에 없는 동작입니다.'),
    element('SC03-E07', '서윤의 걱정스러운 표정', 'inference', ['S005'], '표정은 확정할 수 없는 가능한 읽기입니다.'),
    element('SC03-E08', '말풍선 그래픽', 'creative', [], '원문 형식에 없는 시각 장치입니다.'),
    element('SC03-E09', '과학실 해부 모형', 'creative', [], '생성 이미지에 보이는 배경 소품이며 원문에 없는 창작 요소입니다.'),
    element('SC03-E10', '망원경', 'creative', [], '생성 이미지에 보이는 배경 소품이며 원문에 없는 창작 요소입니다.'),
  ], { inner: ['SC03-E02', 'SC03-E04', 'SC03-E07'], observer: ['SC03-E01', 'SC03-E02', 'SC03-E03', 'SC03-E06', 'SC03-E09', 'SC03-E10'], symbolic: ['SC03-E03', 'SC03-E04', 'SC03-E05', 'SC03-E07', 'SC03-E10'] }),
  scene('SC04', '꺼지지 않은 작은 스탠드', 'P04', ['S006', 'S007'], [
    element('SC04-E01', '서윤과 민재', 'direct', ['S006'], '두 사람이 함께 있다는 사실이 직접 쓰여 있습니다.'),
    element('SC04-E02', '작은 스탠드', 'direct', ['S006'], '사물이 직접 쓰여 있습니다.'),
    element('SC04-E03', '스탠드의 불빛', 'direct', ['S006', 'S007'], '불빛이 직접 쓰여 있습니다.'),
    element('SC04-E04', '젖은 바닥', 'direct', ['S007'], '바닥의 상태가 직접 쓰여 있습니다.'),
    element('SC04-E05', '가느다란 빛의 길', 'direct', ['S007'], '빛의 모양이 직접 쓰여 있습니다.'),
    element('SC04-E06', '두 사람의 표정', 'inference', ['S006'], '행동에서 확장한 읽기지만 확정하지 않습니다.'),
    element('SC04-E07', '별자리 무늬', 'creative', [], '투영기 작동은 원문에 없습니다.'),
    element('SC04-E08', '따뜻한 노란색', 'creative', [], '원문에 없는 색입니다.'),
    element('SC04-E09', '창가의 망원경', 'creative', [], '생성 이미지에 보이는 배경 소품이며 원문에 없는 창작 요소입니다.'),
  ], { inner: ['SC04-E01', 'SC04-E02', 'SC04-E03', 'SC04-E06'], observer: ['SC04-E01', 'SC04-E02', 'SC04-E04', 'SC04-E05', 'SC04-E09'], symbolic: ['SC04-E03', 'SC04-E04', 'SC04-E05', 'SC04-E07', 'SC04-E09'] }),
  scene('SC05', '멈춘 손', 'P05', ['S008', 'S009'], [
    element('SC05-E01', '서윤의 손', 'direct', ['S008'], '주체와 신체가 직접 쓰여 있습니다.'),
    element('SC05-E02', '창문 손잡이', 'direct', ['S008'], '손잡이가 직접 쓰여 있습니다.'),
    element('SC05-E03', '멈춤', 'direct', ['S008'], '행동 상태가 직접 쓰여 있습니다.'),
    element('SC05-E04', '기록되지 않은 일', 'direct', ['S009'], '기록되지 않았다는 사실이 직접 쓰여 있습니다.'),
    element('SC05-E05', '망설임', 'inference', ['S008'], '멈춘 행동에서 확장한 가능한 읽기입니다.'),
    element('SC05-E06', '서윤의 소매 색', 'creative', [], '원문에 없는 의상 색입니다.'),
    element('SC05-E07', '민재가 지켜보는 모습', 'creative', [], '민재가 그 자리에 있었는지는 원문에 없어 창작으로 남깁니다.'),
    element('SC05-E08', '검은 시계', 'creative', [], '원문에 없는 소품입니다.'),
    element('SC05-E09', '작은 스탠드', 'creative', [], '생성 이미지에 보이는 배경 소품이며 원문에 없는 창작 요소입니다.'),
  ], { inner: ['SC05-E01', 'SC05-E02', 'SC05-E03', 'SC05-E05', 'SC05-E09'], observer: ['SC05-E01', 'SC05-E02', 'SC05-E04', 'SC05-E07', 'SC05-E09'], symbolic: ['SC05-E02', 'SC05-E03', 'SC05-E04', 'SC05-E06', 'SC05-E09'] }),
  scene('SC06', '빈 창틀의 아침', 'P06', ['S010', 'S011'], [
    element('SC06-E01', '다음 날 아침', 'direct', ['S010'], '시간이 직접 쓰여 있습니다.'),
    element('SC06-E02', '열린 창문', 'direct', ['S010'], '창문의 상태가 직접 쓰여 있습니다.'),
    element('SC06-E03', '창가의 상자', 'direct', ['S010'], '상자의 위치가 직접 쓰여 있습니다.'),
    element('SC06-E04', '아침빛', 'direct', ['S011'], '빛이 직접 쓰여 있습니다.'),
    element('SC06-E05', '빈 창틀', 'direct', ['S011'], '창틀의 상태가 직접 쓰여 있습니다.'),
    element('SC06-E06', '바닥의 물자국', 'direct', ['S011'], '물자국이 직접 쓰여 있습니다.'),
    element('SC06-E07', '서윤이 창문을 열었을 것이라는 읽기', 'inference', ['S010'], '열린 결과에서 만든 가설이며 실제 행위자는 공백입니다.'),
    element('SC06-E08', '별빛이 남아 있다는 상징', 'inference', ['S011'], '제목과 빛을 연결한 가능한 읽기입니다.'),
    element('SC06-E09', '상자 옆의 작은 식물', 'creative', [], '생성 이미지에 보이는 배경 소품이며 원문에 없는 창작 요소입니다.'),
  ], { inner: ['SC06-E02', 'SC06-E03', 'SC06-E07', 'SC06-E09'], observer: ['SC06-E01', 'SC06-E02', 'SC06-E03', 'SC06-E06', 'SC06-E09'], symbolic: ['SC06-E04', 'SC06-E05', 'SC06-E06', 'SC06-E08', 'SC06-E09'] }),
];

export const comparisonSets: ComparisonSet[] = [
  { id: 'D01', first: { source: 'original', sentenceId: 'S004', text: sentences[3].text }, second: { source: 'original', sentenceId: 'S005', text: sentences[4].text }, expected: 'interpretation', reason: '창문을 열어 두자는 제안과 빗물 가능성에 대한 서로 다른 판단이며 같은 사실을 부정하지 않습니다.' },
  { id: 'D02', first: { source: 'original', sentenceId: 'S008', text: sentences[7].text }, second: { source: 'original', sentenceId: 'S009', text: sentences[8].text }, expected: 'gap', reason: '손이 멈춘 뒤의 일은 기록되지 않았다는 정보 공백입니다.' },
  { id: 'D03', first: { source: 'original', sentenceId: 'S010', text: sentences[9].text }, second: { source: 'original', sentenceId: 'S011', text: sentences[10].text }, expected: 'gap', reason: '아침의 결과는 제시하지만 누가 창문을 열었는지는 원문에 없습니다.' },
  { id: 'D04', first: { source: 'original', sentenceId: 'S002', text: sentences[1].text }, second: { source: 'variant', text: '서윤은 과학실 창문 옆에서 마른 상자를 발견했다.' }, expected: 'contradiction', reason: '같은 대상의 상태를 원문의 젖은 상자와 반대로 말한 비교용 변형입니다.' },
  { id: 'D05', first: { source: 'original', sentenceId: 'S010', text: sentences[9].text }, second: { source: 'variant', text: '다음 날 아침, 창문은 닫혀 있었고 상자는 창가에 놓여 있었다.' }, expected: 'contradiction', reason: '같은 시간과 대상에서 창문 상태를 반대로 말한 비교용 변형입니다.' },
  { id: 'D06', first: { source: 'interpretation-card', sentenceId: 'S008', text: '해석 카드 A · 서윤은 손을 멈춘 뒤에도 창문을 열지 않았을 수 있다.' }, second: { source: 'interpretation-card', sentenceId: 'S010', text: '해석 카드 B · 서윤은 망설임 끝에 창문을 열었을 수 있다.' }, expected: 'interpretation', reason: '두 카드는 원문 결과를 서로 다르게 연결하는 가능한 읽기이며, 실제 행위자는 미확정으로 남깁니다.' },
];

export const sentenceById = (id: string): Sentence | undefined => sentences.find((sentence) => sentence.id === id);
export const sceneById = (id: string): Scene | undefined => scenes.find((item) => item.id === id);
