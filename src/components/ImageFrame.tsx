import { useEffect, useState } from 'react';
import type { CameraId, Scene } from '../content/story';

type Props = {
  scene: Scene;
  cameraId: CameraId;
};

const assetFiles: Record<string, string> = {
  'SC01-base': 'scene-sc01-base.webp',
  'SC01-inner': 'scene-sc01-inner.webp',
  'SC01-observer': 'scene-sc01-observer.webp',
  'SC01-symbolic': 'scene-sc01-symbolic.webp',
  'SC02-base': 'scene-sc02-base.webp',
  'SC02-inner': 'scene-sc02-inner.webp',
  'SC02-observer': 'scene-sc02-observer.webp',
  'SC02-symbolic': 'scene-sc02-symbolic.webp',
  'SC03-base': 'scene-sc03-base.webp',
  'SC03-inner': 'scene-sc03-inner.webp',
  'SC03-observer': 'scene-sc03-observer.webp',
  'SC03-symbolic': 'scene-sc03-symbolic.webp',
  'SC04-base': 'scene-sc04-base.webp',
  'SC04-inner': 'scene-sc04-inner.webp',
  'SC04-observer': 'scene-sc04-observer.webp',
  'SC04-symbolic': 'scene-sc04-symbolic.webp',
  'SC05-base': 'scene-sc05-base.webp',
  'SC05-inner': 'scene-sc05-inner.webp',
  'SC05-observer': 'scene-sc05-observer.webp',
  'SC05-symbolic': 'scene-sc05-symbolic.webp',
  'SC06-base': 'scene-sc06-base.webp',
  'SC06-inner': 'scene-sc06-inner.webp',
  'SC06-observer': 'scene-sc06-observer.webp',
  'SC06-symbolic': 'scene-sc06-symbolic.webp',
};

export function ImageFrame({ scene, cameraId }: Props) {
  const [failed, setFailed] = useState(false);
  const exactKey = `${scene.id}-${cameraId}`;
  const sourceKey = assetFiles[exactKey] ? exactKey : `${scene.id}-base`;
  const filename = assetFiles[sourceKey];
  const baseUrl = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  const source = filename ? `${baseUrl}assets/generated/${filename}` : undefined;

  useEffect(() => {
    setFailed(false);
  }, [scene.id, cameraId]);

  return (
    <figure className="image-frame">
      {source && !failed ? (
        <img
          src={source}
          alt={`${scene.label} · ${cameraId} 카메라의 시각적 재구성`}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="fallback" role="img" aria-label={`${scene.label} 이미지 대체 설명`}>
          <span>IMAGE FALLBACK</span>
          <strong>{scene.label}</strong>
          <p>이미지 없이도 원문 문장과 근거 핀을 확인할 수 있습니다.</p>
        </div>
      )}
      <figcaption>
        {failed || !source ? '장면 설명 대체 화면' : '원문을 바탕으로 만든 시각적 재구성'}
        {cameraId === 'symbolic' && ' · 가능한 읽기'}
      </figcaption>
    </figure>
  );
}
