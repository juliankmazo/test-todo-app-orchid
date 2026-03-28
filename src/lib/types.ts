export type TodoStatus = "todo" | "in_progress" | "done";

export interface Todo {
  id: string;
  title: string;
  description: string | null;
  status: TodoStatus;
  order: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export const COLUMNS: { id: TodoStatus; title: string }[] = [
  { id: "todo", title: "Todo" },
  { id: "in_progress", title: "In Progress" },
  { id: "done", title: "Done" },
];
