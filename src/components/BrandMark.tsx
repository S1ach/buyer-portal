interface BrandProps {
  readonly variant?: "color" | "dark" | "mono";
  readonly className?: string;
}

interface BrandMarkProps extends BrandProps {
  readonly size?: number;
}

interface BrandLogotypeProps extends BrandProps {
  readonly height?: number;
}

const MARK_WINGS_PATH =
  "M13.5 13.6H11.2C9.6 13.6 8.7 12.7 8.2 10.6L6.6 3.5H1.2L3.3 11.7C4.0 14.3 5.2 15.5 7.0 16.0C5.1 16.6 3.9 17.8 3.2 20.4L1.0 28.5H6.5L8.2 21.5C8.7 19.3 9.6 18.4 11.2 18.4H13.5V13.6ZM18.5 13.6H20.8C22.4 13.6 23.3 12.7 23.8 10.6L25.4 3.5H30.8L28.7 11.7C28.0 14.3 26.8 15.5 25.0 16.0C26.9 16.6 28.1 17.8 28.8 20.4L31.0 28.5H25.5L23.8 21.5C23.3 19.3 22.4 18.4 20.8 18.4H18.5V13.6Z";

const MARK_MONO_PATH =
  "M13.3 3.5H18.7V13.6H20.8C22.4 13.6 23.3 12.7 23.8 10.6L25.4 3.5H30.8L28.7 11.7C28.0 14.3 26.8 15.5 25.0 16.0C26.9 16.6 28.1 17.8 28.8 20.4L31.0 28.5H25.5L23.8 21.5C23.3 19.3 22.4 18.4 20.8 18.4H18.7V28.5H13.3V18.4H11.2C9.6 18.4 8.7 19.3 8.2 21.5L6.5 28.5H1.0L3.2 20.4C3.9 17.8 5.1 16.6 7.0 16.0C5.2 15.5 4.0 14.3 3.3 11.7L1.2 3.5H6.6L8.2 10.6C8.7 12.7 9.6 13.6 11.2 13.6H13.3V3.5Z";

function resolveColors(variant: "color" | "dark" | "mono") {
  if (variant === "mono") {
    return { primary: "currentColor", accent: "currentColor" };
  }
  if (variant === "dark") {
    return { primary: "#F8FAFC", accent: "#60A5FA" };
  }
  return { primary: "#0F1F3D", accent: "#1D4ED8" };
}

export function BrandMark({
  size = 32,
  variant = "color",
  className,
}: BrandMarkProps) {
  const { primary, accent } = resolveColors(variant);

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
      {variant === "mono" ? (
        <path d={MARK_MONO_PATH} fill={primary} />
      ) : (
        <>
          <path d={MARK_WINGS_PATH} fill={primary} />
          <rect x="13.3" y="3.5" width="5.4" height="25" fill={accent} />
        </>
      )}
    </svg>
  );
}

