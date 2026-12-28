const NAVY = "#101B4A";
/** Des feuilles qui se rangent dans un classeur. */
function Papers() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={70 + i * 24} y="30" width="42" height="54" rx="5" fill="#fff" stroke="#1E7A52" strokeWidth="3" />
          <path d={`M${78 + i * 24} 46h26M${78 + i * 24} 58h26M${78 + i * 24} 70h16`} stroke="#9BD3B6" strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
      <path d="M46 108h52l12 14h84v58a10 10 0 01-10 10H56a10 10 0 01-10-10z" fill="#1E7A52" />
      <rect x="96" y="144" width="48" height="16" rx="4" fill="#fff" />
    </>
  );
}

/** Des barres qui montent et une pièce qui rebondit. */
function Money() {
  return (
    <>
      <path d="M40 30v140h170" stroke="#B9C2E8" strokeWidth="5" fill="none" strokeLinecap="round" />
      {[46, 70, 58, 104].map((h, i) => (
        <rect key={i} x={58 + i * 38} y={168 - h} width="24" height={h} rx="5" fill={i === 3 ? "#1F2F96" : "#8C9BE0"} />
      ))}
      <g>
        <circle cx="185" cy="42" r="22" fill="#FFC426" />
        <text x="185" y="51" textAnchor="middle" fontSize="26" fontWeight="800" fill={NAVY}>€</text>
      </g>
    </>
  );
}

/** Des cartons qui se posent sur une étagère puis sont validés. */
function Stock() {
  const boxes = [[52, 122], [106, 122], [160, 122], [78, 64], [132, 64]];
  return (
    <>
      <path d="M36 172h180M36 112h180M42 40v142M210 40v142" stroke="#B57A3C" strokeWidth="6" strokeLinecap="round" />
      {boxes.map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width="42" height="46" rx="5" fill="#F0B968" />
          <path d={`M${x + 21} ${y}v16`} stroke="#B57A3C" strokeWidth="6" />
        </g>
      ))}
      <g>
        <circle cx="200" cy="40" r="22" fill="#1E7A52" />
        <path d="M189 40l8 8 14-16" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
}

/** Un écran dont les réglages s'ajustent. */
function Tool() {
  return (
    <>
      <rect x="44" y="36" width="164" height="128" rx="12" fill="#fff" stroke="#C9503C" strokeWidth="4" />
      <path d="M44 62h164" stroke="#C9503C" strokeWidth="4" />
      {[50, 62, 74].map((cx) => <circle key={cx} cx={cx + 6} cy="49" r="4" fill="#C9503C" />)}
      {[88, 114, 140].map((y, i) => (
        <g key={y}>
          <path d={`M64 ${y}h90`} stroke="#F3D3CC" strokeWidth="8" strokeLinecap="round" />
          <circle cx={[82, 134, 108][i]} cy={y} r="10" fill="#1F2F96" />
        </g>
      ))}
      <g>
        <circle cx="200" cy="158" r="22" fill="none" stroke="#F59A0B" strokeWidth="10" strokeDasharray="8.6 8.6" />
        <circle cx="200" cy="158" r="16" fill="#F59A0B" />
        <circle cx="200" cy="158" r="6" fill="#fff" />
      </g>
    </>
  );
}

const scenes = [
  { Draw: Papers, back: "bg-[#E2F3EA]" },
  { Draw: Money, back: "bg-[#E9ECFB]" },
  { Draw: Stock, back: "bg-[#FFF1D2]" },
  { Draw: Tool, back: "bg-[#FBE9E4]" },
];

export default function ServiceScene({ index }: { index: number }) {
  const { Draw, back } = scenes[index % scenes.length];
  return (
    <div aria-hidden="true" className={`mx-auto w-full max-w-sm rounded-[40%_60%_55%_45%] p-6 ${back}`}>
      <svg viewBox="0 0 240 200" className="w-full">
        <Draw />
      </svg>
    </div>
  );
}
