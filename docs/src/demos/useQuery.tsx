import { useQuery } from "@luffyts/react-honey-hooks";
import { Hint, List, Readout } from "../components/demo";

const products = [
  { name: "Wildflower honey", tags: ["new"] },
  { name: "Manuka honey", tags: ["sale"] },
  { name: "Honey gift box", tags: ["new", "sale"] },
  { name: "Beeswax candle", tags: ["new", "sale"] },
  { name: "Wooden honey dipper", tags: [] },
];

/** Plain links, so each search loads the page with a new URL for `useQuery` to read. */
const searches = [
  { label: "Honey", href: "?q=honey" },
  { label: "On sale", href: "?tag=sale" },
  { label: "New honey on sale", href: "?q=honey&tag=new&tag=sale" },
  { label: "Clear the search", href: "?" },
];

/** A shop's search results, read from `?q=` and every `?tag=` in the page's URL. */
export default function UseQueryDemo() {
  const { params, getAll } = useQuery<"q" | "tag">();
  const search = params.q?.trim().toLowerCase() ?? "";
  const tags = getAll("tag");
  const results = products.filter(
    (product) =>
      product.name.toLowerCase().includes(search) &&
      tags.every((tag) => product.tags.includes(tag)),
  );

  return (
    <div className="demo-stack">
      <nav aria-label="Searches to try" className="demo-row">
        {searches.map(({ label, href }) => (
          <a key={href} href={href} className="button button--secondary demo-button">
            {label}
          </a>
        ))}
      </nav>
      <div className="demo-row">
        <Readout label="Searching for">{params.q ?? "everything"}</Readout>
        <Readout label="Tags">{tags.length > 0 ? tags.join(", ") : "any"}</Readout>
      </div>
      <List label="Results" empty="No products match.">
        {results.map((product) => (
          <li key={product.name}>{product.name}</li>
        ))}
      </List>
      <Hint>
        Each search is a plain link that loads this page with a new query string for{" "}
        <code>useQuery</code> to read. Back and Forward step through your searches.
      </Hint>
    </div>
  );
}
