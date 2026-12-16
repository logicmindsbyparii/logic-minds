/** The original Logic Minds mark (logo image, unmodified) with the "LOGIC MINDS / BY PARII" lockup. */
export default function Logo({ onBrand = false, className = "" }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <img
        src="/logo/logic-minds-mark.jpeg"
        alt=""
        width="36"
        height="36"
        className="size-9 rounded-[9px] object-cover"
      />
      <span className={`flex flex-col leading-none ${onBrand ? "text-paper" : "text-navy"}`}>
        <span className="text-[1.02rem] font-[780] tracking-[0.015em] [font-stretch:108%]">LOGIC MINDS</span>
        <span className={`mt-[3px] self-end text-[0.55rem] font-[680] tracking-[0.16em] ${onBrand ? "text-paper/70" : "text-ink-soft"}`}>
          BY PARII
        </span>
      </span>
    </span>
  );
}
