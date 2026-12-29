import { Heart } from "lucide-react";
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
    <div className={cn("absolute w-36 rounded-sm bg-sand-50 p-2 pb-5 shadow-2xl sm:w-44", className)}>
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
    <div className="relative mx-auto h-[320px] w-full max-w-sm sm:h-[380px] sm:max-w-md">
      <Heart
        className="absolute -left-2 top-2 h-8 w-8 -rotate-6 text-gold-400/80 sm:-left-6 sm:top-4 sm:h-10 sm:w-10"
        strokeWidth={1.5}
      />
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
    </div>
  );
}
