import { useState } from "react";
import { useCopyToClipboard, useShare } from "react-honey-hooks";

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
    <div>
      <p>
        <strong>{RECIPE.title}</strong>: {RECIPE.text}
      </p>
      {isSupported ? (
        <button
          type="button"
          className="button button--sm button--primary"
          onClick={() => {
            void share(RECIPE).then(setShared);
          }}
        >
          {shared ? "Shared!" : "Share"}
        </button>
      ) : (
        <button
          type="button"
          className="button button--sm button--secondary"
          onClick={() => {
            void copy(RECIPE.url);
          }}
        >
          {copied ? "Link copied!" : "Copy link"}
        </button>
      )}
      {!isSupported && (
        <p className="margin-top--sm">
          This browser can&apos;t open a share sheet, so you can copy the link instead.
        </p>
      )}
      {error && (
        <p role="alert" className="margin-top--sm">
          Couldn&apos;t share: {error.message}
        </p>
      )}
    </div>
  );
}
