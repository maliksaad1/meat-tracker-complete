
import React from "react";
import {
  OpaqueColorValue,
  StyleProp,
  TextStyle,
  ViewStyle,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight } from "expo-symbols";

// Mapping of symbol names to MaterialIcons names
const MAPPING = {
  'house': 'home',
  'plus.circle': 'add-circle',
  'chart.bar': 'bar-chart',
  'banknote': 'attach-money',
  'person.circle': 'person',
  'building.2': 'business',
  'scalemass': 'scale',
  'line.3.horizontal.decrease.circle': 'filter-list',
  'tray': 'inbox',
  'chevron.down': 'keyboard-arrow-down',
  'pencil': 'edit',
  'trash': 'delete',
  'phone': 'phone',
  'calendar': 'date-range',
  'xmark': 'close',
} as const;

export type IconSymbolName = keyof typeof MAPPING;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<ViewStyle>;
  weight?: SymbolWeight;
}) {
  const iconName = MAPPING[name] || 'help';
  
  return (
    <MaterialIcons
      name={iconName as any}
      size={size}
      color={color}
      style={style}
    />
  );
}
