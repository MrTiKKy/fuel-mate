"use client";

import { useCallback, useRef } from "react";

type LongPressOptions = {
  onLongPress: () => void;
  /** Optional click handler when not using a native Link/button. */
  onClick?: () => void;
  delay?: number;
};

/**
 * Pointer long-press for overflow menus. When the gesture was a long-press,
 * the subsequent click is suppressed (`preventDefault`) so wrapping `<Link>`s
 * do not navigate.
 */
export function useLongPress({
  onLongPress,
  onClick,
  delay = 450,
}: LongPressOptions) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggered = useRef(false);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    longPressTriggered.current = false;
    clear();
    timerRef.current = setTimeout(() => {
      longPressTriggered.current = true;
      onLongPress();
    }, delay);
  }, [clear, delay, onLongPress]);

  const click = useCallback(
    (event?: React.MouseEvent | React.SyntheticEvent) => {
      if (longPressTriggered.current) {
        longPressTriggered.current = false;
        event?.preventDefault();
        event?.stopPropagation();
        return;
      }
      onClick?.();
    },
    [onClick],
  );

  return {
    onPointerDown: start,
    onPointerUp: clear,
    onPointerLeave: clear,
    onPointerCancel: clear,
    onClick: click,
    onContextMenu: (event: React.MouseEvent) => {
      event.preventDefault();
      onLongPress();
    },
  };
}
