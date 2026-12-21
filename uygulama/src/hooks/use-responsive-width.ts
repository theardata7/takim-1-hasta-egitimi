import { useSyncExternalStore } from "react";
import { useWindowDimensions } from "react-native";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

// Keep the initial server and client markup identical, then use the real viewport.
export function useResponsiveWidth() {
  const { width } = useWindowDimensions();
  const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  return { width: hydrated ? width : 390, hydrated };
}
