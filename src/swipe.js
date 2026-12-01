const AXIS_THRESHOLD = 10;
const NAVIGATION_THRESHOLD = 48;
const AXIS_RATIO = 1.25;

export function bindMonthSwipe(element, onNavigate) {
  const viewport = element.ownerDocument.defaultView;
  const compact = viewport.matchMedia("(max-width: 767px)");
  const listeners = new AbortController();
  const { signal } = listeners;
  let gesture;
  let suppressClick = false;

  function resetGesture() {
    if (!gesture) return;
    gesture.surface.classList.remove("is-dragging");
    gesture.surface.style.removeProperty("--rmdp-drag-distance");
    gesture = undefined;
  }

  element.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    resetGesture();
    const surface = event.target.closest(".rmdp-body");
    if (!compact.matches || !surface) return;

    gesture = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      surface,
      dragging: false,
    };
  }, { signal });

  element.addEventListener("pointermove", (event) => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    const horizontal = Math.abs(dx);
    const vertical = Math.abs(dy);

    if (!gesture.dragging) {
      if (vertical >= AXIS_THRESHOLD && vertical > horizontal) {
        resetGesture();
        return;
      }
      if (horizontal < AXIS_THRESHOLD || horizontal < vertical * AXIS_RATIO) return;

      gesture.dragging = true;
      gesture.surface.classList.add("is-dragging");
      element.setPointerCapture(event.pointerId);
    }

    const distance = Math.max(-28, Math.min(28, dx * 0.26));
    gesture.surface.style.setProperty("--rmdp-drag-distance", `${distance}px`);
  }, { signal });

  element.addEventListener("pointerup", (event) => {
    if (gesture?.id !== event.pointerId) return;
    const { dragging, surface, x, y } = gesture;
    resetGesture();
    if (!dragging) return;
    suppressClick = true;

    const dx = event.clientX - x;
    const dy = event.clientY - y;
    if (Math.abs(dx) < NAVIGATION_THRESHOLD || Math.abs(dx) < Math.abs(dy) * AXIS_RATIO) return;

    const rtl = viewport.getComputedStyle(surface).direction === "rtl";
    onNavigate((rtl ? dx > 0 : dx < 0) ? 1 : -1);
  }, { signal });

  element.addEventListener("pointercancel", (event) => {
    if (gesture?.id === event.pointerId) resetGesture();
  }, { signal });

  element.addEventListener("lostpointercapture", (event) => {
    if (event.target === element && gesture?.id === event.pointerId) resetGesture();
  }, { signal });

  element.addEventListener("pointerleave", (event) => {
    if (gesture?.id === event.pointerId && !gesture.dragging) resetGesture();
  }, { signal });

  element.addEventListener("click", (event) => {
    if (!suppressClick || !event.detail) return;
    suppressClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, { capture: true, signal });

  compact.addEventListener("change", resetGesture, { signal });

  return () => {
    resetGesture();
    listeners.abort();
  };
}
