import type { ComponentProps } from "react";

const variants = {
  primary: "button--primary",
  secondary: "button--secondary",
  outline: "button--outline button--secondary",
  danger: "button--outline button--danger",
} as const;

interface ButtonProps extends ComponentProps<"button"> {
  /** How strongly the button asks to be pressed: `primary` for the demo's main action. */
  variant?: keyof typeof variants;
}

/** A demo's button. It never submits a form unless it is given `type="submit"`. */
export function Button({
  variant = "secondary",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  const classes = ["button", variants[variant], "demo-button", className].filter(Boolean);
  return <button {...props} type={type} className={classes.join(" ")} />;
}
