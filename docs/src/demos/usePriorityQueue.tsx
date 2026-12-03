import { useState } from "react";
import { usePriorityQueue } from "react-honey-hooks";

interface Task {
  title: string;
  priority: number; // 1 is the most urgent
}

const labels = ["", "High", "Medium", "Low"];

/** A to-do list that always hands you the most urgent task, oldest first among equals. */
export default function UsePriorityQueueDemo() {
  const { items, push, pop } = usePriorityQueue(
    (a: Task, b: Task) => a.priority - b.priority,
    [
      { title: "Reply to email", priority: 3 },
      { title: "Fix login bug", priority: 1 },
    ],
  );
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState(2);
  const [doing, setDoing] = useState<Task | null>(null);

  return (
    <div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (title.trim() !== "") push({ title: title.trim(), priority });
          setTitle("");
        }}
      >
        <label>
          Task{" "}
          <input
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
            }}
          />
        </label>{" "}
        <label>
          Priority{" "}
          <select
            value={priority}
            onChange={(event) => {
              setPriority(Number(event.target.value));
            }}
          >
            {[1, 2, 3].map((level) => (
              <option key={level} value={level}>
                {labels[level]}
              </option>
            ))}
          </select>
        </label>{" "}
        <button type="submit" className="button button--sm button--secondary">
          Add
        </button>
      </form>
      <ol aria-label="Tasks" className="margin-top--sm">
        {items.map((task, index) => (
          <li key={`${task.title}-${String(index)}`}>
            {task.title} ({labels[task.priority]})
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="button button--sm button--primary"
        disabled={items.length === 0}
        onClick={() => {
          setDoing(pop() ?? null);
        }}
      >
        Start next task
      </button>
      <p role="status" className="margin-top--sm">
        {doing === null ? "Nothing started" : `Working on: ${doing.title}`}
      </p>
    </div>
  );
}
