export type WmrWidgetMeta = {
    id: string;
    title: string;
    variants: any[];
};
export const listWmrWidgets = async (): Promise<WmrWidgetMeta[]> => [];
export const getWidgetPreviewUrl = (id: string, variant: any): string => '';
export const getWidgetXmlBaseUrl = (widget: WmrWidgetMeta, variant: any): string => '';
