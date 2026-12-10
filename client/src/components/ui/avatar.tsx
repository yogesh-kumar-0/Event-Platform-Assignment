export const Avatar = ({
  name,
  size = "md",
}: {
  name: string;
  size?: "sm" | "md" | "lg";
}) => (
  <div
    aria-label={name}
    className={`flex shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-700 ${size === "sm" ? "h-8 w-8 text-xs" : size === "lg" ? "h-14 w-14 text-lg" : "h-10 w-10 text-sm"}`}
  >
    {name
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()}
  </div>
);
