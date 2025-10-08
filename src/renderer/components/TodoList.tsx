import type { Task } from '../../common/types';

type TodoListProps = {
  tasks: Task[];
  selectedTaskId?: string;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
};

export function TodoList({ tasks, selectedTaskId, onToggle, onDelete, onSelect }: TodoListProps) {
  if (tasks.length === 0) {
    return <p className="todo-list__empty">You have no tasks. Add one above to get started.</p>;
  }

  return (
    <ul className="todo-list" role="listbox" aria-label="Tasks">
      {tasks.map((task) => {
        const isSelected = task.id === selectedTaskId;
        return (
          <li
            key={task.id}
            className={`todo-list__item${task.completed ? ' todo-list__item--completed' : ''}${isSelected ? ' todo-list__item--selected' : ''}`}
            aria-selected={isSelected}
            tabIndex={0}
            onClick={() => onSelect(task.id)}
            onFocus={() => onSelect(task.id)}
          >
            <div className="todo-list__item-header">
              <label className="todo-list__checkbox">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => onToggle(task.id)}
                  aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                />
                <span />
              </label>
              <div className="todo-list__content">
                <h3>{task.title}</h3>
                {task.notes && <p>{task.notes}</p>}
              </div>
              <button
                className="todo-list__delete"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(task.id);
                }}
                aria-label={`Delete ${task.title}`}
              >
                Delete
              </button>
            </div>
            <time className="todo-list__timestamp" dateTime={task.updatedAt}>
              Updated {new Date(task.updatedAt).toLocaleString()}
            </time>
          </li>
        );
      })}
    </ul>
  );
}
