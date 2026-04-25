export default function UICard({
  children,
  className = "",
  soft = false,
  hover = false,
  as: Component = "div",
}) {
  const base = soft ? "glass-card-soft" : "glass-card";
  const hoverClass = hover
    ? "transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.01]"
    : "";

  return <Component className={`${base} ${hoverClass} ${className}`}>{children}</Component>;
}
