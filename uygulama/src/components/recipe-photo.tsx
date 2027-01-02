import React from "react";
import {Image} from "react-native";
import {View} from "./indigo-primitives";
import { AppIcon, theme } from "./app-ui";
import photoIds from "../data/recipe-photo-ids.json";

const sheets = [
  require("../../assets/images/recipes/sheet-0.jpg"),
  require("../../assets/images/recipes/sheet-1.jpg"),
  require("../../assets/images/recipes/sheet-2.jpg"),
  require("../../assets/images/recipes/sheet-3.jpg"),
  require("../../assets/images/recipes/sheet-4.jpg"),
  require("../../assets/images/recipes/sheet-5.jpg"),
];
const photoIndex = new Map(photoIds.map((id, index) => [id, index]));
export function RecipePhoto({ id, size = 62 }: { id:string; size?:number }) {
  const n = photoIndex.get(id);
  const tile = n === undefined ? 0 : n % 30;
  return (
    <View accessible={false} style={{ width:size, height:size, flexShrink:0, borderRadius:Math.round(size*.22), overflow:"hidden", backgroundColor:theme.pale, alignItems:"center", justifyContent:"center" }}>
      {n === undefined ? <AppIcon name="food" size={25}/> : <Image
        accessible={false}
        source={sheets[Math.floor(n/30)]}
        resizeMode="stretch"
        style={{ position:"absolute", width:size*6, height:size*5, left:-(tile%6)*size, top:-Math.floor(tile/6)*size }}
      />}
    </View>
  );
}
