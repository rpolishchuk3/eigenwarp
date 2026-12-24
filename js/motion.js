// Short animations between two mathematical states. Nothing else moves.

// How long a matrix takes to change after a button press, in milliseconds.
export const GLIDE_DURATION = 350;

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

// The running animations. Each one can jump to its end.
const running = new Set();

/**
 * Runs onStep with a share from 0 to 1 on every frame, and onEnd once.
 * The motion starts fast and slows down. People who asked their system for
 * less motion see only the last step.
 */
export function animate(duration, onStep, onEnd = () => {}) {
  let startTime = null;
  const animation = {
    finish: () => {
      running.delete(animation);
      onStep(1);
      onEnd();
    },
  };
  running.add(animation);

  if (reducedMotionQuery.matches) {
    animation.finish();
    return;
  }

  function advance(currentTime) {
    if (!running.has(animation)) {
      return;
    }
    if (startTime === null) {
      startTime = currentTime;
    }
    const time = Math.min((currentTime - startTime) / duration, 1);
    if (time === 1) {
      animation.finish();
      return;
    }
    const rest = 1 - time;
    onStep(1 - rest * rest * rest);
    requestAnimationFrame(advance);
  }
  requestAnimationFrame(advance);
}

/**
 * Jumps to the end of every animation. A drag or a click calls this first,
 * so that it never waits for a motion and never starts from the middle.
 */
export function finishAnimations() {
  for (const animation of [...running]) {
    animation.finish();
  }
}
