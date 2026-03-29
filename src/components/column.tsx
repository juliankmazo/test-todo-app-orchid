"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Todo, TodoStatus } from "@/lib/types";
import { TodoCard } from "./todo-card";

const STATUS_COLORS: Record<TodoStatus, string> = {
  todo: "bg-neutral-400 dark:bg-neutral-500",
  in_progress: "bg-yellow-500",
  done: "bg-green-500",
};

interface ColumnProps {
  id: TodoStatus;
  title: string;
  todos: Todo[];
  onDelete: (id: string) => void;
}

export function Column({ id, title, todos, onDelete }: ColumnProps) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div className="flex w-80 shrink-0 flex-col">
      <div className="mb-3 flex items-center gap-2 px-1">
        <span className={`h-2 w-2 rounded-full ${STATUS_COLORS[id]}`} />
        <h2 className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
          {title}
        </h2>
        <span className="text-xs text-neutral-400 dark:text-neutral-600">
          {todos.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className="flex min-h-[200px] flex-1 flex-col gap-2 rounded-lg"
      >
        <SortableContext
          items={todos.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {todos.map((todo) => (
            <TodoCard key={todo.id} todo={todo} onDelete={onDelete} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
