import { AppText as Text } from "../components/accessibility";
import { AppScreen } from "../components/app-ui";
import React, { useRef, useState } from "react";
import {StyleSheet, KeyboardAvoidingView, Platform} from "react-native";
import {View, ScrollView, TextInput, Pressable} from "../components/indigo-primitives";
import { router } from "expo-router";
import { useResponsiveWidth } from "../hooks/use-responsive-width";
import { estimateEnergy, type EnergyErrors, type EnergyResult, type EnergyInput } from "../data/energy-calculator.cjs";

type Goal = "koruma" | "verme" | "alma";
const ink="#12383D", paper="#DCEAE4", line="#B8D1C5", accent="#24665E";
const activities = [["az","Hareketsiz","Çoğunlukla oturarak"],["hafif","Hafif aktif","Az hareket"],["orta","Orta aktif","Düzenli hareket"],["yuksek","Çok aktif","Yoğun günlük hareket"]] as const;
const goals = [["koruma","Koruma"],["verme","Kilo verme"],["alma","Kilo alma"]] as const;
const format=(n:number)=>n.toLocaleString("tr-TR");

export default function KaloriEkrani() {
 const {width}=useResponsiveWidth(), wide=width>=950;
 const [input,setInput]=useState<EnergyInput>({age:"",height:"",weight:"",sex:"erkek",activity:"hafif"});
 const [goal,setGoal]=useState<Goal>("koruma");
 const [errors,setErrors]=useState<EnergyErrors>({});
 const [result,setResult]=useState<EnergyResult|null>(null);
 const [showMacros,setShowMacros]=useState(false);
 const scroll=useRef<React.ComponentRef<typeof ScrollView>>(null);
 function change<K extends keyof EnergyInput>(key:K,value:EnergyInput[K]) {
  setInput(previous=>({...previous,[key]:value})); setResult(null); setShowMacros(false); setErrors({});
 }
 function calculate(){
  const estimate=estimateEnergy(input);
  if(!estimate.ok){setErrors(estimate.errors);setResult(null);setShowMacros(false);scroll.current?.scrollTo({y:0,animated:true});return;}
  setErrors({});setResult(estimate);setShowMacros(false);
  if(!wide) requestAnimationFrame(()=>requestAnimationFrame(()=>scroll.current?.scrollToEnd({animated:true})));
 }
 return <AppScreen style={s.safe}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==="ios"?"padding":undefined}>
  <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.page,wide&&s.pageWide]}>
   <Pressable onPress={()=>router.canGoBack()?router.back():router.replace("/")} accessibilityRole="button"><Text style={s.back}>← Ana araçlar</Text></Pressable>
   <View style={s.header}><Text style={[s.title,wide&&{fontSize:32,lineHeight:39}]}>Günlük enerji hesabı</Text><Text style={s.sub}>Günlük enerji harcamanın yaklaşık hesabı. Bilgilerin cihazında kalır.</Text></View>
   <View style={[s.workspace,wide&&s.row]}>
    <View style={[s.form,wide&&{flex:1.25}]}>
     <Text style={s.section}>Ölçülerin</Text>
     <View style={s.fields}>{([["age","Yaş","yıl","30"],["height","Boy","cm","175"],["weight","Ağırlık","kg","70"]] as const).map(([key,label,unit,placeholder])=><View key={key} style={s.field}>
      <Text style={s.label}>{label}</Text><View style={[s.inputWrap,errors[key]&&s.invalid]}><TextInput accessibilityLabel={label+" ("+unit+")"} style={s.input} placeholder={placeholder} placeholderTextColor="#8C918D" keyboardType="decimal-pad" value={input[key]} onChangeText={v=>change(key,v)} maxLength={7}/><Text style={s.unit}>{unit}</Text></View>{errors[key]&&<Text accessibilityRole="alert" style={s.error}>{errors[key]}</Text>}
     </View>)}</View>
     <Text style={s.label}>Formül</Text><View style={s.chips}>{(["erkek","kadin"] as const).map(value=><Pressable key={value} accessibilityRole="button" accessibilityState={{selected:input.sex===value}} onPress={()=>change("sex",value)} style={[s.chip,input.sex===value&&s.selected]}><Text style={[s.chipText,input.sex===value&&s.selectedText]}>{value==="erkek"?"Erkek":"Kadın"}</Text></Pressable>)}</View>
     <Text style={s.label}>Günlük aktivite</Text><View style={s.activityGrid}>{activities.map(([value,label,detail])=><Pressable key={value} accessibilityRole="button" accessibilityState={{selected:input.activity===value}} onPress={()=>change("activity",value)} style={[s.choice,input.activity===value&&s.choiceSelected]}><View style={s.choiceTop}><Text style={s.choiceText}>{label}</Text><View style={[s.radio,input.activity===value&&s.radioOn]}/></View><Text style={s.choiceDetail}>{detail}</Text></Pressable>)}</View>
     <Text style={s.label}>Hedefin</Text><View style={s.chips}>{goals.map(([value,label])=><Pressable key={value} accessibilityRole="button" accessibilityState={{selected:goal===value}} onPress={()=>setGoal(value)} style={[s.chip,goal===value&&s.selected]}><Text style={[s.chipText,goal===value&&s.selectedText]}>{label}</Text></Pressable>)}</View>
     {!!Object.keys(errors).length&&<Text accessibilityRole="alert" style={s.errorBox}>{errors.form||"İşaretlenen ölçüleri kontrol edip tekrar hesapla."}</Text>}
     <Pressable accessibilityRole="button" style={({pressed})=>[s.submit,pressed&&{opacity:.8}]} onPress={calculate}><Text style={s.submitText}>Enerjimi hesapla</Text><Text style={s.submitText}>↗</Text></Pressable>
    </View>
    <View style={[s.result,wide&&{flex:1}]}>
     <Text style={s.resultLabel}>GÜNLÜK ENERJİ TAHMİNİ</Text>
     <View accessibilityLiveRegion="polite">
      <Text style={s.big}>{result?format(result.tdee):"—"}</Text><Text style={s.resultUnit}>kcal / gün · mevcut ağırlığı koruma tahmini</Text>
      {result?<><View style={s.rule}/><View style={s.stat}><Text style={s.statLabel}>Dinlenme enerjisi (BMR)</Text><Text style={s.statValue}>{format(result.bmr)} kcal</Text></View><View style={s.stat}><Text style={s.statLabel}>Aktivite katsayısı</Text><Text style={s.statValue}>× {String(result.factor).replace(".",",")}</Text></View><View style={s.rule}/><Text style={s.resultCopy}>{goal==="koruma"?"Bu değer mevcut ağırlığın korunması için genel bir harcama tahminidir.":"Kilo değişimi için güvenli enerji hedefi kişiden kişiye değişir. Bu sonuç bir kilo alma/verme reçetesi değildir; sağlık uzmanıyla değerlendirilmelidir."}</Text>
       <Pressable accessibilityRole="button" accessibilityState={{expanded:showMacros}} onPress={()=>setShowMacros(v=>!v)} style={s.macroButton}><Text style={s.macroToggle}>{showMacros?"Örnek dağılımı gizle −":"Örnek makro dağılımı +"}</Text></Pressable>
       {showMacros&&<View><Text style={s.resultCopy}>Yalnızca enerji hesabının %25 / %50 / %25 dağılımına matematiksel örnek; kişisel beslenme hedefi değildir.</Text><View style={s.macroBar}><View style={{flex:1,backgroundColor:"#CB775A"}}/><View style={{flex:2,backgroundColor:"#E7D6AE"}}/><View style={{flex:1,backgroundColor:"#88A79B"}}/></View>{([["Protein",result.macros.protein],["Karbonhidrat",result.macros.carbohydrate],["Yağ",result.macros.fat]] as const).map(([name,val])=><View key={name} style={s.stat}><Text style={s.statLabel}>{name}</Text><Text style={s.statValue}>{val} g</Text></View>)}</View>}
      </>:<Text style={s.empty}>Ölçülerini gir, aktivite düzeyini seç ve hesapla. Sonuç burada anında görünecek.</Text>}
     </View>
     <Text style={s.formula}>Mifflin–St Jeor · BMR × aktivite katsayısı</Text>
    </View>
   </View>
   <Text style={s.note}>18 yaş ve üzeri yetişkinler için genel eğitim aracıdır. Gebelik, emzirme veya sağlık durumlarına özel değerlendirme yapmaz. Tıbbi görüş ya da kişisel diyet yerine geçmez.</Text>
  </ScrollView>
 </KeyboardAvoidingView></AppScreen>;
}
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:"#12383D"},page:{width:"100%",maxWidth:1250,alignSelf:"center",padding:20,paddingBottom:45,gap:20},pageWide:{paddingHorizontal:40,paddingTop:30},
 back:{color:"#DDF4E8",fontSize:13,fontWeight:"600"},header:{borderBottomWidth:1,borderBottomColor:"#678D86",paddingBottom:14,gap:8},kicker:{color:"#BAE4CC",fontSize:12,fontWeight:"700",letterSpacing:1.4},title:{fontWeight:"700",fontSize:28,lineHeight:35,color:"#F5FFFC",letterSpacing:-1.6},sub:{fontSize:15,lineHeight:23,color:"#D2E9E1"},
 workspace:{gap:16},row:{flexDirection:"row",alignItems:"flex-start"},form:{borderRadius:24,backgroundColor:"#F5FBF7",borderWidth:1,borderColor:line,padding:20,gap:13,minWidth:0},section:{fontSize:19,fontWeight:"700",color:ink},fields:{flexDirection:"row",flexWrap:"wrap",gap:10},field:{flexGrow:1,flexBasis:90,minWidth:85},label:{color:ink,fontSize:13,fontWeight:"700",marginBottom:4},inputWrap:{borderRadius:14,flexDirection:"row",alignItems:"center",borderWidth:1,borderColor:line,backgroundColor:paper,minHeight:52,paddingHorizontal:10},input:{flex:1,minWidth:0,color:ink,fontSize:18,paddingVertical:10},unit:{color:"#5C6863",fontSize:11},invalid:{borderColor:"#A52D28",borderWidth:2},error:{color:"#A52D28",fontSize:12,lineHeight:17,marginTop:4},errorBox:{padding:10,backgroundColor:"#FCE7E2",color:"#922A23",fontSize:13,lineHeight:19},
 chips:{flexDirection:"row",gap:7,flexWrap:"wrap"},chip:{borderRadius:15,flexGrow:1,flexBasis:85,padding:13,borderWidth:1,borderColor:line,alignItems:"center"},chipText:{color:ink,fontSize:12,fontWeight:"600"},selected:{backgroundColor:ink,borderColor:ink},selectedText:{color:"#FFFFFF"},activityGrid:{flexDirection:"row",flexWrap:"wrap",gap:8},choice:{borderRadius:16,flexBasis:"46%",flexGrow:1,borderWidth:1,borderColor:line,padding:12,gap:5},choiceSelected:{borderColor:accent,backgroundColor:"#D8EEE3"},choiceTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:6},choiceText:{color:ink,fontWeight:"700",fontSize:13},choiceDetail:{color:"#5A655E",fontSize:11},radio:{width:15,height:15,borderRadius:10,borderWidth:1,borderColor:"#8C938C"},radioOn:{borderColor:accent,borderWidth:5},submit:{borderRadius:17,marginTop:6,backgroundColor:accent,paddingVertical:16,paddingHorizontal:18,flexDirection:"row",justifyContent:"space-between"},submitText:{color:"white",fontWeight:"700",fontSize:15},
 result:{borderRadius:24,backgroundColor:ink,padding:24,minWidth:0,gap:12},resultLabel:{color:"#BAE4CC",fontSize:12,letterSpacing:1.3,fontWeight:"700"},big:{color:"#F0FBF3",fontSize:64,fontWeight:"700",lineHeight:77,letterSpacing:-2},resultUnit:{color:"#D9EAE3",fontSize:13,lineHeight:19},empty:{color:"#D9EAE3",fontSize:15,lineHeight:24,marginVertical:28},rule:{height:1,backgroundColor:"#557D77",marginVertical:18},stat:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:14,marginVertical:7},statLabel:{color:"#D9EAE3",fontSize:13,flex:1},statValue:{color:"#F0FBF3",fontWeight:"700",fontSize:16},resultCopy:{color:"#D9EAE3",fontSize:13,lineHeight:21},formula:{color:"#BBD5CD",fontSize:11,marginTop:17},macroButton:{borderTopWidth:1,borderTopColor:"#557D77",paddingVertical:15,marginTop:12},macroToggle:{color:"#BAE4CC",fontWeight:"700",fontSize:13},macroBar:{borderRadius:5,overflow:"hidden",height:10,flexDirection:"row",marginVertical:12},note:{fontSize:12,lineHeight:20,color:"#D2E9E1",maxWidth:900}
});
