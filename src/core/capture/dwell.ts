export type DwellEvent =
  | { type: "input"; at: number }
  | { type: "visibility"; visible: boolean; at: number }
  | { type: "focus"; focused: boolean; at: number }
  | { type: "scroll"; percent: number; shortPage: boolean; at: number }
  | { type: "route-change"; at: number }
  | { type: "tick"; at: number };

export interface DwellConfig {
  minDwellSeconds: number;
  minScrollPercent: number;
  minWords: number;
}

export interface DwellState {
  visible: boolean;
  focused: boolean;
  lastInputAt: number;
  activeMilliseconds: number;
  lastTickAt: number;
  scrollQualified: boolean;
  thresholdReached: boolean;
}

export function initialDwellState(
  at: number,
  visible: boolean,
  focused: boolean,
): DwellState {
  return {
    visible,
    focused,
    lastInputAt: at,
    activeMilliseconds: 0,
    lastTickAt: at,
    scrollQualified: false,
    thresholdReached: false,
  };
}

export function updateDwell(
  state: DwellState,
  event: DwellEvent,
  config: DwellConfig,
  words: number,
): DwellState {
  const elapsed = Math.max(0, event.at - state.lastTickAt);
  const active =
    state.visible && state.focused && event.at - state.lastInputAt <= 30_000;
  let next: DwellState = {
    ...state,
    activeMilliseconds: state.activeMilliseconds + (active ? elapsed : 0),
    lastTickAt: event.at,
  };
  if (event.type === "input") next.lastInputAt = event.at;
  if (event.type === "visibility") next.visible = event.visible;
  if (event.type === "focus") next.focused = event.focused;
  if (event.type === "scroll")
    next.scrollQualified ||=
      event.percent >= config.minScrollPercent || event.shortPage;
  if (event.type === "route-change")
    next = initialDwellState(event.at, state.visible, state.focused);
  next.thresholdReached =
    next.thresholdReached ||
    (next.activeMilliseconds >= config.minDwellSeconds * 1000 &&
      next.scrollQualified &&
      words >= config.minWords);
  return next;
}
