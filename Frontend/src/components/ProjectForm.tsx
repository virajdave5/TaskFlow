import { useState } from "react";
import type { FormEvent } from "react";
import type { Project } from "../types/project";

interface ProjectFormProps {
  initialProject?: Project;
  onSave: (name: string, description: string) => void;
  onCancel: () => void;
}

function ProjectForm({
  initialProject,
  onSave,
  onCancel,
}: ProjectFormProps) {
  const [name, setName] = useState(initialProject?.name ?? "");
  const [description, setDescription] = useState(
    initialProject?.description ?? ""
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) return;

    onSave(trimmedName, description.trim());
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-7 shadow-2xl dark:border-stone-700 dark:bg-stone-900"
      >
        <h2 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
          {initialProject ? "Edit project" : "Create project"}
        </h2>

        <p className="mt-2 text-base text-stone-500 dark:text-stone-400">
          {initialProject
            ? "Update your project details."
            : "Give your project a name and description."}
        </p>

        <div className="mt-7">
          <label
            htmlFor="project-name"
            className="block text-base font-medium text-stone-700 dark:text-stone-300"
          >
            Project name
          </label>

          <input
            id="project-name"
            autoFocus
            required
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter project name"
            className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3.5 text-base text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:placeholder:text-stone-600 dark:focus:border-stone-400 dark:focus:ring-stone-800"
          />
        </div>

        <div className="mt-6">
          <label
            htmlFor="project-description"
            className="block text-base font-medium text-stone-700 dark:text-stone-300"
          >
            Description
          </label>

          <textarea
            id="project-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe your project..."
            rows={4}
            maxLength={500}
            className="mt-2 w-full resize-none rounded-xl border border-stone-300 bg-white px-4 py-3.5 text-base leading-7 text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:placeholder:text-stone-600 dark:focus:border-stone-400 dark:focus:ring-stone-800"
          />
        </div>

        <div className="mt-8 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl px-5 py-3 text-base font-medium text-stone-600 transition hover:bg-stone-200/70 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!name.trim()}
            className="rounded-xl bg-indigo-700 px-6 py-3 text-base font-medium text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-indigo-400 dark:text-slate-950 dark:hover:bg-indigo-300"
          >
            {initialProject ? "Save changes" : "Create project"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProjectForm;
