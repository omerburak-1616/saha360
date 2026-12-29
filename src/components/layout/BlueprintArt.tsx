/** Pafta çizimi: kaba inşaat, kule vinç ve ölçü çizgileri. Yalnızca süstür. */
export function BlueprintArt({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 320"
      fill="none"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`draw pointer-events-none ${className}`}
    >
      <path
        pathLength={1}
        className="stroke-white/70"
        d="M20 290H460M60 290V96M110 290V84M160 290V96M210 290V110M60 245H210M60 200H210M60 155H210M60 110H210M230 290V200H320V290M230 230H320M230 260H320"
      />
      <path
        pathLength={1}
        className="stroke-white/40"
        d="M60 245 110 200M110 245 60 200M160 200 210 155M210 200 160 155M246 210h16v12h-16zM286 210h16v12h-16zM246 240h16v12h-16zM286 240h16v12h-16zM262 290v-18h26v18"
      />
      <path
        pathLength={1}
        className="stroke-white/70"
        d="M350 290V50M370 290V50M350 290 370 266 350 242 370 218 350 194 370 170 350 146 370 122 350 98 370 74 350 50M130 50H440M150 38H430M130 50 150 38 170 50 190 38 210 50 230 38 250 50 270 38 290 50 310 38 330 50 350 38M370 38 390 50 410 38 430 50M350 50 360 12 370 50M360 12 200 38M360 12 425 38M338 290H382"
      />
      <path
        pathLength={1}
        className="stroke-spark"
        strokeWidth={2.5}
        d="M412 50h22v22h-22zM180 50v26M162 76h36v10h-36z"
      />
      <path
        pathLength={1}
        className="stroke-spark/80"
        d="M60 308H210M60 303v10M210 303v10M36 110V290M31 110h10M31 290h10M230 308H320M230 303v10M320 303v10"
      />
    </svg>
  );
}
