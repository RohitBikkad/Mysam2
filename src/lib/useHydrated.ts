"use client";

import * as React from "react";

const emptySubscribe = () => () => {};

export function useHydrated(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
