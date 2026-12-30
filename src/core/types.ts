export interface ChatMessage {
  id: string;
  /** Millisecondes depuis l'époque Unix. */
  timestamp: number;
  reply?: { parentId: string; rootId: string };
}
