interface PlaceholderViewProps {
  title: string;
}

export function PlaceholderView({ title }: PlaceholderViewProps) {
  return (
    <section style={{ padding: "24px" }}>
      <h1>{title}</h1>
    </section>
  );
}