export function BrandLogotype({
  height = 23,
  variant = "color",
  className,
}: BrandLogotypeProps) {
  const { primary, accent } = resolveColors(variant);
  const width = Math.round((height * 185) / 34);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 185 34"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <g fill={primary}>
        <path d="M20.7 11.8H15.8C15.0 8.8 13.3 7.2 10.9 7.2C7.2 7.2 5.0 10.5 5.0 17C5.0 23.5 7.2 26.8 10.9 26.8C13.4 26.8 15.1 25.2 15.9 22.1H20.8C19.8 27.6 16.3 30.7 10.8 30.7C4.2 30.7 0.3 25.4 0.3 17C0.3 8.6 4.2 3.3 10.8 3.3C16.2 3.3 19.7 6.3 20.7 11.8Z" />
        <path d="M23.4 9.8H28.0V17.9H34.4V9.8H39.0V30H34.4V21.6H28.0V30H23.4V9.8Z" />
        <path
          fillRule="evenodd"
          d="M42.3 15.7C42.7 11.6 45.7 9.4 50.4 9.4C55.4 9.4 58.0 12.0 58.0 16.8V30H53.7V27.6C52.4 29.5 50.3 30.5 47.6 30.5C43.7 30.5 41.2 28.2 41.2 24.4C41.2 20.4 44.0 18.2 49.0 17.8L53.5 17.4V16.4C53.5 14.1 52.2 12.9 49.9 12.9C47.8 12.9 46.6 14.0 46.4 15.7H42.3ZM53.5 20.6L49.7 21.0C47.0 21.2 45.7 22.3 45.7 24.1C45.7 25.9 47.0 27.0 49.0 27.0C51.6 27.0 53.5 25.2 53.5 22.5V20.6Z"
        />
        <path
          fillRule="evenodd"
          d="M77.4 3.4L75.9 7.2H69.0C66.0 7.2 64.7 8.6 64.6 12.1C66.0 10.3 68.2 9.4 70.8 9.4C75.5 9.4 78.6 13.4 78.6 20C78.6 26.6 75.2 30.5 69.6 30.5C63.8 30.5 60.4 26.4 60.4 18.6V13.8C60.4 6.5 63.4 3.4 69.4 3.4H77.4ZM69.6 26.9C72.4 26.9 73.9 24.4 73.9 20C73.9 15.5 72.4 13.0 69.6 13.0C66.7 13.0 65.0 15.5 65.0 20C65.0 24.4 66.7 26.9 69.6 26.9Z"
        />
        <path d="M92.0 18.0H89.8C88.3 18.0 87.4 17.2 86.9 15.3L85.5 9.8H80.8L82.6 16.4C83.3 18.5 84.3 19.6 85.9 20.0C84.2 20.5 83.1 21.6 82.5 23.7L80.6 30H85.4L86.9 24.6C87.4 22.6 88.3 21.8 89.8 21.8H92.0V18.0ZM96.0 18.0H98.2C99.8 18.0 100.6 17.2 101.1 15.3L102.5 9.8H107.2L105.4 16.4C104.7 18.5 103.7 19.6 102.1 20.0C103.8 20.5 104.9 21.6 105.5 23.7L107.4 30H102.6L101.1 24.6C100.6 22.6 99.7 21.8 98.2 21.8H96.0V18.0Z" />
        <path
          fillRule="evenodd"
          d="M126.1 21.4H113.9C114.2 25.0 115.8 27.0 118.6 27.0C120.6 27.0 121.8 26.1 122.4 24.5H126.3C125.3 28.4 122.6 30.5 118.4 30.5C112.8 30.5 109.3 26.4 109.3 20C109.3 13.6 112.8 9.4 118.1 9.4C123.3 9.4 126.3 13.3 126.3 19.6V21.4H126.1ZM121.8 18.1C121.6 14.8 120.3 12.9 118.0 12.9C115.6 12.9 114.2 14.8 113.9 18.1H121.8Z"
        />
        <path d="M128.9 9.8H133.5V17.9H139.9V9.8H144.5V30H139.9V21.6H133.5V30H128.9V9.8Z" />
        <path d="M147.6 9.8H152.0V23.2L159.4 9.8H163.8V30H159.4V16.6L152.0 30H147.6V9.8Z" />
        <path
          fillRule="evenodd"
          d="M183.4 21.4H171.2C171.5 25.0 173.1 27.0 175.9 27.0C177.9 27.0 179.1 26.1 179.7 24.5H183.6C182.6 28.4 179.9 30.5 175.7 30.5C170.1 30.5 166.6 26.4 166.6 20C166.6 13.6 170.1 9.4 175.4 9.4C180.6 9.4 183.6 13.3 183.6 19.6V21.4H183.4ZM179.1 18.1C178.9 14.8 177.6 12.9 175.3 12.9C172.9 12.9 171.5 14.8 171.2 18.1H179.1Z"
        />
      </g>
      <rect x="91.8" y="9.8" width="4.4" height="20.2" fill={accent} />
    </svg>
  );
}
