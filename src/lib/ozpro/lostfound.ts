// Shared lost-and-found types (used by the server code and by the screen).
export type LfComment = { id: number; author: string; body: string; date: string };
export type LfItem = {
  id: number;
  title: string;
  description: string;
  location: string;
  date: string; // found on, "YYYY-MM-DD"
  postedBy: string;
  icon: string;
  color: string;
  image: string | null; // data URL
  status: "open" | "claimed";
  comments: LfComment[];
};

export const MAX_IMAGE_CHARS = 400_000; // ~300KB photo after resizing in the browser
