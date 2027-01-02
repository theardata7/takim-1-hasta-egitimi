import {ThemePreferences} from "../components/theme-switch";
import { AppText as Text } from "../components/accessibility";
import React from "react";
import {StyleSheet} from "react-native";
import {View, ScrollView, Pressable, StatusBar} from "../components/indigo-primitives";
import {router} from "expo-router";
import {useHealthSummary} from "../hooks/use-health-summary";
import {useResponsiveWidth} from "../hooks/use-responsive-width";
import {AppScreen,AppHeader,GlassCard,SectionHeader,AppTool,AppIcon,theme} from "../components/app-ui";

export default function Profile(){
 const {summary,user,loading,error,retry}=useHealthSummary(),{width}=useResponsiveWidth(),wide=width>=850;
 const first=user?.fullName.trim().charAt(0).toLocaleUpperCase("tr-TR");
 return <AppScreen edges={["top","left","right"]} style={s.safe}><StatusBar barStyle="light-content"/><ScrollView contentContainerStyle={s.page} showsVerticalScrollIndicator={false}>
  <AppHeader title="Profil" subtitle="Hesabın ve sağlık kayıtların." icon="home" actionLabel="Ana sayfaya dön" onAction={()=>router.navigate("/")}/>
  <View style={[s.workspace,wide&&{flexDirection:"row",alignItems:"flex-start"}]}>
   <View style={[s.column,wide&&{flex:1}]}>
    <GlassCard style={s.profileCard}>
     <View style={s.avatar}>{first?<Text style={s.initial}>{first}</Text>:<AppIcon name="profile" size={34} color={theme.ink}/>}</View>
     <Text style={s.name}>{loading?"Yükleniyor…":user?.fullName||"Misafir profil"}</Text>
     <Text style={s.hint}>{user?"Kişisel hesabın":"Kayıtlarını bu cihazda misafir olarak da tutabilirsin."}</Text>
     <Pressable accessibilityRole="button" style={s.action} onPress={()=>router.navigate(user?"/account":"/auth")}><Text style={s.actionText}>{user?"Hesabı düzenle":"Giriş yap / hesap oluştur"}</Text><AppIcon name="arrow" color={theme.white} size={18}/></Pressable>
     <View style={s.counts}>
      <View style={s.count}><Text style={s.number}>{summary?.activity?.days??"—"}</Text><Text style={s.countLabel}>Hareket günü</Text></View>
      <View style={s.count}><Text style={s.number}>{summary?.medicines?.total??"—"}</Text><Text style={s.countLabel}>Günlük doz</Text></View>
      <View style={s.count}><Text style={s.number}>{summary?.meals?.count??"—"}</Text><Text style={s.countLabel}>Bugünkü öğün</Text></View>
     </View>
    </GlassCard>
    {error&&<Pressable accessibilityRole="button" onPress={retry}><GlassCard><Text style={s.hint}>Kayıtlar okunamadı. Yeniden dene.</Text></GlassCard></Pressable>}
    <SectionHeader title="Gizlilik"/>
    <GlassCard style={s.privacy}><View style={s.privacyIcon}><AppIcon name="lock"/></View><View style={{flex:1}}><Text style={s.privacyTitle}>Cihazındaki kayıtlar</Text><Text style={s.privacyBody}>Su, tansiyon, öğün ve ilaç kayıtları bu cihazda tutulur ve diğer cihazlarla eşitlenmez. Bu prototipte sağlık günlükleri şifreli tıbbi arşiv değildir. Ortak cihazlarda hassas bilgi girme. Sağlık asistanına kişisel sağlık bilgisi gönderme.</Text></View></GlassCard>
   </View>
   <View style={[s.column,wide&&{flex:1}]}>
    <SectionHeader title="Görünüm"/><GlassCard><ThemePreferences/></GlassCard><SectionHeader title="Hesap ve ayarlar"/>
    <AppTool icon="settings" label="Sağlık merkezi ve erişilebilirlik" detail="Aile profilleri, büyük yazı ve kontrast" onPress={()=>router.navigate("/saglik-merkezi")}/>
    <AppTool icon="profile" label={user?"Hesap bilgileri":"Giriş ve kayıt"} detail={user?"İsmini güncelle, çıkış yap veya hesabını yönet":"Kendi hesabına eriş"} onPress={()=>router.navigate(user?"/account":"/auth")}/>
    <AppTool icon="pill" label="İlaç hatırlatmaları" detail="İlaç planı ve saatler" onPress={()=>router.navigate("/ilaclarim")}/>
    <AppTool icon="clock" label="Hareket hatırlatması" detail="Günlük program ayarları" onPress={()=>router.navigate("/aktivite")}/>
    <SectionHeader title="Öğren ve takip et"/>
    <AppTool icon="stats" label="Sağlık verilerim" detail="Cihazındaki özet" onPress={()=>router.navigate("/istatistik")}/>
    <AppTool icon="book" label="Eğitim kütüphanesi" detail="Hasta eğitim kartları" onPress={()=>router.navigate("/egitim")}/>
    <AppTool icon="chat" label="Sağlık asistanı" detail="Genel eğitim soruları" onPress={()=>router.navigate("/sor")}/>
   </View>
  </View>
  <Text style={s.footer}>Esenivo · Sağlık eğitimi ve kişisel takip</Text>
 </ScrollView></AppScreen>;
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:theme.dark},page:{width:"100%",maxWidth:1030,alignSelf:"center",padding:20,paddingBottom:30,gap:10},workspace:{gap:19},column:{minWidth:0,gap:10},profileCard:{alignItems:"center",padding:20,gap:9},avatar:{width:82,height:82,borderRadius:42,borderWidth:3,borderColor:"#F8FFF8",backgroundColor:"#9FCABB",alignItems:"center",justifyContent:"center"},initial:{fontSize:33,color:theme.ink,fontWeight:"700"},name:{fontSize:24,fontWeight:"700",color:theme.ink,textAlign:"center",letterSpacing:-.6},hint:{fontSize:12,lineHeight:18,color:theme.sub,textAlign:"center"},action:{backgroundColor:"#12383D",borderRadius:24,flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:18,paddingHorizontal:15,paddingVertical:14,marginVertical:8},actionText:{fontSize:13,color:theme.white,fontWeight:"700"},counts:{flexDirection:"row",gap:7,width:"100%"},count:{flex:1,minWidth:0,backgroundColor:"#D5E7DB",borderRadius:16,paddingVertical:13,paddingHorizontal:8,alignItems:"center"},number:{fontWeight:"700",color:theme.ink,fontSize:24},countLabel:{fontSize:10,textAlign:"center",color:theme.sub,lineHeight:15,marginTop:4},privacy:{flexDirection:"row",gap:11,alignItems:"flex-start"},privacyIcon:{width:39,height:39,borderRadius:13,justifyContent:"center",alignItems:"center",backgroundColor:"#D2E4DA"},privacyTitle:{color:theme.ink,fontWeight:"700",fontSize:14},privacyBody:{color:theme.sub,fontSize:12,lineHeight:19,marginTop:4},footer:{color:theme.muted,fontSize:12,textAlign:"center",marginTop:18}});
