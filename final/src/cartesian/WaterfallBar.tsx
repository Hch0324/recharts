import * as React from 'react';
import { useMemo } from 'react';
import { Layer } from '../container/Layer';
import { Rectangle } from '../shape/Rectangle';
import { uniqueId } from '../util/DataUtils';
import { WaterfallDataItem, LayoutType, ValueFormatterType } from '../chart/WaterfallChart';
import { useOffsetInternal } from '../context/chartLayoutContext';

export interface WaterfallBarProps {
  data: WaterfallDataItem[];
  layout?: LayoutType;
  baseValue?: number | 'auto';
  positiveColor?: string;
  negativeColor?: string;
  totalColor?: string;
  connectorLineColor?: string;
  connectorLineWidth?: number;
  connectorLineDash?: string;
  hide?: boolean;
  barSize?: number;
  maxBarSize?: number;
  label?: boolean | object | React.ReactElement | ((props: WaterfallBarLabelProps) => React.ReactElement);
  showAnimation?: boolean;
  animationDuration?: number;
  animationEasing?: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear';
  valueFormatter?: ValueFormatterType;
  valuePrecision?: number;
  valuePrefix?: string;
  valueSuffix?: string;
  negativeAnchor?: number;
  emptyColor?: string;
  errorColor?: string;
}

export interface WaterfallBarLabelProps {
  x: number;
  y: number;
  width: number;
  height: number;
  value: number;
  cumulativeStart: number;
  cumulativeEnd: number;
  entry: WaterfallDataItem;
  index: number;
  textAnchor?: 'start' | 'middle' | 'end';
  layout: LayoutType;
  formattedValue: string;
}

export interface WaterfallBarItem {
  name: string;
  value: number;
  cumulativeStart: number;
  cumulativeEnd: number;
  isTotal: boolean;
  isGroupHeader: boolean;
  fill: string;
  entry: WaterfallDataItem;
  x: number;
  y: number;
  width: number;
  height: number;
  depth: number;
  parentWidth: number;
  formattedValue: string;
}

const defaultProps: Partial<WaterfallBarProps> = {
  positiveColor: '#48BB78',
  negativeColor: '#F56565',
  totalColor: '#4299E1',
  connectorLineColor: '#666',
  connectorLineWidth: 1,
  connectorLineDash: '5 5',
  layout: 'horizontal',
  showAnimation: true,
  animationDuration: 1000,
  animationEasing: 'ease',
  valuePrecision: 2,
  emptyColor: '#E5E7EB',
  errorColor: '#EF4444',
};

function formatValue(
  value: number,
  formatter: ValueFormatterType | undefined,
  precision: number | undefined,
  prefix: string | undefined,
  suffix: string | undefined,
): string {
  let formatted = value;

  if (formatter === 'percent') {
    formatted = value * 100;
    return `${prefix ?? ''}${formatted.toFixed(precision ?? 2)}%${suffix ?? ''}`;
  } else if (formatter === 'currency') {
    return `${prefix ?? '¥'}${formatted.toLocaleString('zh-CN', {
      minimumFractionDigits: precision ?? 2,
      maximumFractionDigits: precision ?? 2,
    })}${suffix ?? ''}`;
  } else if (formatter === 'compact') {
    if (Math.abs(value) >= 10000) {
      return `${prefix ?? ''}${(value / 10000).toFixed(precision ?? 1)}万${suffix ?? ''}`;
    }
    return `${prefix ?? ''}${value.toFixed(precision ?? 0)}${suffix ?? ''}`;
  }

  return `${prefix ?? ''}${value.toFixed(precision ?? 2)}${suffix ?? ''}`;
}

function flattenData(
  data: WaterfallDataItem[],
  depth: number = 0,
  parentWidth: number = 1,
): Array<{ item: WaterfallDataItem; depth: number; parentWidth: number }> {
  const result: Array<{ item: WaterfallDataItem; depth: number; parentWidth: number }> = [];

  for (const item of data) {
    result.push({ item, depth, parentWidth });

    if (item.children && item.children.length > 0) {
      result.push(...flattenData(item.children, depth + 1, 1 / (data.length || 1)));
    }
  }

  return result;
}

function getCumulativeValue(
  data: WaterfallDataItem[],
  index: number,
  baseValue: number | 'auto',
  negativeAnchor: number,
): number {
  const entry = data[index];
  if (!entry) {
    return negativeAnchor;
  }
  if (entry.isTotal || entry.isSum) {
    return entry.value ?? negativeAnchor;
  }

  let cumulative = baseValue === 'auto' || baseValue === undefined ? 0 : baseValue;
  for (let i = 0; i <= index; i++) {
    const current = data[i];
    if (!current) {
      continue;
    }
    if (current.isTotal || current.isSum) {
      cumulative = current.value ?? negativeAnchor;
    } else if (current.value !== undefined && current.value !== null) {
      cumulative += current.value;
    }
  }
  return cumulative;
}

function getBarPosition(
  dataLength: number,
  index: number,
  totalWidth: number,
  barCategoryGap: string | number,
  barSize?: number,
): { x: number; width: number } {
  const gap = typeof barCategoryGap === 'string' ? (totalWidth * parseFloat(barCategoryGap)) / 100 : barCategoryGap;
  const availableWidth = totalWidth - gap * (dataLength + 1);
  const width = barSize ? Math.min(barSize, availableWidth / dataLength) : availableWidth / dataLength;
  const x = gap + index * (width + gap);

  return { x, width: Math.max(width, 2) };
}

