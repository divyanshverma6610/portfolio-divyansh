// A small wireframe variation of the portfolio's star-and-orbit link mark.
export function Planet() {
  return (
    <svg className="planet" aria-hidden="true" viewBox="-260 -200 520 400" fill="none">
      <defs>
        <radialGradient id="sphere" cx="32%" cy="14%" r="85%">
          <stop stopColor="#454545" />
          <stop offset=".6" stopColor="#171717" />
          <stop offset="1" stopColor="#070707" />
        </radialGradient>
        <linearGradient id="wire" x2=".25" y2="1">
          <stop stopColor="#eee" />
          <stop offset="1" stopColor="#444" />
        </linearGradient>
        <path id="spark" d="M0-13 Q1-1 10 0 Q1 1 0 13 Q-1 1-10 0 Q-1-1 0-13" fill="white" />
      </defs>
      <g stroke="currentColor" transform="rotate(-24)" strokeWidth=".8">
        <ellipse rx="236" ry="53" strokeOpacity=".4" />
        <ellipse rx="219" ry="45" strokeOpacity=".7" />
        <g stroke="url(#wire)">
          <circle r="122" fill="url(#sphere)" />
          {Array.from({ length: 12 }, (_, i) => {
            const t = (i + 1) * Math.PI / 26;
            return <ellipse key={i} rx={122 * Math.sin(t)} ry="122" strokeWidth=".7" />;
          })}
          <path d="M0 -122 V122" />
          {Array.from({ length: 23 }, (_, i) => {
            const t = (i - 11) * Math.PI / 24;
            const y = Math.sin(t) * 120;
            const x = Math.sqrt(122 ** 2 - y ** 2);
            return <path key={i} d={`M${-x} ${y} q${x} ${x * x / 360} ${2 * x} 0`} strokeWidth=".75" />;
          })}
        </g>
        <path d="M-219 0a219 45 0 0 0 438 0" strokeWidth="2" />
        <path d="M-236 0a236 53 0 0 0 472 0" strokeOpacity=".6" />
        <circle cx="176" cy="-27" r="4" stroke="none" fill="white" />
        <circle cx="-194" cy="-30" r="2.8" fill="white" />
      </g>
      <g className="sparks">
        <use href="#spark" transform="translate(-146 100) scale(1.6)" />
        <use href="#spark" transform="translate(126 -124)" />
        <use href="#spark" transform="translate(147 -110) scale(.44)" />
        <use href="#spark" transform="translate(-146 -74) scale(.7)" />
        <use href="#spark" transform="translate(162 64) scale(.6)" />
      </g>
    </svg>
  );
}
