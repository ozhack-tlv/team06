// Shared Moed B type (used by the server code and by the screen).
export type MoedBStatus = "pending" | "approved" | "rejected";
export type MoedBRequest = {
  id: number;
  grade: string;
  cls: string;
  studentName: string;
  examTitle: string;
  examDate: string; // "YYYY-MM-DD"
  moedbDate: string; // "YYYY-MM-DD"
  reason: string;
  status: MoedBStatus;
};
