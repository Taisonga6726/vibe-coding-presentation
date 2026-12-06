import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import ReflectiveCard from './ReflectiveCard';

const host = document.getElementById('service-01-reflection');
const card = host?.closest('article');

function ServiceReflection() {
  useEffect(() => {
    const surface = host.querySelector('.reflective-card');
    const canvas = surface?.querySelector('canvas');
    const graphics = canvas?.getContext('webgl2');
    if (!graphics) return;

    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const forwardPointer = event => {
      if (reduceMotion.matches) return;
      surface.dispatchEvent(new PointerEvent(event.type, {
        pointerType: event.pointerType,
        pointerId: event.pointerId,
        clientX: event.clientX,
        clientY: event.clientY
      }));
    };

    for (const type of ['pointerenter', 'pointermove', 'pointerleave', 'pointerdown', 'pointerup', 'pointercancel']) {
      card.addEventListener(type, forwardPointer, options);
    }

    canvas.addEventListener('webglcontextlost', () => {
      card.classList.remove('has-original-reflection');
    }, options);
    canvas.addEventListener('webglcontextrestored', () => {
      card.classList.add('has-original-reflection');
    }, options);
    card.classList.add('has-original-reflection');

    return () => {
      controller.abort();
      card.classList.remove('has-original-reflection');
    };
  }, []);

  return (
    <ReflectiveCard
      theme="light"
      width="100%"
      height="100%"
      radius={14}
      webcam={false}
      tint="#f3d8b0"
      metalness={1}
      roughness={0.3}
      blurStrength={6}
      shine={1.2}
      glare={0.72}
      tiltStrength={7}
      intro={false}
    >
      <></>
    </ReflectiveCard>
  );
}

if (card) createRoot(host).render(<ServiceReflection />);
