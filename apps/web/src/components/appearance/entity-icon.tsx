import { cn } from "@/lib/utils";

type EntityIconProps = {
  icon?: string | null;
  color?: string | null;
  className?: string;
};

export function EntityIcon({
  icon,
  color,
  className,
}: EntityIconProps) {
  const iconName =
    icon && /^Ri[A-Za-z0-9]+$/.test(icon)
      ? icon
      : "RiFolderLine";

  const iconUrl = `/icons/remix/${iconName}.svg`;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-5 shrink-0",
        className,
      )}
      style={{
        backgroundColor: color ?? "#9B72F2",
        maskImage: `url("${iconUrl}")`,
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      }}
    />
  );
}