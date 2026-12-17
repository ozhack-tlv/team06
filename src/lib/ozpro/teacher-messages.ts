// Shared type for student -> teacher messages (used by the server code and by the screen).
export type TeacherMsg = {
  id: number;
  teacher: string;
  kind: "msg" | "lesson"; // a normal message, or a private lesson request
  body: string;
  date: string; // "YYYY-MM-DD"
};
