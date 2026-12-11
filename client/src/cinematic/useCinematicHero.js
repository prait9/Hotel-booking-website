import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { createDepthScene } from './depthScene.js';
import { SHOT, cameraAt, shotAt } from './heroShot.js';

// How quickly the picture catches up with the scroll position (per second).
const SCROLL_DAMPING = 8;
const POINTER_DAMPING = 4;
// Frames are judged in groups of this many. A group that averages longer than
// this per frame means the 3D picture is too heavy for the device (software
// rendering, for example).
const FRAME_GROUP = 8;
const SLOW_AVERAGE_MS = 70;

// Ties the hero's camera move to the page scroll.
//   root:   element that holds the whole landing page (gets the CSS variables)
//   hero:   the pinned hero section
//   canvas: canvas for the 3D picture
//
// Returns `cinematic`: false when the visitor prefers reduced motion, in which
// case nothing is pinned or animated and the page is a normal static page.
//
// keepSlowScene: keep the 3D picture even when it draws slowly (for testing).
//
// CSS variables written to `root` every frame while cinematic:
//   --copy-out  0..1  title and search bar leaving
//   --fog       0..1  forest fog covering the picture
//   --zoom      1..n  scale for the flat picture when there is no WebGL
// Classes on `hero`: hero--webgl (3D picture is showing), hero--away (title
// and search bar are fully gone).
export function useCinematicHero({ root, hero, canvas, imageUrl, depthUrl, keepSlowScene = false }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const cinematic = ref(!reducedMotion.matches);

  let scene = null;
  let running = false; // listeners attached
  let session = 0; // guards against a scene that finishes loading after stop()
  let frameId = 0;
  let lastTime = 0;
  let groupFrames = 0;
  let groupTime = 0;
  let distance = 1; // scroll distance of the whole move, in pixels
  let target = 0; // progress the scroll position asks for
  let progress = 0; // progress shown, eased towards target
  const pointerTarget = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0 };
  let observer = null;

  function measure() {
    const viewport = window.innerHeight;
    // On tall screens the page can end before the full distance is scrolled,
    // so the move always completes by the bottom of the page.
    const maxScroll = document.documentElement.scrollHeight - viewport;
    distance = Math.max(1, Math.min(viewport * SHOT.pinViewports, maxScroll));
    target = Math.min(1, Math.max(0, window.scrollY / distance));
    if (scene) scene.resize(hero.value.clientWidth, hero.value.clientHeight);
  }

  function apply() {
    const state = shotAt(progress);
    const style = root.value.style;
    style.setProperty('--copy-out', state.copyOut.toFixed(4));
    style.setProperty('--fog', state.fog.toFixed(4));
    style.setProperty('--zoom', state.zoom.toFixed(4));
    hero.value.classList.toggle('hero--away', state.copyOut >= 1);
    // Nothing to draw once the fog has covered the picture.
    if (scene && state.fog < 1) {
      scene.render(cameraAt(state, scene.distance, scene.plane, pointer), state.move);
    }
  }

  // On a device that cannot keep up: first draw at a lower resolution, then
  // give up on 3D and zoom the flat picture instead.
  function watchFrameTime(elapsed) {
    groupFrames++;
    groupTime += Math.min(elapsed, 250); // one long pause is not a slow device
    if (groupFrames < FRAME_GROUP) return;
    const slow = groupTime > FRAME_GROUP * SLOW_AVERAGE_MS;
    groupFrames = 0;
    groupTime = 0;
    if (!slow) return;
    if (scene.lowerQuality()) scene.resize(hero.value.clientWidth, hero.value.clientHeight);
    else dropScene();
  }

  // fresh: first frame after a pause, so there is no frame time to judge.
  function frame(time, fresh) {
    frameId = 0;
    if (scene && !fresh && !keepSlowScene) watchFrameTime(time - lastTime);
    // Real elapsed time, so a slow device still keeps up with the scroll position.
    const dt = Math.min((time - lastTime) / 1000, 0.25);
    lastTime = time;
    progress += (target - progress) * (1 - Math.exp(-dt * SCROLL_DAMPING));
    if (Math.abs(target - progress) < 0.0004) progress = target;
    const ease = 1 - Math.exp(-dt * POINTER_DAMPING);
    pointer.x += (pointerTarget.x - pointer.x) * ease;
    pointer.y += (pointerTarget.y - pointer.y) * ease;
    const pointerSettled =
      Math.abs(pointerTarget.x - pointer.x) < 0.0005 && Math.abs(pointerTarget.y - pointer.y) < 0.0005;
    apply();
    if (progress !== target || !pointerSettled) requestFrame();
    else lastTime = 0; // idle: the next frame starts a fresh clock
  }

  // Draw only while something is changing.
  function requestFrame() {
    if (frameId) return;
    frameId = requestAnimationFrame((time) => {
      const fresh = !lastTime;
      if (fresh) lastTime = time - 16;
      frame(time, fresh);
    });
  }

  function onScroll() {
    target = Math.min(1, Math.max(0, window.scrollY / distance));
    requestFrame();
  }

  function onResize() {
    measure();
    requestFrame();
  }

  function onPointerMove(event) {
    if (!scene || !finePointer.matches || progress >= SHOT.arriveAt) return;
    pointerTarget.x = event.clientX / window.innerWidth - 0.5;
    pointerTarget.y = event.clientY / window.innerHeight - 0.5;
    requestFrame();
  }

  function dropScene() {
    hero.value?.classList.remove('hero--webgl');
    scene?.dispose();
    scene = null;
  }

  async function loadScene() {
    const current = session;
    let created = null;
    try {
      created = await createDepthScene(canvas.value, {
        imageUrl,
        depthUrl,
        fov: SHOT.fov,
        nearFraction: SHOT.nearFraction,
        // Fall back to the flat picture; it zooms with --zoom instead.
        onContextLost: dropScene,
      });
    } catch (error) {
      console.warn('3D hero unavailable, using the flat picture instead.', error);
    }
    if (!created) return;
    // Stopped, or the graphics context was lost, while the pictures loaded.
    if (current !== session || created.lost) {
      created.dispose();
      return;
    }
    scene = created;
    measure();
    apply();
    hero.value.classList.add('hero--webgl');
  }

  function start() {
    if (running) return;
    running = true;
    session++;
    root.value.style.setProperty('--pin-gap', `${(SHOT.pinViewports - 1) * 100}vh`);
    measure();
    progress = target; // no animation on load or after a reload mid-page
    apply();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    // The page gets taller when the hotels load, which changes the distance.
    observer = new ResizeObserver(onResize);
    observer.observe(root.value);
    loadScene();
  }

  function stop() {
    if (!running) return;
    running = false;
    session++;
    cancelAnimationFrame(frameId);
    frameId = 0;
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
    observer?.disconnect();
    observer = null;
    dropScene();
    hero.value?.classList.remove('hero--away');
    for (const name of ['--copy-out', '--fog', '--zoom', '--pin-gap']) {
      root.value?.style.removeProperty(name);
    }
  }

  async function onMotionPreferenceChange() {
    cinematic.value = !reducedMotion.matches;
    await nextTick();
    if (cinematic.value) start();
    else stop();
  }

  onMounted(() => {
    reducedMotion.addEventListener('change', onMotionPreferenceChange);
    if (cinematic.value) start();
  });

  onBeforeUnmount(() => {
    reducedMotion.removeEventListener('change', onMotionPreferenceChange);
    stop();
  });

  return { cinematic };
}
