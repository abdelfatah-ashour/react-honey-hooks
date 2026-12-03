import "react";

declare module "react" {
  /** Lets a demo pass a runtime value to its CSS as a custom property, such as `--spot-x`. */
  interface CSSProperties {
    [property: `--${string}`]: string | number | undefined;
  }
}
