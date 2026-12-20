import React, { useMemo, useState } from "react";
import { ScrollView, View, Text, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

type Ingredient = { name: string; amount: number; unit: string };
type Recipe = { id: string; title: string; emoji: string; minutes: number; servings: number; calories: number; protein: number; category: string; ingredients: Ingredient[]; steps: string[] };
const RECIPES: Recipe[] = [
 {id:"chicken",title:"Fırında sebzeli tavuk",emoji:"🍗",minutes:35,servings:2,calories:410,protein:46,category:"Yüksek protein",ingredients:[{name:"Tavuk göğsü",amount:300,unit:"g"},{name:"Kabak",amount:1,unit:"adet"},{name:"Kırmızı biber",amount:1,unit:"adet"},{name:"Zeytinyağı",amount:1,unit:"yemek kaşığı"}],steps:["Fırını 190°C'ye ısıt.","Tavuk ve sebzeleri eşit parçalara doğra.","Zeytinyağı ve baharatlarla harmanla.","Tavuk tamamen pişene kadar yaklaşık 25–30 dakika fırınla."]},
 {id:"oats",title:"Yoğurtlu yulaf kasesi",emoji:"🥣",minutes:10,servings:1,calories:365,protein:22,category:"Pratik kahvaltı",ingredients:[{name:"Yulaf",amount:50,unit:"g"},{name:"Sade yoğurt",amount:200,unit:"g"},{name:"Küçük muz",amount:1,unit:"adet"}],steps:["Yoğurdu ve yulafı bir kasede karıştır.","Muzu dilimleyip üzerine ekle.","İsteğe göre tarçın serp ve servis et."]},
 {id:"soup",title:"Sebzeli mercimek çorbası",emoji:"🍲",minutes:40,servings:4,calories:235,protein:13,category:"Lif kaynağı",ingredients:[{name:"Kırmızı mercimek",amount:200,unit:"g"},{name:"Havuç",amount:1,unit:"adet"},{name:"Soğan",amount:1,unit:"adet"},{name:"Zeytinyağı",amount:1,unit:"yemek kaşığı"},{name:"Su",amount:1,unit:"litre"}],steps:["Mercimeği yıka, sebzeleri doğra.","Soğan ve havucu az yağda çevir.","Mercimek ve suyu ekleyip yumuşayana kadar pişir.","Pürüzsüz olana kadar blenderdan geçir."]},
 {id:"salmon",title:"Limonlu somon ve brokoli",emoji:"🐟",minutes:30,servings:2,calories:460,protein:38,category:"Omega-3",ingredients:[{name:"Somon",amount:300,unit:"g"},{name:"Brokoli",amount:300,unit:"g"},{name:"Zeytinyağı",amount:1,unit:"yemek kaşığı"},{name:"Limon",amount:1,unit:"adet"}],steps:["Fırını 190°C'ye ısıt.","Somon ve brokoliyi tepsiye yerleştir.","Yağ ve limon suyunu ekle.","Somon tamamen pişene kadar yaklaşık 18–22 dakika pişir."]}
];
export default function YemekHazirlama() {
 const [selected,setSelected]=useState(RECIPES[0].id);
 const [servings,setServings]=useState(RECIPES[0].servings);
 const [completed,setCompleted]=useState<number[]>([]);
 const recipe=useMemo(()=>RECIPES.find(r=>r.id===selected) ?? RECIPES[0],[selected]);
 const factor=servings/recipe.servings;
 return <SafeAreaView style={styles.safe}><ScrollView contentContainerStyle={styles.container}>
 <Pressable accessibilityRole="button" onPress={()=>router.back()}><Text style={styles.back}>← Beslenmeye dön</Text></Press>
 <Text style={styles.title}>👨‍🍳 Yemek hazırlama</Text>
 <Text style={styles.subtitle}>Tarif seç, malzemeleri porsiyonuna göre hesapla ve hazırlık adımlarını tamamla.</Text>
 <Text style={styles.heading}>Tarif koleksiyonu</Text>
 <View style={styles.grid}>{RECIPES.map(r=><Pressable key={r.id} accessibilityRole="button" accessibilityState={{selected:selected===r.id}} onPress={()=>{setSelected(r.id);setServings(r.servings);setCompleted([]);}} style={[styles.recipe,selected===r.id&&styles.selected]}><Text style={styles.recipeTitle}>{r.emoji} {r.title}</Text><Text style={styles.muted}>{r.minutes} dk · {r.category}</Text></Press>)}</View>
 <View style={styles.card}><Text style={styles.heading}>{recipe.title}</Text>
 <Text style={styles.muted}>Porsiyon başına yaklaşık {recipe.calories} kcal · {recipe.protein} g protein</Text>
 <Text style={styles.note}>Değerler tahminidir; kişisel tıbbi beslenme önerisi değildir.</Text>
 <View style={styles.counter}><Text style={styles.counterLabel}>{servings} porsiyon</Text><Pressable accessibilityRole="button" accessibilityLabel="Porsiyon azalt" onPress={()=>setServings(v=>Math.max(1,v-1))} style={styles.button}><Text style={styles.buttonText}>−</Text></Press><Pressable accessibilityRole="button" accessibilityLabel="Porsiyon artır" onPress={()=>setServings(v=>Math.min(12,v+1))} style={styles.button}><Text style={styles.buttonText}>+</Text></Press></View>
 <Text style={styles.heading}>🛒 Malzemeler</Text>{recipe.ingredients.map((i,index)=><Text key={index} style={styles.item}>• {Number((i.amount*factor).toFixed(2))} {i.unit} {i.name}</Text>)}
 <Text style={styles.heading}>🍳 Hazırlama adımları</Text>{recipe.steps.map((step,index)=><Pressable key={index} accessibilityRole="checkbox" accessibilityState={{checked:completed.includes(index)}} onPress={()=>setCompleted(v=>v.includes(index)?v.filter(n=>n!==index):[...v,index])} style={styles.step}><Text style={styles.item}>{completed.includes(index)?"☑":"☐"} {index+1}. {step}</Text></Press>)}
 <Text style={styles.note}>{completed.length}/{recipe.steps.length} adım tamamlandı. Tarifler beslenme günlüğüne otomatik kaydedilmez.</Text>
 </View></ScrollView></SafeAreaView>;
}
const styles=StyleSheet.create({safe:{flex:1,backgroundColor:"#F0FDFA"},container:{padding:20,paddingBottom:60,maxWidth:850,width:"100%",alignSelf:"center"},back:{color:"#0F766E",fontWeight:"700",marginBottom:16},title:{fontSize:30,fontWeight:"900",color:"#134E4A"},subtitle:{color:"#475569",marginTop:8,marginBottom:20,lineHeight:22},heading:{fontSize:20,fontWeight:"800",color:"#134E4A",marginTop:20,marginBottom:12},grid:{flexDirection:"row",flexWrap:"wrap",gap:10},recipe:{width:"48%",minWidth:145,flexGrow:1,padding:15,borderRadius:16,backgroundColor:"#FFFFFF",borderWidth:1,borderColor:"#CCFBF1"},selected:{borderColor:"#0D9488",borderWidth:2,backgroundColor:"#CCFBF1"},recipeTitle:{fontWeight:"800",color:"#0F172A",fontSize:15},muted:{color:"#64748B",marginTop:6},card:{marginTop:20,padding:20,borderRadius:22,backgroundColor:"#FFFFFF"},note:{color:"#64748B",fontSize:12,marginTop:12,lineHeight:18},counter:{flexDirection:"row",alignItems:"center",gap:12,marginTop:18},counterLabel:{fontSize:16,fontWeight:"700",flex:1,color:"#0F172A"},button:{backgroundColor:"#0F766E",width:40,height:40,borderRadius:12,alignItems:"center",justifyContent:"center"},buttonText:{color:"white",fontSize:24,fontWeight:"800"},item:{color:"#334155",fontSize:15,lineHeight:24},step:{paddingVertical:9,borderBottomWidth:1,borderBottomColor:"#F1F5F9"}});
