"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Todo, TodoStatus, COLUMNS } from "@/lib/types";
import { Column } from "./column";
import { TodoCard } from "./todo-card";
import { AddTodo } from "./add-todo";

export function Board() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const fetchTodos = useCallback(async () => {
    const res = await fetch("/api/todos");
    if (res.ok) {
      setTodos(await res.json());
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const getColumnTodos = (status: TodoStatus) =>
    todos.filter((t) => t.status === status);

  const activeTodo = activeId ? todos.find((t) => t.id === activeId) : null;

  const handleAdd = async (title: string, description?: string) => {
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description }),
    });

    if (res.ok) {
      const todo = await res.json();
      setTodos((prev) => [...prev, todo]);
    }
  };

  const handleDelete = async (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/todos/${id}`, { method: "DELETE" });
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeItem = todos.find((t) => t.id === active.id);
    if (!activeItem) return;

    // Determine target column: either the droppable column itself or the column of the item we're over
    const overItem = todos.find((t) => t.id === over.id);
    const targetStatus = overItem
      ? overItem.status
      : (over.id as TodoStatus);

    if (
      targetStatus &&
      COLUMNS.some((c) => c.id === targetStatus) &&
      activeItem.status !== targetStatus
    ) {
      setTodos((prev) =>
        prev.map((t) =>
          t.id === activeItem.id ? { ...t, status: targetStatus } : t
        )
      );
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const activeItem = todos.find((t) => t.id === active.id);
    if (!activeItem) return;

    // Handle reordering within same column
    const overItem = todos.find((t) => t.id === over.id);
    if (overItem && activeItem.status === overItem.status && active.id !== over.id) {
      const columnTodos = getColumnTodos(activeItem.status);
      const oldIndex = columnTodos.findIndex((t) => t.id === active.id);
      const newIndex = columnTodos.findIndex((t) => t.id === over.id);
      const reordered = arrayMove(columnTodos, oldIndex, newIndex);

      setTodos((prev) => {
        const others = prev.filter((t) => t.status !== activeItem.status);
        return [...others, ...reordered];
      });
    }

    // Persist the status change
    await fetch(`/api/todos/${activeItem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: activeItem.status }),
    });
  };

  return (
    <div className="flex h-full gap-6 overflow-x-auto p-6">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {COLUMNS.map((col) => (
          <div key={col.id} className="flex flex-col gap-3">
            <Column
              id={col.id}
              title={col.title}
              todos={getColumnTodos(col.id)}
              onDelete={handleDelete}
            />
            {col.id === "todo" && <AddTodo onAdd={handleAdd} />}
          </div>
        ))}

        <DragOverlay>
          {activeTodo ? (
            <TodoCard todo={activeTodo} onDelete={() => {}} />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
