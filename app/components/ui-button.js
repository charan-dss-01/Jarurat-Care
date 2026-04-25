import Link from "next/link";

export function UIButton({ children, className = "", variant = "primary", ...props }) {
  const base = variant === "secondary" ? "btn-secondary" : "btn-primary";
  return (
    <button className={`${base} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function UILinkButton({ href, children, className = "", variant = "primary" }) {
  const base = variant === "secondary" ? "btn-secondary" : "btn-primary";
  return (
    <Link href={href} className={`${base} ${className}`}>
      {children}
    </Link>
  );
}
