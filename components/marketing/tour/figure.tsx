"use client";

import { createContext, type ReactNode, useContext } from "react";

import type { Figure } from "@/lib/body/figure";

const FigureContext = createContext<Figure | null>(null);

/**
 * Hands the body figure (`tourFigure`, server-only path data) to the Metrics
 * mock, wherever it sits below a phone. Wrap the phone once: the screens swap
 * under it.
 */
export const MockFigureProvider = ({
  figure,
  children,
}: {
  figure: Figure;
  children: ReactNode;
}) => (
  <FigureContext.Provider value={figure}>{children}</FigureContext.Provider>
);

/** The figure, or null outside a provider (the map then keeps its box empty). */
export const useMockFigure = (): Figure | null => useContext(FigureContext);
