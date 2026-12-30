import { cn } from "@/lib/cn";

function Polaroid({
  url,
  gradient,
  className,
}: {
  url?: string | null;
  gradient: string;
  className: string;
}) {
  return (
    <div className={cn("absolute w-36 rounded-sm bg-sand-50 p-2 pb-8 shadow-2xl sm:w-44 sm:pb-9", className)}>
      <div className={cn("aspect-[4/5] w-full overflow-hidden", !url && gradient)}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="h-full w-full object-cover" />
        ) : null}
      </div>
    </div>
  );
}

export function HeroPolaroids({
  image1,
  image2,
  image3,
}: {
  image1?: string | null;
  image2?: string | null;
  image3?: string | null;
}) {
  return (
    <div className="relative h-[320px] w-full max-w-sm sm:h-[380px] sm:max-w-md">
      <div className="pointer-events-none absolute -right-10 top-2 h-80 w-80 rounded-full bg-wine-400/60 blur-3xl" />
      <div className="pointer-events-none absolute -left-6 bottom-0 h-64 w-64 rounded-full bg-gold-500/40 blur-3xl" />

      <Polaroid
        url={image1}
        gradient="bg-gradient-to-br from-gold-200 via-gold-400 to-wine-500"
        className="left-0 top-14 -rotate-6 sm:top-16"
      />
      <Polaroid
        url={image3}
        gradient="bg-gradient-to-br from-sand-300 via-gold-300 to-gold-500"
        className="right-0 top-0 rotate-6"
      />
      <Polaroid
        url={image2}
        gradient="bg-gradient-to-br from-wine-300 via-gold-300 to-sand-200"
        className="left-1/2 top-10 w-40 -translate-x-1/2 rotate-2 sm:top-12 sm:w-52"
      />

      <div className="absolute -left-1 -top-3 z-20 sm:left-3 sm:top-0">
        <span className="absolute -left-7 top-2 h-5 w-0.5 -rotate-[38deg] rounded-full bg-gold-400/70 sm:-left-9 sm:top-3 sm:h-6" />
        <span className="absolute -left-10 top-4 h-4 w-0.5 -rotate-[38deg] rounded-full bg-gold-400/45 sm:-left-12 sm:top-5 sm:h-5" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero-heart.png" alt="" className="h-9 w-9 -rotate-12 sm:h-11 sm:w-11" />
      </div>
    </div>
  );
}
