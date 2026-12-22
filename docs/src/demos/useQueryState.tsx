import { useQueryState } from "@luffyts/react-honey-hooks";
import { Button, Hint, List, Readout } from "../components/demo";

const diets = [
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "gluten-free", label: "Gluten-free" },
];

const recipes = [
  { name: "Lentil soup", diets: ["vegetarian", "vegan", "gluten-free"] },
  { name: "Margherita pizza", diets: ["vegetarian"] },
  { name: "Chickpea curry", diets: ["vegetarian", "vegan", "gluten-free"] },
  { name: "Grilled salmon", diets: ["gluten-free"] },
  { name: "Mushroom risotto", diets: ["vegetarian", "gluten-free"] },
  { name: "Beef lasagne", diets: [] },
];

/** Recipe filter chips kept in the URL as repeated `?diet=`, so Back undoes each one. */
export default function UseQueryStateDemo() {
  const [{ getAll }, setQuery] = useQueryState<"diet">();
  const chosen = getAll("diet");
  const shown = recipes.filter((recipe) => chosen.every((diet) => recipe.diets.includes(diet)));

  function toggle(diet: string) {
    const next = chosen.includes(diet)
      ? chosen.filter((value) => value !== diet)
      : [...chosen, diet];
    setQuery({ diet: next }, { mode: "push" });
  }

  return (
    <div className="demo-stack">
      <div role="group" aria-label="Diet" className="demo-row">
        {diets.map(({ value, label }) => {
          const on = chosen.includes(value);
          return (
            <Button
              key={value}
              variant={on ? "primary" : "outline"}
              aria-pressed={on}
              onClick={() => {
                toggle(value);
              }}
            >
              {label}
            </Button>
          );
        })}
        <Button
          variant="danger"
          disabled={chosen.length === 0}
          onClick={() => {
            setQuery({ diet: null });
          }}
        >
          Clear filters
        </Button>
      </div>
      <Readout label="Showing">
        {shown.length} of {recipes.length} recipes
      </Readout>
      <List label="Recipes" empty="No recipe fits every diet.">
        {shown.map((recipe) => (
          <li key={recipe.name}>{recipe.name}</li>
        ))}
      </List>
      <Hint>
        Watch the address bar: each chip adds a <code>?diet=</code> history entry, so Back undoes
        it. Clear filters replaces the entry instead.
      </Hint>
    </div>
  );
}
