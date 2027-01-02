// Shared semantic palette; artwork and warning colors retain their meaning.
const palettes = {
 light:{page:'#F6F7FB',surface:'#FFFFFF',raised:'#F0EEFA',border:'#DCDDEA',text:'#182238',muted:'#546078',primary:'#6558D3',primaryStrong:'#5144B9',onPrimary:'#FFFFFF',nav:'#FFFFFF',navActive:'#E4E0FA',subtle:'#E8E5FA',shadow:'#25204A'},
 dark:{page:'#111527',surface:'#1D2238',raised:'#292E48',border:'#3A405C',text:'#F1F2FA',muted:'#BCC3D9',primary:'#8175EE',primaryStrong:'#6558D3',onPrimary:'#FFFFFF',nav:'#1D2238',navActive:'#353058',subtle:'#332E56',shadow:'#080B16'}
};
function rgb(color) {
 if(typeof color!=='string')return null;
 if(/^#[0-9a-f]{3}$/i.test(color))color='#'+[...color.slice(1)].map(x=>x+x).join('');
 if(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(color))return [1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
 const m=color.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
 return m?[+m[1],+m[2],+m[3]]:null;
}
function luminance(c){const a=rgb(c);if(!a)return 0;return a.map(x=>x/255).map(x=>x<=0.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0);}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function semantic(c){const v=rgb(c);if(!v)return false;const [r,g,b]=v;const spread=Math.max(...v)-Math.min(...v);return spread>18&&(r>g+10&&r>b+10||b>g+12&&b>r+14||r>g+6&&g>b+20);}
// The icon color must be compared with the visible surface, not with the
// opaque RGB components of a translucent tint (e.g. a 12% pressure badge).
function compositeSurface(value,base){
 const color=rgb(value),under=rgb(base);if(!color||!under)return value;
 let alpha=1;
 if(/^#[0-9a-f]{8}$/i.test(value))alpha=parseInt(value.slice(7,9),16)/255;
 else if(/^rgba\(/i.test(value)){const match=value.match(/,\s*([\d.]+)\s*\)$/);if(match)alpha=Math.min(1,Math.max(0,Number(match[1])));}
 if(alpha===1)return value;
 return "#"+color.map((c,k)=>Math.round(c*alpha+under[k]*(1-alpha)).toString(16).padStart(2,"0")).join("");
}
function paletteColor(value,mode,role,bg) {
 if(typeof value!=='string'||value==='transparent')return value;
 const p=palettes[mode], v=rgb(value);if(!v)return value;
 const already=Object.values(p).some(c=>c.toUpperCase()===value.toUpperCase());
 const l=luminance(value), colored=semantic(value);
 if(role==='foreground'){
  const surface=compositeSurface(bg||p.page,p.surface);
  // Preserve meaningful danger, hydration and amber tones when legible.
  if(colored&&contrast(value,surface)>=4.5)return value;
  if(already&&contrast(value,surface)>=4.5)return value;
  const candidate=l>.72?p.onPrimary:l>.10?p.muted:p.text;
  if(contrast(candidate,surface)>=4.5)return candidate;
  return contrast(p.text,surface)>=4.5?p.text:contrast('#FFFFFF',surface)>=4.5?'#FFFFFF':contrast('#182238',surface)>=4.5?'#182238':'#000000';
 }
 if(role==='shadow')return p.shadow;
 if(role==='border')return colored&&l<.5?value:p.border;
 // Special purpose colors (red/blue/amber) remain distinguishable; pale semantic
 // fills are converted to a tinted surface in dark mode.
 if([p.page,p.surface,p.raised,p.primary,p.primaryStrong,p.navActive,p.subtle].some(c=>c.toUpperCase()===value.toUpperCase()))return value;
 if(/^rgba?\(/.test(value)&&l<.08)return value;
 if(colored){
  if(l>.65&&mode==='dark')return p.raised;
  return value;
 }
 if(l<.19)return p.primaryStrong;
 if(l<.40)return p.primary;
 if(l<.72)return p.subtle;
 if(l<.93)return p.raised;
 return p.surface;
}
module.exports={palettes,paletteColor,contrast};
