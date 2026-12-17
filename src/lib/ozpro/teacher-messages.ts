// Shared type for student <-> teacher messages (used by the server code and by the screens).
export type TeacherMsg = {
  id: number;
  teacher: string;
  kind: "msg" | "lesson"; // a normal message, or a private lesson request
  fromTeacher: boolean;
  body: string;
  date: string; // "YYYY-MM-DD"
};
