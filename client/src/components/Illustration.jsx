import { useId, useMemo } from 'react';
import { SCENE_KEYS, sceneMarkup, VIEW } from '../../../server/src/content/illustrations/pick.js';

/**
 * One of the DispatchDesk isometric illustrations (server/src/content/illustrations/scenes.js). Decorative: it repeats
 * what the text next to it says, so it is hidden from screen readers. Colors come from the --iso-* variables in
 * index.css and follow the theme. The markup is built by our own drawing code from fixed scene definitions (no user
 * or server data goes into it).
 */
export default function Illustration({ scene, className = '' }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const key = SCENE_KEYS.includes(scene) ? scene : 'desk';
  const html = useMemo(() => sceneMarkup(key, `iso${id}`), [key, id]);
  return <svg className={`iso ${className}`} viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden="true" focusable="false" data-scene={key} dangerouslySetInnerHTML={{ __html: html }} />;
}
