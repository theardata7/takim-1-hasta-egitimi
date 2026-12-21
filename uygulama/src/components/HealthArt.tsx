import React from "react";
import Svg, { Defs, Ellipse, LinearGradient, Path, Rect, Stop } from "react-native-svg";

// Sample a heart contour on elliptical depth rings, rotate and project to SVG.
// The mesh is built once. There is no per-frame work or network dependency.
function vertex(i: number, j: number) {
  const t = i * Math.PI / 12;
  const a = j * Math.PI / 10;
  const r = Math.cos(a);
  const x = 80 * Math.sin(t) ** 3 * r;
  const y = -4.9 * (13 * Math.cos(t) - 5 * Math.cos(2*t) -
    2 * Math.cos(3*t) - Math.cos(4*t)) * r;
  const z = 43 * Math.sin(a);
  const u = x * Math.cos(.38) + z * Math.sin(.38);
  const depth = z * Math.cos(.38) - x * Math.sin(.38);
  const scale = 390 / (390 - depth);
  return { x: 100 + (u * .99 + y * .14) * scale,
    y: 89 + (y * .99 - u * .14) * scale, z: depth };
}

type Point = ReturnType<typeof vertex>;

function face(a: Point, b: Point, c: Point) {
  const ux = b.x-a.x, uy = b.y-a.y, uz = b.z-a.z;
  const vx = c.x-a.x, vy = c.y-a.y, vz = c.z-a.z;
  const x = uy*vz-uz*vy, y = uz*vx-ux*vz, z = ux*vy-uy*vx;
  if (z < .01) return null;
  const light = Math.max(0, (-.44*x-.61*y+.65*z)/Math.hypot(x,y,z));
  const rgb = [164+112*light, 20+64*light+105*light**10, 71+42*light+75*light**10];
  const fill = "rgb(" + rgb.map(v => Math.min(255,Math.round(v))).join(",") + ")";
  const d = "M" + [a,b,c].map(p => p.x.toFixed(2)+","+p.y.toFixed(2)).join("L") + "Z";
  return { d, fill, depth: (a.z+b.z+c.z)/3 };
}

function buildHeart() {
  const faces = [];
  for (let i=0; i<24; i++) {
    for (let j=-5; j<5; j++) {
      const a=vertex(i,j), b=vertex(i+1,j), c=vertex(i+1,j+1), d=vertex(i,j+1);
      for (const f of [face(a,b,c),face(a,c,d)]) if (f) faces.push(f);
    }
  }
  return faces.sort((a,b) => a.depth-b.depth);
}
const mesh = buildHeart();

export const Heart = React.memo(function Heart({ size }: { size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 200 200">
    <Ellipse cx="101" cy="184" rx="47" ry="6" fill="#032347" opacity={.18}/>
    {mesh.map(({d,fill},i) => <Path key={i} d={d} fill={fill} stroke={fill} strokeWidth={.6}/>)}
    <Path d="M53 94H76L84 80L96 115L109 64L120 94H147" stroke="white"
      strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </Svg>;
});

export function WaterBottle({ percent }: { percent: number }) {
  const level = 86 * Math.min(100, Math.max(0,percent)) / 100;
  const top = 119-level;
  return <Svg width={76} height={134} viewBox="0 0 76 134">
    <Defs>
      <LinearGradient id="liquid" x1="0%" x2="100%" y1="0%" y2="0%">
        <Stop offset="0%" stopColor="#13A4D5"/>
        <Stop offset="37%" stopColor="#64F2EF"/>
        <Stop offset="100%" stopColor="#0BBACD"/>
      </LinearGradient>
    </Defs>
    <Ellipse cx="38" cy="127" rx="31" ry="5" fill="#032348" opacity={.29}/>
    <Path d="M25 13H51V20Q64 24 64 35V114Q64 126 38 126T12 114V35Q12 24 25 20Z"
      fill="#C8EDFF" fillOpacity={.2} stroke="#AFF0FF" strokeWidth={1.5}/>
    {level>0 && <React.Fragment>
      <Path d={`M15 ${top}V119Q38 127 61 119V${top}Z`} fill="url(#liquid)"/>
      <Ellipse cx="38" cy={top} rx="23" ry={Math.min(level,4)} fill="#C4FFFF"/>
    </React.Fragment>}
    <Rect x="22" y="5" width="32" height="12" rx="4" fill="#91DEFF"/>
    <Ellipse cx="38" cy="5" rx="15" ry="3" fill="#E3FAFF"/>
    <Path d="M21 35V107" stroke="white" strokeLinecap="round" strokeWidth={5} opacity={.48}/>
    <Path d="M48 54H59M52 76H59M48 97H59" stroke="white" strokeWidth={2}/>
  </Svg>;
}

const icons = {
  "/": "M3 10L12 3L21 10V21H15V14H9V21H3Z",
  "/tansiyon": "M2 12H7L10 4L14 20L17 12H22",
  "/egitim": "M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
  "/aktivite": "M8 4L4 8M5 3L3 5M16 20L20 16M19 21L21 19M6 6L18 18M10 6L6 10M18 14L14 18",
  "/ilaclarim": "M5 11L11 5A5.66 5.66 0 0 1 19 13L13 19A5.66 5.66 0 0 1 5 11ZM8 8L16 16",
  "/sor": "M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM19 2V8M16 5H22",
  "/su-takibi": "M12 2C8 8 5 10 5 15A7 7 0 0 0 19 15C19 10 16 8 12 2ZM9 15Q9 17 11 18",
  "/beslenme": "M12 20C2 25 0 3 12 8C24 3 22 25 12 20ZM12 8Q12 2 17 2Q17 7 12 8Z",
  "/kalori": "M5 2H19V22H5ZM8 6H16M9 11H10M14 11H15M9 15H10M14 15H15M9 19H10M14 19H15"
};

export function ToolIcon({ route, active=false }: { route: keyof typeof icons; active?: boolean }) {
  return <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d={icons[route]} stroke={active ? "#FFFFFF" : "#225B83"} fill="none"
      strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>;
}
