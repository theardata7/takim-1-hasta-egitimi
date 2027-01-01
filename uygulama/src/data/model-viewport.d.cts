export function maxModelZoom(mode: "atlas" | "model"): number;
export function clampModelZoom(mode: "atlas" | "model", zoom: number): number;
export function atlasViewport(view: "front" | "back", zoom: number): {x:number;y:number;width:number;height:number;viewBox:string};
