import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import "./App.css";

interface Todo {
  id: number;
  title: string;
  status: string;
  problem_desc?: string;
  ai_recommendation?: string;
}

// Axios instance configured for API calls
const api = axios.create({
  baseURL: "http://localhost:3000/api",
});

const fetchTodos = async (search: string) => {
  const { data } = await api.get<Todo[]>(`/todos?search=${search}`);
  return data;
};

const createTodo = async (title: string) => {
  const { data } = await api.post<Todo>("/todos", { title });
  return data;
};

const updateTodo = async ({
  id,
  status,
  problem_desc,
}: {
  id: number;
  status: string;
  problem_desc?: string;
}) => {
  const { data } = await api.patch<Todo>(`/todos/${id}`, { status, problem_desc });
  return data;
};

function App() {
  const [search, setSearch] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);
  const [problemDesc, setProblemDesc] = useState("");
  const queryClient = useQueryClient();

  const {
    data: todos,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["todos", search],
    queryFn: () => fetchTodos(search),
  });

  const createMutation = useMutation({
    mutationFn: createTodo,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["todos"] }),
    onError: (error) => console.error("Create todo error:", error),
  });

  const updateMutation = useMutation({
    mutationFn: updateTodo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      setSelectedTodo(null);
      setProblemDesc("");
    },
    onError: (error) => console.error("Update todo error:", error),
  });

  const handleAdd = () => {
    if (newTitle) {
      createMutation.mutate(newTitle);
      setNewTitle("");
    }
  };

  const handleUpdate = (todo: Todo, newStatus: string) => {
    void updateMutation.mutate({
      id: todo.id,
      status: newStatus,
      problem_desc: newStatus === "problem" ? problemDesc : undefined,
    });
  };

  const handleSelectTodo = (todo: Todo) => {
    setSelectedTodo(todo);
    setProblemDesc(todo.problem_desc || "");
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "created":
        return "status-badge status-created";
      case "on_going":
        return "status-badge status-on_going";
      case "completed":
        return "status-badge status-completed";
      case "problem":
        return "status-badge status-problem";
      default:
        return "status-badge";
    }
  };

  if (isLoading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">Error: {error.message}</div>;

  return (
    <div className="app-container">
      <div className="header">
        <h1>Todo App</h1>
      </div>

      <div className="add-todo-section">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="New Todo Title"
        />
        <button onClick={handleAdd}>Add Todo</button>
      </div>

      <div className="search-section">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Todos"
        />
      </div>

      <div className="todos-table">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {todos?.map((todo, index) => (
              <tr key={todo.id}>
                <td>{index + 1}</td>
                <td>{todo.title}</td>
                <td>
                  <span className={getStatusBadgeClass(todo.status)}>
                    {todo.status.replace("_", " ")}
                  </span>
                </td>
                <td>
                  <button className="action-button" onClick={() => handleSelectTodo(todo)}>
                    Details/Update
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedTodo && (
        <div className="detail-section">
          <h2>Todo Details: {selectedTodo.title}</h2>
          <p>
            <strong>Status:</strong>{" "}
            <span className={getStatusBadgeClass(selectedTodo.status)}>
              {selectedTodo.status.replace("_", " ")}
            </span>
          </p>
          <p>
            <strong>Problem Description:</strong> {selectedTodo.problem_desc || "N/A"}
          </p>
          {selectedTodo.ai_recommendation && (
            <p>
              <strong>AI Recommendation:</strong> {selectedTodo.ai_recommendation}
            </p>
          )}

          <div>
            <label htmlFor="status-select">Update Status:</label>
            <select
              id="status-select"
              onChange={(e) => handleUpdate(selectedTodo, e.target.value)}
              value={selectedTodo.status}
            >
              <option value="created">Created</option>
              <option value="on_going">On Going</option>
              <option value="completed">Completed</option>
              <option value="problem">Problem</option>
            </select>
          </div>

          {selectedTodo.status === "problem" && (
            <div>
              <label htmlFor="problem-desc">Problem Description:</label>
              <input
                id="problem-desc"
                type="text"
                value={problemDesc}
                onChange={(e) => setProblemDesc(e.target.value)}
                placeholder="Describe the problem"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
