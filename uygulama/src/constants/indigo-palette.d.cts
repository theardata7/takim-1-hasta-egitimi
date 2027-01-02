export type Mode = "light"|"dark";
export type Palette = {page:string;surface:string;raised:string;border:string;text:string;muted:string;primary:string;primaryStrong:string;onPrimary:string;nav:string;navActive:string;subtle:string;shadow:string};
export const palettes: Record<Mode,Palette>;
export function paletteColor<T>(value:T,mode:Mode,role:"background"|"foreground"|"shadow"|"border",bg?:string):T;
export function contrast(a:string,b:string):number;
