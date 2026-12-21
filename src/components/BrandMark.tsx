interface BrandMarkProps {
  readonly size?: number;
  readonly variant?: "color" | "dark" | "mono";
  readonly className?: string;
}

const C_PATH =
  "M81.8 13.6H31.0L15.6 30.2V69.8L31.0 86.4H81.8V71.3H39.2L31.2 62.7V37.3L39.2 28.7H81.8Z";

const CHEVRON_PATH = "M52.8 34.7H70.0L84.7 50.0L70.0 65.3H52.8L67.3 50.0Z";

export function BrandMark({
  size = 36,
  variant = "color",
  className,
}: BrandMarkProps) {
  const bg =
    variant === "mono"
      ? "#0F172A"
      : variant === "dark"
        ? "#FFFFFF"
        : "#EE1A21";
  const fg = variant === "dark" ? "#EE1A21" : "#FFFFFF";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect width="100" height="100" fill={bg} />
      <path d={C_PATH} fill={fg} />
      <path d={CHEVRON_PATH} fill={fg} />
    </svg>
  );
}
