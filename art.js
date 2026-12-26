// Flat-lay garment illustrations. Only internal style flags enter the SVG.
export function illustrate({
  work,
  sport,
  shorts,
  hot,
  cold,
  layer,
  wet,
  shoes,
}) {
  const fabric = work
    ? "#fafff5"
    : sport
      ? "#b4ee60"
      : cold
        ? "#f89a73"
        : "#fff7dc";
  const pants = work ? "#4b455c" : sport ? "#363653" : "#6388cc";
  const hem = shorts ? 151 : 278;
  const sleeve = !work && (hot || sport) ? 82 : 168;
  const boot = shoes.includes("boots");
  return `<svg viewBox="0 0 520 395" aria-hidden="true">
 <defs><pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#9484ba" opacity=".5"/></pattern></defs>
 <rect width="520" height="395" fill="url(#dots)"/>
 <g stroke="#252339" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" class="clothes">
 <g transform="translate(322 44) rotate(9 70 120)">
 <path fill="${pants}" d="M12 0H135L150 ${hem}H87L74 94L60 ${hem}H-3Z"/>
 <path fill="none" stroke-width="2" d="M12 14H135M67 15V56Q81 56 81 42V15M10 50Q38 47 38 14M109 14Q109 43 137 50M0 ${hem - 10}h60M87 ${hem - 10}h61"/>
 <circle cx="74" cy="7" r="3" fill="#ffe29a"/></g>
 <g transform="translate(28 50) rotate(-10 125 100)">
 <path fill="${fabric}" d="M92 0Q125 18 158 0L216 25L254 ${sleeve}L211 ${sleeve + 17}L193 73V202Q125 212 57 202V73L39 ${sleeve + 17}L-4 ${sleeve}L34 25Z"/>
 <path fill="none" stroke-width="2" d="M92 0Q125 56 158 0M57 192Q125 202 193 192M57 73L47 33M193 73L203 33M0 ${sleeve - 9}l41 17M209 ${sleeve + 8}l41-17"/>
 ${work ? '<path fill="#e8eee5" d="M92 0L125 25L99 46L81 6ZM158 0L125 25L151 46L169 6Z"/><path d="M125 25V205M133 54V56M133 91V93M133 128V130M133 165V167"/>' : '<path d="M86 4Q125 69 164 4" fill="none"/><path fill="#ff754d" d="M153 59h22v20l-11 7-11-7Z"/>'}
 </g>
 ${layer ? `<g transform="translate(159 198) rotate(8) scale(.79)"><path fill="${wet ? "#ffce48" : "#f27b55"}" d="M54 16Q93-36 132 16L169 38L198 164L162 171L151 93V190H35V93L24 171L-12 164L17 38Z"/><path fill="none" d="M54 16L93 57L132 16M93 57V190M47 150l24-25M139 150l-24-25"/></g>` : ""}
 ${[0, 1]
   .map(
     (
       i,
     ) => `<g transform="translate(${shorts ? 339 : 30} ${shorts ? 244 + i * 61 : 278 + i * 50}) rotate(-5) scale(.88)">
 <path fill="${boot ? "#ba7958" : work ? "#765449" : "#f9faf6"}" d="M0 34L5 ${boot ? -22 : 0}Q24 9 47 ${boot ? -22 : 0}Q74 20 107 22Q122 24 121 38H0Z"/>
 <path fill="#f9e4c9" d="M0 33H121V43H0Z"/><path d="M57 8l-6 8M68 12l-6 8M79 16l-6 8"/></g>`,
   )
   .join("")}
 </g></svg>`;
}
