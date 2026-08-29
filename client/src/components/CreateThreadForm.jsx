import { useState } from "react";
// Import TanStack Query hooks
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createThread } from "../services/threads.service";

export default function CreateThreadForm() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  // Get the query client instance
  const queryClient = useQueryClient();

  // Set up the mutation hook
  const mutation = useMutation({
    mutationFn: createThread, // Pass function reference
    onSuccess: () => {
      // Invalidate the cache so the list refetches automatically
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      // Clear form inputs
      setTitle("");
      setBody("");
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    // Fire the mutation with form data
    mutation.mutate({ title, body });
  }

  return (
    <form onSubmit={handleSubmit} className="thread-form">
      <h3>Create New Thread</h3>
      
      <div className="form-group">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Thread Title"
        />
      </div>

      <div className="form-group">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Thread Body"
        />
      </div>

      {/* Disable button while pending to prevent double-submits */}
      <button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Posting..." : "Post thread"}
      </button>

      {/* Render inline error if request fails */}
      {mutation.isError && (
        <p className="error-message">
          {mutation.error?.response?.data?.message || mutation.error.message}
        </p>
      )}
    </form>
  );
}