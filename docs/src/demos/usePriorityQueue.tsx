import { useState } from "react";
import { usePriorityQueue } from "@luffyts/react-honey-hooks";
import { Button, Field, List, Pill, Readout } from "../components/demo";

const levels = {
  1: { label: "High", tone: "danger" },
  2: { label: "Medium", tone: "warning" },
  3: { label: "Low", tone: "neutral" },
} as const;

type Level = keyof typeof levels;

interface Task {
  title: string;
  priority: Level; // 1 is the most urgent
}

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
  const [priority, setPriority] = useState<Level>(2);
  const [doing, setDoing] = useState<Task | null>(null);

  return (
    <div className="demo-stack">
      <form
        className="demo-row demo-row--end"
        onSubmit={(event) => {
          event.preventDefault();
          if (title.trim() !== "") push({ title: title.trim(), priority });
          setTitle("");
        }}
      >
        <Field label="Task">
          <input
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
            }}
          />
        </Field>
        <Field label="Priority">
          <select
            value={priority}
            onChange={(event) => {
              setPriority(Number(event.target.value) as Level);
            }}
          >
            {([1, 2, 3] as const).map((level) => (
              <option key={level} value={level}>
                {levels[level].label}
              </option>
            ))}
          </select>
        </Field>
        <Button type="submit">Add</Button>
      </form>
      <List label="Tasks" empty="No tasks left" ordered>
        {items.map((task, index) => (
          <li key={`${task.title}-${String(index)}`}>
            {task.title}
            <span className="demo-list__actions">
              <Pill tone={levels[task.priority].tone}>{levels[task.priority].label}</Pill>
            </span>
          </li>
        ))}
      </List>
      <div className="demo-row demo-row--end">
        <Button
          variant="primary"
          disabled={items.length === 0}
          onClick={() => {
            setDoing(pop() ?? null);
          }}
        >
          Start next task
        </Button>
        <Readout label="Working on">{doing === null ? "Nothing yet" : doing.title}</Readout>
      </div>
    </div>
  );
}
