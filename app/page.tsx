"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [todos, setTodos] = useState<string[]>([]);
  const [input, setInput] = useState("");

  const fetchTodos = async () => {
    const res = await fetch("/api/todos");
    const data = await res.json();
    setTodos(data);
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const addTodo = async () => {
    if (!input) return;
    await fetch("/api/todos", {
      method: "POST",
      body: JSON.stringify({ text: input }),
    });
    setInput("");
    fetchTodos();
  };

  const deleteTodo = async (index: number) => {
    await fetch("/api/todos", {
      method: "DELETE",
      body: JSON.stringify({ index }),
    });
    fetchTodos();
  };

  return (
    <main className="flex flex-col items-center p-10 gap-6">
      <h1 className="text-3xl font-bold">Todo App</h1>

      <div className="flex gap-2">
        <input
          className="border px-3 py-2"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter todo"
        />
        <button onClick={addTodo} className="bg-blue-500 text-white px-4">
          Add
        </button>
      </div>

      <ul className="flex flex-col gap-2">
        {todos.map((todo, i) => (
          <li
            key={i}
            className="flex justify-between border px-4 py-2 w-80"
          >
            {todo}
            <button onClick={() => deleteTodo(i)}>❌</button>
          </li>
        ))}
      </ul>
    </main>
  );
}