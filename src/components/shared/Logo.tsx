// ─── Logo ─────────────────────────────────────────────────────────────────────
export function Logo({ size = "md", light = false }: { size?: "sm" | "md" | "lg"; light?: boolean }) {
  const sz = size === "lg" ? "text-3xl" : size === "sm" ? "text-base" : "text-xl";
  return (
    <div className={`flex items-center gap-2 font-['Rajdhani'] font-bold ${sz}`}>
      <div className="w-7 h-7 rounded bg-[#00c2a8] flex items-center justify-center flex-shrink-0">
        <span className="text-white text-xs font-black leading-none">GS</span>
      </div>
      <span className={light ? "text-white" : "text-[#0f2d52]"}>
        GATSU <span className="text-[#00c2a8]">SPORT</span>
      </span>
    </div>
  );
}
