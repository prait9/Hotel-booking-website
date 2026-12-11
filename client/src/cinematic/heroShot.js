// The hero camera move, as data. Everything here is a pure function of the
// scroll progress p (0 = top of the page, 1 = the push-in has finished).

export const SHOT = {
  // Scroll distance of the whole move, in viewport heights. The hotel list
  // starts rising one viewport before the end.
  pinViewports: 1.8,

  // Where the camera flies to: the gap between the left and right hotel,
  // in front of the back one. Fractions of the picture (0,0 = top left).
  focus: { u: 0.54, v: 0.56 },

  // The picture's depth: the nearest thing (the pine on the right edge) sits
  // at this fraction of the camera's starting distance; the sky sits at 1.
  nearFraction: 0.3,

  // How far the camera travels, as a fraction of its starting distance.
  // The hotel fronts are at about 0.52, so it stops just before passing them.
  travelEnd: 0.47,
  // Progress at which the camera arrives.
  arriveAt: 0.9,

  // Nearness (0..1 in the depth map) of the hotel fronts. The pointer
  // parallax pivots around this depth, so the hotels stay still.
  pivotNearness: 0.4,

  // Vertical field of view of the lens, in degrees.
  fov: 40,

  // The title and search bar are gone by this progress.
  copyOutBy: 0.16,
  // The forest fog closes in between these two.
  fog: [0.6, 0.97],
};

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Distance of a point from the starting camera, as a fraction of the start
// distance, for a depth-map value. Must match the vertex shader.
export function fractionAt(nearness, shot = SHOT) {
  return 1 / (1 + nearness * (1 / shot.nearFraction - 1));
}

// Everything the page needs to know at progress p.
export function shotAt(p, shot = SHOT) {
  const x = clamp01(p / shot.arriveAt);
  // Slight ease-out: perspective already makes the last stretch feel fast.
  const move = 1 - Math.pow(1 - x, 1.3);
  const travel = shot.travelEnd * move;
  const hotels = fractionAt(shot.pivotNearness, shot);
  return {
    move, // 0..1 along the camera path
    travel, // fraction of the start distance covered
    copyOut: clamp01(p / shot.copyOutBy),
    fog: smoothstep(shot.fog[0], shot.fog[1], p),
    // How much bigger the hotel fronts look: used for the 2D fallback zoom.
    zoom: Math.min(hotels / (hotels - travel), 12),
  };
}

// Camera position and look-at point for the 3D scene.
//   distance: the camera's starting distance from the picture plane
//   plane:    [width, height] of the picture plane
//   pointer:  { x, y } in -0.5..0.5, for a small parallax
export function cameraAt(state, distance, plane, pointer, shot = SHOT) {
  // Point on the picture plane the camera flies towards.
  const fx = (shot.focus.u - 0.5) * plane[0];
  const fy = (0.5 - shot.focus.v) * plane[1];

  // Travel along the line from the start position to that point.
  const eye = [fx * state.travel, fy * state.travel, distance * (1 - state.travel)];

  // Start looking straight ahead, end looking along the direction of travel,
  // which brings the gap to the centre of the frame.
  const length = Math.hypot(fx, fy, distance);
  const pan = state.move * state.move * (3 - 2 * state.move);
  const dir = [(fx / length) * pan, (fy / length) * pan, -1 + (1 - distance / length) * pan];
  const dirLength = Math.hypot(dir[0], dir[1], dir[2]);

  // Look at a point at the depth of the hotel fronts, so they hold still
  // while the pointer moves the camera sideways.
  const reach = Math.max(0.04, fractionAt(shot.pivotNearness, shot) - state.travel) * distance;
  const target = [
    eye[0] + (dir[0] / dirLength) * reach,
    eye[1] + (dir[1] / dirLength) * reach,
    eye[2] + (dir[2] / dirLength) * reach,
  ];

  // Parallax fades out as the camera gets close, where it would feel too strong.
  const sway = distance * 0.03 * (1 - state.move);
  eye[0] += pointer.x * sway;
  eye[1] -= pointer.y * sway * 0.6;

  return { eye, target };
}
