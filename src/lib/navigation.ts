/** The last screen shown in this visit, used for slide direction and Back. */
let last: string | null = null;
let visited = 0;

export const lastPath = () => last;
/** True once there is an in-app screen to go back to. */
export const canGoBack = () => visited > 1;

export function recordPath(path: string) {
  if (path !== last) visited++;
  last = path;
}
