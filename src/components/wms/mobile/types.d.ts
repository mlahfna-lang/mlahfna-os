// Ambient declarations for React Native Mobile Scanner module
declare module "react-native" {
  import * as React from "react";

  export interface ViewStyle {
    [key: string]: any;
  }
  export interface TextStyle {
    [key: string]: any;
  }
  export interface StyleSheetNamedStyles {
    [key: string]: ViewStyle | TextStyle;
  }

  export const StyleSheet: {
    create<T extends StyleSheetNamedStyles>(styles: T): T;
    absoluteFillObject: ViewStyle;
  };

  export const View: React.FC<any>;
  export const Text: React.FC<any>;
  export const TouchableOpacity: React.FC<any>;
  export const ScrollView: React.FC<any>;
  export const FlatList: React.FC<any>;
  export const TextInput: React.FC<any>;
  export const SafeAreaView: React.FC<any>;
  export const StatusBar: React.FC<any>;
  export const Alert: {
    alert: (title: string, message?: string, buttons?: any[]) => void;
  };
  export const Vibration: {
    vibrate: (pattern?: number | number[]) => void;
  };
  export const Dimensions: {
    get: (dim: "window" | "screen") => { width: number; height: number };
  };
  export const Animated: any;
}

declare module "react-native-vision-camera" {
  import * as React from "react";

  export interface Point {
    x: number;
    y: number;
  }

  export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
  }

  export interface Code {
    type: string;
    value?: string;
    frame?: Rect;
    corners?: Point[];
  }

  export interface CodeScannerConfig {
    codeTypes: string[];
    onCodeScanned: (codes: Code[], frame: any) => void;
  }

  export function useCameraDevice(position: "back" | "front"): any;
  export function useCameraPermission(): {
    hasPermission: boolean;
    requestPermission: () => Promise<boolean>;
  };
  export function useCodeScanner(config: CodeScannerConfig): any;

  export const Camera: React.FC<any>;
}

declare module "react-native-svg" {
  import * as React from "react";
  export const Svg: React.FC<any>;
  export const Rect: React.FC<any>;
  export const Path: React.FC<any>;
  export const Text: React.FC<any>;
  export const G: React.FC<any>;
  export default Svg;
}
