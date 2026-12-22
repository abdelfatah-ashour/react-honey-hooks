import { useResponsive } from "@luffyts/react-honey-hooks";
import { Hint, List, Pill, Readout } from "../components/demo";

const breakpoints = [
  { name: "xs", width: 0 },
  { name: "sm", width: 576 },
  { name: "md", width: 768 },
  { name: "lg", width: 992 },
  { name: "xl", width: 1200 },
] as const;

const honeys = ["Acacia", "Clover", "Heather", "Manuka"];

/** A shop's grid of honeys that gains a column at each breakpoint the window reaches. */
export default function UseResponsiveDemo() {
  const reached = useResponsive();
  const current = breakpoints.filter(({ name }) => reached[name]).pop()?.name ?? "none";
  const columns = reached.xl ? 4 : reached.lg ? 3 : reached.md ? 2 : 1;

  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Readout label="Breakpoint">{current}</Readout>
        <Readout label="Columns">{columns}</Readout>
      </div>
      <ul aria-label="Honeys" className="demo-grid" style={{ "--demo-columns": columns }}>
        {honeys.map((honey) => (
          <li key={honey}>{honey}</li>
        ))}
      </ul>
      <List label="Breakpoints" empty="No breakpoints.">
        {breakpoints.map(({ name, width }) => (
          <li key={name}>
            <span>
              <code>{name}</code> from {width} px
            </span>
            <span className="demo-list__actions">
              <Pill tone={reached[name] ? "success" : "neutral"}>
                {reached[name] ? "Reached" : "Not yet"}
              </Pill>
            </span>
          </li>
        ))}
      </List>
      <Hint>Resize the window to watch the grid gain and lose columns.</Hint>
    </div>
  );
}
