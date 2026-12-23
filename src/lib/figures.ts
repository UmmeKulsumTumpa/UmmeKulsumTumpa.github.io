/** Drawings a content entry can name with `figure:` (src/components/Figure.astro renders them). */
export const figureNames = ['adaptive', 'agent', 'paper', 'method', 'chatbot', 'chess', 'wumpus'] as const;
export type FigureName = (typeof figureNames)[number];
