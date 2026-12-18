import { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const cursor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const cursorElement = cursor.current;
    if (!pointer.matches || !cursorElement) return;

    const element = cursorElement;
    document.documentElement.classList.add('has-custom-cursor');

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let animationFrame = 0;
    let hasPointer = false;

    function animate() {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;
      element.style.left = `${currentX}px`;
      element.style.top = `${currentY}px`;

      if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
        animationFrame = window.requestAnimationFrame(animate);
      } else {
        animationFrame = 0;
      }
    }

    function move(event: PointerEvent) {
      if (event.pointerType === 'touch') return;

      targetX = event.clientX;
      targetY = event.clientY;
      if (!hasPointer) {
        currentX = targetX;
        currentY = targetY;
        hasPointer = true;
        element.dataset.visible = 'true';
      }

      if (!animationFrame) animationFrame = window.requestAnimationFrame(animate);
      element.classList.toggle(
        'is-hovering',
        event.target instanceof Element &&
          event.target.closest(
            'a, button, input, select, textarea, summary, label, [role="button"]',
          ) !== null,
      );
    }

    function hide() {
      element.dataset.visible = 'false';
      element.classList.remove('is-hovering');
      hasPointer = false;
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }

    window.addEventListener('pointermove', move);
    window.addEventListener('blur', hide);
    document.addEventListener('mouseleave', hide);

    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('blur', hide);
      document.removeEventListener('mouseleave', hide);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, []);

  return (
    <div ref={cursor} className="custom-cursor" aria-hidden="true">
      <span className="custom-cursor__ring" />
      <span className="custom-cursor__dot" />
    </div>
  );
}