function calculateAutoSum(data: WaterfallDataItem[]): number {
  return data.reduce((sum, item) => {
    if (!item.isTotal && !item.isSum && item.value !== undefined) {
      return sum + item.value;
    }
    return sum;
  }, 0);
}

export const WaterfallBar: React.FC<WaterfallBarProps> = (rawProps) => {
  const props = { ...defaultProps, ...rawProps };
  const {
    data,
    layout,
    baseValue,
    positiveColor,
    negativeColor,
    totalColor,
    hide,
    barSize,
    maxBarSize,
    label,
    showAnimation,
    animationDuration,
    animationEasing,
    valueFormatter,
    valuePrecision,
    valuePrefix,
    valueSuffix,
    negativeAnchor,
  } = props;

  const id = useMemo(() => uniqueId('waterfall-bar-'), []);
  const offset = useOffsetInternal();

  const anchor = negativeAnchor ?? 0;

  const processedData = useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }

    const flattenedItems = flattenData(data);
    const totalWidth = offset.width || 500;
    const chartHeight = offset.height || 400;

    const initialBaseValue = baseValue === 'auto' || baseValue === undefined ? anchor : baseValue;

    let maxValue = initialBaseValue;
    let minValue = initialBaseValue;

    for (let i = 0; i < data.length; i++) {
      const cumulative = getCumulativeValue(data, i, initialBaseValue, anchor);
      if (cumulative > maxValue) maxValue = cumulative;
      if (cumulative < minValue) minValue = cumulative;
      const val = data[i]?.value ?? 0;
      if (val > maxValue) maxValue = val;
      if (val < minValue) minValue = val;
    }

    const valueRange = maxValue - minValue;
    const scaleFactor = valueRange === 0 ? 1 : (chartHeight * 0.7) / valueRange;

    const yZero = minValue < 0
      ? chartHeight * 0.8 - (0 - minValue) * scaleFactor
      : chartHeight * 0.8;

    return flattenedItems.map((flattenItem, globalIndex) => {
      const { item, depth, parentWidth } = flattenItem;
      const dataIndex = data.indexOf(item);
      const isGroupHeader = item.children !== undefined && item.children.length > 0;

      const cumulativeStart = dataIndex === 0
        ? initialBaseValue
        : getCumulativeValue(data, dataIndex - 1, initialBaseValue, anchor);
      const cumulativeEnd = getCumulativeValue(data, dataIndex, initialBaseValue, anchor);

      let fill = positiveColor ?? '#48BB78';
      if (item.isTotal || item.isSum) {
        fill = totalColor ?? '#4299E1';
      } else if (item.value !== undefined && item.value < 0) {
        fill = negativeColor ?? '#F56565';
      }

      if (item.value === undefined || item.value === null) {
        fill = '#E5E7EB';
      }

      const { x: barX, width: barWidth } = getBarPosition(
        data.length,
        dataIndex,
        totalWidth,
        '10%',
        barSize
      );

      const adjustedBarWidth = barWidth * parentWidth;
      const adjustedBarX = barX + (barWidth - adjustedBarWidth) / 2;

      const yStart = yZero - (cumulativeStart - minValue) * scaleFactor;
      const yEnd = yZero - (cumulativeEnd - minValue) * scaleFactor;
      const height = Math.abs(yEnd - yStart);
      const y = Math.min(yStart, yEnd);

      const displayValue = item.value ?? 0;
      const formattedValue = item.value !== undefined && item.value !== null
        ? formatValue(displayValue, item.formatter ?? valueFormatter, item.precision ?? valuePrecision, item.prefix ?? valuePrefix, item.suffix ?? valueSuffix)
        : 'N/A';

      return {
        name: item.name,
        value: displayValue,
        cumulativeStart,
        cumulativeEnd,
        isTotal: !!(item.isTotal || item.isSum),
        isGroupHeader,
        fill,
        entry: item,
        x: layout === 'vertical' ? y : adjustedBarX,
        y: layout === 'vertical' ? adjustedBarX : y,
        width: layout === 'vertical' ? height : adjustedBarWidth,
        height: layout === 'vertical' ? adjustedBarWidth : height,
        depth,
        parentWidth,
        formattedValue,
      };
    });
  }, [data, baseValue, positiveColor, negativeColor, totalColor, barSize, offset.width, offset.height, layout, valueFormatter, valuePrecision, valuePrefix, valueSuffix, negativeAnchor, anchor]);

  if (hide || !data || data.length === 0) {
    return null;
  }

  const hasOnlyZeroOrNegative = useMemo(() => {
    if (!data || data.length === 0) return true;
    return data.every(item => !item.value || item.value <= 0);
  }, [data]);

  return (
    <Layer id={id} className="recharts-waterfall-bar">
      {processedData.map((item, index) => {
        const { x, y, width: itemWidth, height: itemHeight, fill, entry, formattedValue } = item;

        return (
          <Layer key={`waterfall-bar-${index}`} className="recharts-waterfall-bar-rectangle">
            <Rectangle
              x={x}
              y={y}
              width={itemWidth}
              height={itemHeight}
              fill={fill}
              isAnimationActive={showAnimation}
              animationDuration={animationDuration ?? 1000}
              animationEasing={animationEasing ?? 'ease'}
            />
            {(label === true || React.isValidElement(label)) && (
              <text
                x={x + itemWidth / 2}
                y={y - 5}
                textAnchor="middle"
                fill="#666"
                fontSize={12}
              >
                {formattedValue}
              </text>
            )}
          </Layer>
        );
      })}
    </Layer>
  );
};

WaterfallBar.displayName = 'WaterfallBar';
