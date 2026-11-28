/** What a drag carries: data by format, such as `text/plain`, and any files. */
export interface DragPayload {
  data?: Record<string, string>;
  files?: File[];
}

/**
 * Fires a drag event at `target` carrying a real DataTransfer, as dragging from another page or
 * the desktop would. Playwright can't drag between pages or from the desktop, so the events are
 * built here. Returns the event, to check whether the page cancelled it.
 */
export function drag(
  type: string,
  target: Element,
  { data = {}, files = [] }: DragPayload = {},
): DragEvent {
  const dataTransfer = new DataTransfer();
  for (const [format, value] of Object.entries(data)) dataTransfer.setData(format, value);
  for (const file of files) dataTransfer.items.add(file);
  const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer });
  target.dispatchEvent(event);
  return event;
}
