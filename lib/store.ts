import { N } from "./fold";

/**
 * Animation state shared between the DOM controls and the 3D scene.
 * Kept outside React so dragging doesn't re-render every frame.
 * f / target are physical slots (N-1 = the room right behind the front cover).
 */
export const book = {
  f: N - 1,
  target: N - 1,
  velocity: 0,
  open: 0,
  openTarget: 0,
  openVelocity: 0,
  dragging: false,
  reducedMotion: false,
  /** 0..1, how far the camera has moved in on a journal spot */
  zoom: 0,
  zoomTarget: 0,
  zoomVelocity: 0,
  /** world position of the spot being zoomed into */
  zoomAt: [0, 0.5, 0] as [number, number, number],
};
