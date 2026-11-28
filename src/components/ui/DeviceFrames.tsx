import Image from "next/image";

/**
 * Lightweight CSS device frames for showing real page screenshots. No image
 * assets for the frames themselves, so they stay crisp and cost nothing to load.
 */

export function PhoneFrame({
  src,
  alt,
  sizes = "260px",
  priority = false,
  className = "",
}: {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`relative rounded-[2.4rem] bg-[#0b0a08] p-[0.55rem] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.85),0_0_0_1px_rgba(226,198,139,0.22)] ${className}`}
    >
      <div className="relative aspect-[9/19.5] overflow-hidden rounded-[1.9rem] bg-[#faf6f0]">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover object-top"
        />
        <span
          className="absolute top-1.5 left-1/2 h-[1.15rem] w-[34%] -translate-x-1/2 rounded-full bg-[#0b0a08]"
          aria-hidden
        />
      </div>
    </div>
  );
}

export function BrowserFrame({
  src,
  alt,
  url,
  sizes = "(min-width: 1024px) 720px, 100vw",
  priority = false,
  className = "",
}: {
  src: string;
  alt: string;
  url: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl bg-[#14120d] shadow-[0_50px_100px_-40px_rgba(0,0,0,0.9),0_0_0_1px_rgba(226,198,139,0.2)] ${className}`}
    >
      <div className="flex items-center gap-2 border-b border-white/5 px-3 py-2" dir="ltr">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
        </span>
        <span className="mx-auto max-w-[70%] truncate rounded-md bg-white/5 px-3 py-0.5 font-mono text-[10px] sm:text-[11px] text-white/55">
          {url}
        </span>
      </div>
      <div className="relative aspect-[16/10] bg-[#faf6f0]">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover object-top"
        />
      </div>
    </div>
  );
}
