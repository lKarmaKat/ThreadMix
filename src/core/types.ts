/** Ce que le chat laisse voir d'un message. L'extension ne montre jamais plus. */
export type Visibility = 'visible' | 'dimmed' | 'hidden';

export interface ChatMessage {
  id: string;
  /** Millisecondes depuis l'époque Unix. */
  timestamp: number;
  author: string;
  authorLogin?: string;
  authorColor?: string;
  /** `null` quand le message n'a jamais été vu. */
  text: string | null;
  /** Reconstitué à partir d'une réponse : son heure est inconnue. */
  unseen?: boolean;
  visibility: Visibility;
  /** Rattachement déduit d'un « @pseudo » tapé à la main, posé par le regroupement. */
  mention?: { parentId: string; parentAuthor: string };
  reply?: {
    parentId: string;
    rootId: string;
    parentAuthor: string;
    parentText: string | null;
    parentDeleted: boolean;
    rootAuthor: string;
  };
}
