/*
 * Hand-drawn style illustrations, as inline SVG so they follow the theme
 * (colours come from the --ill-* variables in globals.css) and animate with
 * the .ill-* classes. All are decorative.
 */

import type { CSSProperties, SVGProps } from "react";

const ink = "var(--ill-ink)";
const paper = "var(--ill-paper)";
const sand = "var(--ill-sand)";
const stone = "var(--ill-stone)";
const sage = "var(--ill-sage)";
const sageDeep = "var(--ill-sage-deep)";
const clay = "var(--ill-clay)";
const clayDeep = "var(--ill-clay-deep)";
const sky = "var(--ill-sky)";

const line = { stroke: ink, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const i = (n: number) => ({ "--i": n }) as CSSProperties;
const len = (n: number, k = 0) => ({ "--len": n, "--i": k }) as CSSProperties;

type Props = SVGProps<SVGSVGElement>;

function Svg({ children, viewBox, className = "", ...rest }: Props) {
  return (
    <svg viewBox={viewBox} fill="none" aria-hidden="true" className={`ill ${className}`} {...rest}>
      {children}
    </svg>
  );
}

function Sparkle({ x, y, s = 1, k = 0, fill = clayDeep }: { x: number; y: number; s?: number; k?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="ill-twinkle" style={i(k)} d="M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8 Z" fill={fill} />
    </g>
  );
}

/** A small job posting card. */
function MiniCard({ x, y, r = 0, accent = sage, k = 0 }: { x: number; y: number; r?: number; accent?: string; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <g className="ill-float" style={i(k)}>
        <rect x="0" y="0" width="92" height="62" rx="9" fill={paper} {...line} />
        <circle cx="17" cy="18" r="7" fill={accent} {...line} strokeWidth={1.6} />
        <path d="M31 15h40M31 22h26" {...line} strokeWidth={1.8} />
        <path d="M12 38h66M12 46h48" stroke={stone} strokeWidth={3} strokeLinecap="round" />
      </g>
    </g>
  );
}

/** Sunrise over hills, a coffee and fresh job cards: the new jobs check. */
export function MorningIllustration(props: Props) {
  return (
    <Svg viewBox="0 0 360 240" {...props}>
      <ellipse cx="190" cy="138" rx="168" ry="96" fill={sand} opacity="0.55" />
      <g transform="translate(262 86)">
        <g className="ill-spin">
          {Array.from({ length: 12 }, (_, n) => (
            <path
              key={n}
              d="M0 -46 V-56"
              stroke={clayDeep}
              strokeWidth={2.4}
              strokeLinecap="round"
              transform={`rotate(${n * 30})`}
            />
          ))}
        </g>
        <circle r="32" fill={clay} {...line} />
        <path d="M-12 -6a14 14 0 0 1 12 -10" stroke={paper} strokeWidth={3} strokeLinecap="round" opacity="0.8" />
      </g>
      <path d="M22 184 Q96 120 176 168 T340 156 V206 H22 Z" fill={sage} {...line} />
      <path d="M118 206 Q190 150 262 186 T352 178 V206 Z" fill={sageDeep} opacity="0.55" />
      <path className="ill-draw" style={len(360)} d="M14 206 H346" {...line} />
      <g className="ill-drift" style={i(0)}>
        <path d="M40 70c0-9 14-12 18-4 3-9 20-8 20 3 7 0 9 10 1 11H44c-7 0-9-9-4-10Z" fill={paper} {...line} strokeWidth={1.8} />
      </g>
      <g className="ill-drift" style={i(1)}>
        <path d="M150 42c0-6 9-8 12-3 2-6 13-5 13 2 5 0 6 7 1 7h-23c-5 0-6-6-3-6Z" fill={paper} {...line} strokeWidth={1.6} />
      </g>
      <MiniCard x={96} y={96} r={-8} k={0} accent={sky} />
      <MiniCard x={150} y={112} r={5} k={1} accent={clay} />
      <MiniCard x={118} y={140} r={-2} k={2} />
      <g transform="translate(52 150)">
        <path d="M0 10h34v28a10 10 0 0 1-10 10H10A10 10 0 0 1 0 38Z" fill={paper} {...line} />
        <path d="M34 18h5a7 7 0 0 1 0 14h-5" {...line} />
        <path d="M6 22h22" stroke={clay} strokeWidth={4} strokeLinecap="round" />
        <path className="ill-steam" style={i(0)} d="M10 2c-3-5 3-7 0-12" {...line} strokeWidth={1.8} />
        <path className="ill-steam" style={i(1)} d="M18 0c-3-5 3-7 0-12" {...line} strokeWidth={1.8} />
        <path className="ill-steam" style={i(2)} d="M26 2c-3-5 3-7 0-12" {...line} strokeWidth={1.8} />
      </g>
      <Sparkle x={318} y={44} k={0} />
      <Sparkle x={222} y={36} s={0.7} k={1} fill={sageDeep} />
      <Sparkle x={300} y={140} s={0.8} k={2} />
    </Svg>
  );
}

/** A paper plane looping over a trail towards an envelope: applications going out. */
export function PlaneIllustration(props: Props) {
  const flight = "M40 170 C 90 60, 190 40, 230 96 S 300 170, 330 70";
  return (
    <Svg viewBox="0 0 360 240" {...props}>
      <ellipse cx="180" cy="140" rx="166" ry="92" fill={sand} opacity="0.55" />
      <g className="ill-drift" style={i(0)}>
        <path d="M54 60c0-10 15-13 20-4 3-10 22-9 22 3 8 0 10 11 1 12H59c-8 0-10-10-5-11Z" fill={paper} {...line} strokeWidth={1.8} />
      </g>
      <g className="ill-drift" style={i(2)}>
        <path d="M262 36c0-7 10-9 13-3 2-7 15-6 15 2 6 0 7 8 1 8h-25c-6 0-7-7-4-7Z" fill={paper} {...line} strokeWidth={1.6} />
      </g>
      <path className="ill-dash" d={flight} stroke={ink} strokeWidth={1.8} strokeLinecap="round" opacity="0.45" />
      <g transform="translate(232 150)">
        <g className="ill-bob">
          <rect x="0" y="0" width="92" height="62" rx="8" fill={paper} {...line} />
          <path d="M2 4l44 32 44-32" fill={clay} {...line} />
          <circle cx="78" cy="8" r="13" fill={sageDeep} {...line} />
          <path className="ill-draw" style={len(24, 2)} d="M72 8l4.5 4.5L85 4" stroke={paper} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <g className="ill-fly" style={{ offsetPath: `path("${flight}")` }}>
        <g transform="translate(-18 -14)">
          <path d="M0 14 L36 0 L22 28 L16 18 Z" fill={paper} {...line} />
          <path d="M16 18 L36 0" {...line} />
          <path d="M16 18 L14 26 L22 28" fill={stone} {...line} strokeWidth={1.6} />
        </g>
      </g>
      <g transform="translate(70 168)">
        <rect x="0" y="0" width="70" height="44" rx="7" fill={paper} {...line} transform="rotate(-6)" />
        <path d="M10 14h34M10 22h22" {...line} strokeWidth={1.8} transform="rotate(-6)" />
      </g>
      <Sparkle x={196} y={52} k={0} />
      <Sparkle x={326} y={118} s={0.7} k={1} fill={sageDeep} />
      <Sparkle x={36} y={118} s={0.8} k={2} />
    </Svg>
  );
}

/** A browser window with a form filling itself in, and a puzzle piece: the extension. */
export function ExtensionIllustration(props: Props) {
  return (
    <Svg viewBox="0 0 360 240" {...props}>
      <ellipse cx="180" cy="142" rx="160" ry="88" fill={sand} opacity="0.55" />
      <g transform="translate(64 44)">
        <rect x="0" y="0" width="200" height="146" rx="12" fill={paper} {...line} />
        <path d="M0 26h200" {...line} />
        <circle cx="14" cy="13" r="3.5" fill={clay} />
        <circle cx="26" cy="13" r="3.5" fill={sand} />
        <circle cx="38" cy="13" r="3.5" fill={sage} />
        <rect x="56" y="7" width="120" height="12" rx="6" fill={stone} opacity="0.5" />
        <path d="M18 44h50" {...line} strokeWidth={1.8} />
        <rect x="18" y="52" width="164" height="16" rx="5" fill={paper} {...line} strokeWidth={1.6} />
        <path className="ill-draw" style={len(80, 0)} d="M26 60h80" stroke={sageDeep} strokeWidth={3} strokeLinecap="round" />
        <path d="M18 80h40" {...line} strokeWidth={1.8} />
        <rect x="18" y="88" width="164" height="16" rx="5" fill={paper} {...line} strokeWidth={1.6} />
        <path className="ill-draw" style={len(60, 1)} d="M26 96h60" stroke={sageDeep} strokeWidth={3} strokeLinecap="round" />
        <rect x="18" y="116" width="70" height="20" rx="10" fill={ink} />
        <path d="M34 126h38" stroke={paper} strokeWidth={2.4} strokeLinecap="round" />
      </g>
      <g transform="translate(236 118)">
        <g className="ill-bob">
          <path
            d="M10 18h16c0-9 4-14 11-14s11 5 11 14h16v18c-9 0-14 4-14 11s5 11 14 11v18H10V60c9 0 14-4 14-11S19 38 10 38Z"
            fill={clay}
            {...line}
          />
        </g>
      </g>
      <g transform="translate(206 150)">
        <g className="ill-float" style={i(1)}>
          <path d="M0 0 L0 30 L8 22 L14 34 L19 31 L13 20 L24 20 Z" fill={paper} {...line} strokeWidth={1.8} />
        </g>
      </g>
      <Sparkle x={300} y={92} k={0} />
      <Sparkle x={44} y={86} s={0.8} k={1} fill={sageDeep} />
      <Sparkle x={278} y={42} s={0.6} k={2} />
    </Svg>
  );
}

/** A magnifier scanning a map with pins: searches. */
export function SearchIllustration(props: Props) {
  return (
    <Svg viewBox="0 0 360 240" {...props}>
      <ellipse cx="180" cy="134" rx="166" ry="94" fill={sand} opacity="0.55" />
      <g transform="translate(58 56)">
        <path d="M0 18 L78 0 L160 18 L240 0 V140 L160 158 L78 140 L0 158 Z" fill={paper} {...line} />
        <path d="M78 0V140M160 18V158" {...line} strokeWidth={1.6} opacity="0.6" />
        <path d="M14 104c30-20 46 8 72-12s50-30 78-6 46 4 66-14" stroke={sky} strokeWidth={6} strokeLinecap="round" />
        <path d="M20 52c26 6 44-16 70-4" stroke={sage} strokeWidth={6} strokeLinecap="round" />
        <path className="ill-dash" d="M30 130 C 70 100, 120 120, 150 80 S 200 50, 220 40" stroke={ink} strokeWidth={1.6} opacity="0.5" />
        {[
          [60, 70, clayDeep, 0],
          [148, 64, sageDeep, 1],
          [204, 104, clayDeep, 2],
        ].map(([x, y, c, k]) => (
          <g key={k as number} transform={`translate(${x} ${y})`}>
            <g className="ill-bob" style={i(k as number)}>
              <path d="M0 0c-8-10-12-15-12-21a12 12 0 0 1 24 0c0 6-4 11-12 21Z" fill={c as string} {...line} strokeWidth={1.8} />
              <circle cx="0" cy="-21" r="4" fill={paper} {...line} strokeWidth={1.4} />
            </g>
          </g>
        ))}
      </g>
      <g transform="translate(178 90)">
        <g className="ill-scan">
          <circle cx="0" cy="0" r="34" fill={paper} fillOpacity="0.55" {...line} strokeWidth={3} />
          <path d="M-14 -14a20 20 0 0 1 14 -6" stroke={paper} strokeWidth={4} strokeLinecap="round" />
          <path d="M24 24 L50 50" stroke={ink} strokeWidth={9} strokeLinecap="round" />
          <path d="M24 24 L50 50" stroke={clay} strokeWidth={4} strokeLinecap="round" />
        </g>
      </g>
      <Sparkle x={320} y={40} k={0} />
      <Sparkle x={40} y={44} s={0.7} k={1} fill={sageDeep} />
    </Svg>
  );
}

/** An ID card and a resume: the profile. */
export function ProfileIllustration(props: Props) {
  return (
    <Svg viewBox="0 0 360 240" {...props}>
      <ellipse cx="180" cy="136" rx="160" ry="92" fill={sand} opacity="0.55" />
      <g transform="translate(184 40) rotate(7)">
        <g className="ill-float" style={i(1)}>
          <rect width="112" height="150" rx="10" fill={paper} {...line} />
          <path d="M18 24h52M18 34h34" {...line} />
          {[56, 68, 80, 100, 112, 124].map((y, n) => (
            <path key={y} d={`M18 ${y}h${n % 3 === 2 ? 46 : 76}`} stroke={stone} strokeWidth={3.4} strokeLinecap="round" />
          ))}
          <circle cx="92" cy="28" r="9" fill={clay} {...line} strokeWidth={1.6} />
        </g>
      </g>
      <g transform="translate(58 78) rotate(-5)">
        <g className="ill-float" style={i(0)}>
          <rect width="170" height="108" rx="12" fill={paper} {...line} />
          <rect width="170" height="28" rx="12" fill={sage} {...line} />
          <path d="M0 24h170" {...line} />
          <circle cx="40" cy="62" r="22" fill={clay} {...line} />
          <circle cx="40" cy="56" r="8" fill={paper} {...line} strokeWidth={1.8} />
          <path d="M26 78a14 12 0 0 1 28 0" fill={paper} {...line} strokeWidth={1.8} />
          <path className="ill-draw" style={len(80, 1)} d="M76 52h64" {...line} />
          <path className="ill-draw" style={len(60, 2)} d="M76 64h44" {...line} />
          <path d="M76 82h70" stroke={stone} strokeWidth={4} strokeLinecap="round" />
          <circle cx="152" cy="14" r="4" fill={paper} {...line} strokeWidth={1.4} />
        </g>
      </g>
      <g transform="translate(290 150) rotate(38)">
        <g className="ill-bob" style={i(2)}>
          <rect x="-5" y="-40" width="10" height="56" rx="3" fill={clayDeep} {...line} strokeWidth={1.8} />
          <path d="M-5 16 L0 28 L5 16" fill={paper} {...line} strokeWidth={1.8} />
        </g>
      </g>
      <Sparkle x={66} y={50} k={0} />
      <Sparkle x={318} y={70} s={0.75} k={1} fill={sageDeep} />
    </Svg>
  );
}

/** A desk by a window: used on the sign-in and sign-up pages. */
export function DeskIllustration(props: Props) {
  return (
    <Svg viewBox="0 0 420 380" {...props}>
      <rect x="70" y="30" width="200" height="170" rx="14" fill={sky} {...line} />
      <path d="M170 30v170M70 115h200" {...line} />
      <g transform="translate(222 76)">
        <circle r="22" fill={clay} {...line} />
      </g>
      <path d="M70 168 Q130 128 170 158 T270 150 V186 a14 14 0 0 1 -14 14 H84 a14 14 0 0 1 -14 -14Z" fill={sage} />
      <path d="M70 30h200" {...line} />
      <g className="ill-drift" style={i(0)}>
        <path d="M92 70c0-8 12-10 16-3 3-8 18-7 18 3 6 0 8 9 1 9H96c-6 0-8-8-4-9Z" fill={paper} {...line} strokeWidth={1.6} />
      </g>
      <path d="M28 262 H392" {...line} strokeWidth={2.4} />
      <path d="M48 262 V350 M372 262 V350" {...line} strokeWidth={2.4} />
      <g transform="translate(128 160)">
        <rect x="0" y="0" width="170" height="100" rx="10" fill={paper} {...line} />
        <rect x="10" y="10" width="150" height="80" rx="5" fill={sand} />
        {[0, 1, 2].map((n) => (
          <g key={n} transform={`translate(20 ${18 + n * 24})`}>
            <g className="anim-rise" style={i(n + 3)}>
              <rect width="130" height="18" rx="4" fill={paper} {...line} strokeWidth={1.4} />
              <circle cx="10" cy="9" r="4" fill={[sage, clay, sky][n]} />
              <path d="M20 9h50" {...line} strokeWidth={1.4} />
            </g>
          </g>
        ))}
        <path d="M-16 100 H186 L176 108 H-6 Z" fill={stone} {...line} />
      </g>
      <g transform="translate(330 262)">
        <path d="M-18 0 L-14 -36 H14 L18 0 Z" transform="translate(0 0)" fill={clay} {...line} />
        <g className="ill-sway" style={i(0)}>
          <path d="M0 -36 C -4 -70, -30 -80, -38 -96 C -14 -94, 2 -72, 0 -36Z" fill={sage} {...line} />
        </g>
        <g className="ill-sway" style={i(1)}>
          <path d="M0 -36 C 6 -66, 28 -84, 36 -106 C 44 -80, 20 -62, 0 -36Z" fill={sageDeep} {...line} />
        </g>
        <g className="ill-sway" style={i(2)}>
          <path d="M0 -36 C 0 -72, 6 -100, -4 -126 C 18 -104, 12 -66, 0 -36Z" fill={sage} {...line} />
        </g>
      </g>
      <g transform="translate(70 222)">
        <path d="M0 6h32v24a10 10 0 0 1-10 10H10A10 10 0 0 1 0 30Z" fill={paper} {...line} />
        <path d="M32 12h4a6 6 0 0 1 0 12h-4" {...line} />
        <path className="ill-steam" style={i(0)} d="M10 -2c-3-5 3-7 0-12" {...line} strokeWidth={1.8} />
        <path className="ill-steam" style={i(1)} d="M20 -4c-3-5 3-7 0-12" {...line} strokeWidth={1.8} />
      </g>
      <Sparkle x={300} y={56} k={0} />
      <Sparkle x={44} y={120} s={0.8} k={1} fill={sageDeep} />
      <Sparkle x={380} y={160} s={0.7} k={2} />
    </Svg>
  );
}

/** A board of columns with cards moving along it: the pipeline. */
export function PipelineIllustration(props: Props) {
  const cols = [
    { x: 40, cards: 3, accent: sand },
    { x: 150, cards: 2, accent: sky },
    { x: 260, cards: 1, accent: sage },
  ];
  return (
    <Svg viewBox="0 0 420 320" {...props}>
      <rect x="20" y="30" width="380" height="250" rx="18" fill={stone} opacity={0.35} />
      {cols.map((c, n) => (
        <g key={n}>
          <rect x={c.x} y="50" width="96" height="210" rx="12" fill={paper} {...line} />
          <circle cx={c.x + 16} cy="68" r="5" fill={[clay, sky, sageDeep][n]} />
          <path d={`M${c.x + 27} 68h36`} {...line} strokeWidth={1.8} />
          {Array.from({ length: c.cards }).map((_, k) => (
            <g key={k} transform={`translate(${c.x + 10} ${84 + k * 46})`}>
              <g className="anim-rise" style={i(n * 2 + k + 2)}>
                <rect width="76" height="36" rx="7" fill={c.accent} {...line} strokeWidth={1.6} />
                <path d="M10 13h38M10 23h24" {...line} strokeWidth={1.6} />
              </g>
            </g>
          ))}
        </g>
      ))}
      {/* A card on its way to the next column. */}
      <g transform="translate(232 186) rotate(-8)">
        <g className="ill-float" style={i(1)}>
          <rect width="80" height="38" rx="7" fill={clay} {...line} />
          <path d="M10 14h40M10 24h26" {...line} strokeWidth={1.6} />
        </g>
      </g>
      <path d="M200 236c20 14 44 14 62 2" {...line} strokeWidth={1.6} strokeDasharray="4 6" />
      <path d="M256 232l7 6-9 3" {...line} strokeWidth={1.6} />
      <g transform="translate(372 64)">
        <g className="ill-float" style={i(2)}>
          <path d="M0 -14 L4 -4 L15 -3 L6 4 L9 15 L0 9 L-9 15 L-6 4 L-15 -3 L-4 -4 Z" fill={clay} {...line} strokeWidth={1.6} />
        </g>
      </g>
      <Sparkle x={34} y={300} s={0.8} k={0} fill={sageDeep} />
      <Sparkle x={398} y={150} s={0.7} k={2} />
    </Svg>
  );
}

/** An empty tray with a lone leaf: nothing here. */
export function EmptyIllustration(props: Props) {
  return (
    <Svg viewBox="0 0 220 150" {...props}>
      <ellipse cx="110" cy="118" rx="92" ry="20" fill={sand} />
      <g className="ill-float">
        <path d="M40 72 L60 40 H160 L180 72 V108 a8 8 0 0 1 -8 8 H48 a8 8 0 0 1 -8 -8 Z" fill={paper} {...line} />
        <path d="M40 72 H82 a6 6 0 0 1 6 6 a6 6 0 0 0 6 6 H126 a6 6 0 0 0 6 -6 a6 6 0 0 1 6 -6 H180" fill={sand} {...line} />
      </g>
      <g transform="translate(150 30)">
        <g className="ill-sway">
          <path d="M0 0 C 14 -6, 26 4, 24 20 C 8 20, -2 12, 0 0Z" fill={sage} {...line} strokeWidth={1.8} />
          <path d="M2 2 L20 16" {...line} strokeWidth={1.4} />
        </g>
      </g>
      <Sparkle x={36} y={34} s={0.8} k={0} />
      <Sparkle x={194} y={96} s={0.6} k={1} fill={sageDeep} />
    </Svg>
  );
}

/** A check mark in a circle with confetti: all done. */
export function DoneIllustration(props: Props) {
  return (
    <Svg viewBox="0 0 220 150" {...props}>
      <ellipse cx="110" cy="124" rx="80" ry="14" fill={sand} />
      <g className="anim-pop">
        <circle cx="110" cy="70" r="44" fill={sage} {...line} />
        <path className="ill-draw" style={len(70, 1)} d="M90 70 l14 14 l28 -30" stroke={ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {[
        [44, 40, clay, 0, 20],
        [176, 34, sky, 1, -30],
        [52, 104, sageDeep, 2, 45],
        [172, 100, clayDeep, 3, -10],
      ].map(([x, y, c, k, r]) => (
        <g key={k as number} transform={`rotate(${r} ${x} ${y})`}>
          <rect className="ill-bob" style={i(k as number)} x={x as number} y={y as number} width="10" height="6" rx="2" fill={c as string} />
        </g>
      ))}
      <Sparkle x={150} y={22} s={0.8} k={0} />
      <Sparkle x={70} y={18} s={0.6} k={2} fill={sageDeep} />
    </Svg>
  );
}

/** Paper planes taking off one after another: applications being prepared. */
export function PreparingIllustration(props: Props) {
  return (
    <Svg viewBox="0 0 120 60" {...props}>
      <path className="ill-dash" d="M6 50 C 40 50, 60 10, 114 12" stroke={ink} strokeWidth={1.4} strokeLinecap="round" opacity="0.4" />
      {[0, 1, 2].map((n) => (
        <g
          key={n}
          className="ill-fly"
          style={{ offsetPath: 'path("M6 50 C 40 50, 60 10, 114 12")', animationDuration: "3s", animationDelay: `${n}s` }}
        >
          <path d="M-9 -5 L9 0 L-9 5 L-5 0 Z" fill={paper} {...line} strokeWidth={1.4} />
        </g>
      ))}
    </Svg>
  );
}

/** The Hunt HQ mark: a target with an arrow. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="9" fill="currentColor" />
      <circle cx="15" cy="17" r="8.5" fill="none" stroke="var(--logo-fg, #faf8f5)" strokeWidth="1.8" />
      <circle cx="15" cy="17" r="4" fill="none" stroke="var(--logo-fg, #faf8f5)" strokeWidth="1.8" />
      <circle cx="15" cy="17" r="1.3" fill="var(--logo-fg, #faf8f5)" />
      <path d="M15 17 L25 7 M21 7h4v4" fill="none" stroke="var(--color-amber-300)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A university building with a mortarboard and letters: College hunt. */
export function CampusIllustration(props: Props) {
  return (
    <Svg viewBox="0 0 360 240" {...props}>
      <ellipse cx="180" cy="140" rx="160" ry="90" fill={sand} opacity="0.55" />
      <g transform="translate(70 62)">
        <g className="ill-float" style={i(0)}>
          <path d="M0 52 L95 8 L190 52 Z" fill={sage} {...line} />
          <rect x="0" y="52" width="190" height="14" fill={paper} {...line} />
          {[18, 56, 94, 132, 170].map((x) => (
            <rect key={x} x={x - 6} y="66" width="12" height="62" fill={paper} {...line} strokeWidth={1.8} />
          ))}
          <rect x="-8" y="128" width="206" height="14" rx="3" fill={stone} {...line} />
          <circle cx="95" cy="34" r="8" fill={paper} {...line} strokeWidth={1.6} />
          <path className="ill-draw" style={len(20, 1)} d="M95 29v5l4 3" {...line} strokeWidth={1.6} />
        </g>
      </g>
      <g transform="translate(250 30) rotate(-12)">
        <g className="ill-bob" style={i(1)}>
          <path d="M0 18 L38 4 L76 18 L38 32 Z" fill={ink} stroke={ink} strokeWidth={2} strokeLinejoin="round" />
          <path d="M18 25v14c0 6 40 6 40 0V25" fill={clay} {...line} />
          <path d="M66 21v22" {...line} />
          <circle cx="66" cy="46" r="4" fill={clayDeep} {...line} strokeWidth={1.6} />
        </g>
      </g>
      <g transform="translate(24 150) rotate(-8)">
        <g className="ill-float" style={i(2)}>
          <rect width="78" height="52" rx="6" fill={paper} {...line} />
          <path d="M0 6 L39 30 L78 6" {...line} />
          <circle cx="62" cy="40" r="7" fill={clay} {...line} strokeWidth={1.4} />
        </g>
      </g>
      <Sparkle x={52} y={52} k={0} />
      <Sparkle x={330} y={120} s={0.75} k={1} fill={sageDeep} />
    </Svg>
  );
}
