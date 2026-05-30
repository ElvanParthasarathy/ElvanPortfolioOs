export interface AppsData {
  id: string;
  title: string;
  desktop: boolean;
  img: string;
  iconComponent?: JSX.Element;
  show?: boolean;
  width?: number;
  height?: number;
  minWidth?: number;
  minHeight?: number;
  aspectRatio?: number;
  x?: number;
  y?: number;
  content?: JSX.Element;
  link?: string;
  max?: boolean;
  bgClassName?: string;
  forceLightMode?: boolean;
  forceDarkMode?: boolean;
  mobileDarkOnly?: boolean;
  autoHeight?: boolean;
  hideInDrawer?: boolean;
}
