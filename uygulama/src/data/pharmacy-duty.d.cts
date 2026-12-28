import type { Pharmacy } from "./pharmacies.cjs";
export type DutyDataset={pharmacies:Pharmacy[];validFrom:string;validUntil:string};
export function dutyWindow(now?:Date):{day:string;start:number;end:number};
export function parseDuty(xml:string,now?:Date):DutyDataset;

export function parseMunicipalDuty(html:string,now?:Date):DutyDataset;
