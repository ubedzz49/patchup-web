// "Sana & Faisal: Mending What Matters": the names plain, the promise in the display serif and gold
export function CaseName({ name }: { name: string }) {
  const i = name.indexOf(": ");
  if (i < 0) return <>{name}</>;
  return (
    <>
      {name.slice(0, i)}:{" "}
      <span className="font-display font-medium italic text-gold-shimmer">{name.slice(i + 2)}</span>
    </>
  );
}
