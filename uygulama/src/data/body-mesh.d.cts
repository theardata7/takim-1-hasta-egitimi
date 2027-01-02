export function projectBody(angle:number,muscles?:string[],zoom?:number,selectedRegion?:string): {key:string;path:string;fill:string;marked:boolean;region:string;depth:number}[];


export function getBodyGeometry():{positions:number[];normals:number[];regions:string[];groups:string[]};

export function getIndexedBody():{points:number[][]; normals:number[][]; faces:{ids:number[];region:string;group:string}[]};
