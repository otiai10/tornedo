import { useState } from 'react';
import type { ChangeEvent, FormEvent, RefObject } from 'react';
import type { TaskCreatePayload } from '../../common/types';

type TodoInputProps = {
  onSubmit: (payload: TaskCreatePayload) => Promise<void> | void;
  disabled?: boolean;
  inputRef?: RefObject<HTMLInputElement>;
};

const initialForm: TaskCreatePayload = {
  title: '',
  notes: '',
};

export function TodoInput({ onSubmit, disabled = false, inputRef }: TodoInputProps) {
  const [form, setForm] = useState(initialForm);
  const [showNotes, setShowNotes] = useState(false);

  const reset = () => {
    setForm(initialForm);
    setShowNotes(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.title.trim()) {
      return;
    }

    await onSubmit({
      title: form.title,
      notes: form.notes?.trim() ? form.notes : undefined,
    });
    reset();
  };

  return (
    <form className="todo-input" onSubmit={handleSubmit}>
      <div className="todo-input__row">
        <input
          ref={inputRef}
          className="todo-input__title"
          type="text"
          placeholder="Add a task..."
          value={form.title}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          disabled={disabled}
          aria-label="Task title"
        />
        <button
          type="button"
          className="todo-input__toggle-notes"
          onClick={() => setShowNotes((prev) => !prev)}
          disabled={disabled}
          aria-pressed={showNotes}
        >
          {showNotes ? 'Hide notes' : 'Add notes'}
        </button>
        <button type="submit" className="todo-input__submit" disabled={disabled || !form.title.trim()}>
          Add
        </button>
      </div>
      {showNotes && (
        <textarea
          className="todo-input__notes"
          value={form.notes}
          onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
          disabled={disabled}
          placeholder="Details, links, references..."
          aria-label="Task notes"
        />
      )}
    </form>
  );
}
