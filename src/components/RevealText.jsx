/**
 * Splits text into words, each inside its own mask, so GSAP can raise them
 * from below a clipping line (.reveal-word). Screen readers get the plain sentence.
 */
export default function RevealText({ text, as: Tag = "span", className = "", wordClassName = "" }) {
  const words = text.split(" ");
  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} aria-hidden="true" className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom">
          <span className={`reveal-word ${wordClassName}`}>{w}</span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}
