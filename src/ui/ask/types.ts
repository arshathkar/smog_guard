export interface ProposedOp {
  op: string;
  [key: string]: unknown;
}

export interface AskMessage {
  role: "user" | "assistant";
  content: string;
  citations?: string[];
  ops?: ProposedOp[];
  isEmergency?: boolean;
  isMedical?: boolean;
}
