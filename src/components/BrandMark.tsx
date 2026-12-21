interface BrandMarkProps {
  readonly size?: number;
  readonly variant?: "color" | "dark" | "mono";
  readonly className?: string;
}

const REQUEST_PATH =
  "M6 2H16Q18.25 2 18.25 4.25V12.75Q18.25 14.25 16.75 14.25H11.75Q10.25 14.25 10.25 15.75V21.75Q10.25 24 8 24H4.25Q2 24 2 21.75V6Q2 2 6 2Z";

const OFFER_PATH =
  "M26 30H16Q13.75 30 13.75 27.75V19.25Q13.75 17.75 15.25 17.75H20.25Q21.75 17.75 21.75 16.25V10.25Q21.75 8 24 8H27.75Q30 8 30 10.25V26Q30 30 26 30Z";

export function BrandMark({
  size = 34,
  variant = "color",
  className,
}: BrandMarkProps) {
  const requestFill =
    variant === "mono"
      ? "currentColor"
      : variant === "dark"
        ? "#F8FAFC"
        : "#0F1F3D";

  const offerFill =
    variant === "mono"
      ? "currentColor"
      : variant === "dark"
        ? "#60A5FA"
        : "#1D4ED8";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={REQUEST_PATH} fill={requestFill} />
      <path d={OFFER_PATH} fill={offerFill} />
    </svg>
  );
}
