import { Platform } from "react-native";
import Constants from "expo-constants";
import {resolveApiBase} from "./api-base.cjs";
export const healthApi=(path:string)=>resolveApiBase({platform:Platform.OS,development:__DEV__,webUrl:process.env.EXPO_PUBLIC_WEB_API_URL,nativeUrl:process.env.EXPO_PUBLIC_API_URL,hostUri:Constants.expoConfig?.hostUri})+"/api/"+path;
