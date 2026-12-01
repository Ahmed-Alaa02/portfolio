import Link from "next/link";

/**
 * The "this is a demo" bar shown at the top of every page of the newer demo
 * sites (same look as the gift shop's banner). Copy is passed in so each demo
 * can show it in the visitor's language.
 */
export default function DemoNotice({
  badge,
  text,
  cta,
  href = "/shops",
}: {
  badge: string;
  text: string;
  cta: string;
  href?: string;
}) {
  return (
    <div role="note" className="relative z-[60] bg-[#14232A] text-[12px] leading-relaxed text-[#EAF4F1] sm:text-[13px]">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-1.5 px-4 py-2.5 text-center sm:flex-row sm:justify-between sm:text-start">
        <p className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0 rounded bg-[#F2C46D] px-1.5 py-px text-[10px] font-bold text-[#14232A]">
            {badge}
          </span>
          <span>{text}</span>
        </p>
        <Link href={href} className="shrink-0 font-semibold text-[#F2C46D] underline-offset-4 hover:underline">
          {cta}
        </Link>
      </div>
    </div>
  );
}
