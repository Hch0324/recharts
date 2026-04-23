import * as React from 'react';
import { forwardRef } from 'react';
import { arrayTooltipSearcher } from '../state/optionsSlice';
import { CartesianChart } from './CartesianChart';
import { CartesianChartProps, TooltipEventType } from '../util/types';

const allowedTooltipTypes: ReadonlyArray<TooltipEventType> = ['axis', 'item'];

export type LayoutType = 'horizontal' | 'vertical';

export type ValueFormatterType = 'number' | 'percent' | 'currency' | 'compact';

export interface WaterfallDataItem {
  name: string;
  value?: number;
  isTotal?: boolean;
  isSum?: boolean;
  groupKey?: string;
  children?: WaterfallDataItem[];
  formatter?: ValueFormatterType;
  precision?: number;
  prefix?: string;
  suffix?: string;
}

export interface WaterfallChartProps extends Omit<CartesianChartProps<WaterfallDataItem>, 'baseValue'> {
  highlightScope?: {
    faded?: number | 'last' | 'all';
    highlighted?: number | 'last' | 'all';
  };
  layout?: LayoutType;
  baseValue?: number | 'auto';
  autoSum?: boolean;
  sumLabel?: string;
  negativeAnchor?: number;
  positiveColor?: string;
  negativeColor?: string;
  totalColor?: string;
  connectorLineColor?: string;
  connectorLineWidth?: number;
  connectorLineDash?: string;
  showAnimation?: boolean;
  animationDuration?: number;
  animationEasing?: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear';
  valueFormatter?: ValueFormatterType;
  valuePrecision?: number;
  valuePrefix?: string;
  valueSuffix?: string;
  emptyColor?: string;
  errorColor?: string;
}

export const WaterfallChart = forwardRef<SVGSVGElement, WaterfallChartProps>(
  (props: WaterfallChartProps, ref) => {
    const { baseValue, ...restProps } = props;
    const chartProps = {
      ...restProps,
      baseValue: baseValue === 'auto' ? undefined : baseValue,
    } as CartesianChartProps<WaterfallDataItem>;

    return (
      <CartesianChart
        chartName="WaterfallChart"
        defaultTooltipEventType="axis"
        validateTooltipEventTypes={allowedTooltipTypes}
        tooltipPayloadSearcher={arrayTooltipSearcher}
        categoricalChartProps={chartProps}
        ref={ref}
      />
    );
  },
) as <DataPointType = WaterfallDataItem>(
  props: WaterfallChartProps & { ref?: React.Ref<SVGSVGElement> },
) => React.ReactElement;
