import { useState } from "react";
import { useCopyToClipboard, useShare } from "@luffyts/react-honey-hooks";
import { Button, Hint, Panel } from "../components/demo";

const RECIPE = {
  title: "Honey lemon tea",
  text: "Warm water, a spoon of honey and a squeeze of lemon.",
  url: "https://abdelfatah-ashour.github.io/react-honey-hooks/",
};

/** A recipe card that shares through the device's share sheet, or copies the link instead. */
export default function UseShareDemo() {
  const { share, isSupported, error } = useShare();
  const { copy, copied } = useCopyToClipboard();
  const [shared, setShared] = useState(false);

  return (
    <div className="demo-stack">
      <div className="demo-row demo-wide">
        <Panel title={RECIPE.title}>
          <p>{RECIPE.text}</p>
          <div>
            {isSupported ? (
              <Button
                variant="primary"
                onClick={() => {
                  void share(RECIPE).then(setShared);
                }}
              >
                {shared ? "Shared!" : "Share"}
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={() => {
                  void copy(RECIPE.url);
                }}
              >
                {copied ? "Link copied!" : "Copy link"}
              </Button>
            )}
          </div>
        </Panel>
      </div>
      {error && (
        <div role="alert" className="demo-callout">
          <p>Couldn&apos;t share: {error.message}</p>
        </div>
      )}
      {!isSupported && (
        <Hint>This browser can&apos;t open a share sheet, so you can copy the link instead.</Hint>
      )}
    </div>
  );
}
