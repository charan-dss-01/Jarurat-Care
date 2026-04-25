import Container from "./container";

export default function SectionShell({
  children,
  className = "",
  containerClassName = "",
}) {
  return (
    <section className={`app-section ${className}`}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
