export const MAX_COMMENT_LENGTH = 1000;

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  comment: string | null;
  date: string;
}

export type ReviewAccess = 'signed-out' | 'not-purchased' | 'allowed';
