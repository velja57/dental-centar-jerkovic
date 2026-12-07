/** Znaci koji nisu za zubara nego za Hitnu pomoć; stoji ispod svakog poziva za hitan slučaj. */
export function AmbulanceNote({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p className={className}>
      {text}{" "}
      <a href="tel:194" className="font-bold whitespace-nowrap underline underline-offset-2">
        194
      </a>
    </p>
  );
}
