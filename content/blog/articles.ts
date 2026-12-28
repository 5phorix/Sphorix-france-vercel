export type Article = {
  slug: string;
  topic: string;
  title: string;
  summary: string;
  body: string[];
  /** Passe à true uniquement après votre relecture et votre accord. */
  approved: boolean;
  publishOn: string; // AAAA-MM-JJ
};

export const articles: Article[] = [];
