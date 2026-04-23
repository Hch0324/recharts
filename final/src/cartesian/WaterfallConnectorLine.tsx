import * as React from 'react';
import { useMemo } from 'react';
import { Layer } from '../container/Layer';
import { WaterfallDataItem, LayoutType } from '../chart/WaterfallChart';
import { useOffsetInternal } from '../context/chartLayoutContext';

export interface WaterfallConnectorLineProps {
  data: WaterfallDataItem[];
  layout?: LayoutType;
  baseValue?: number | 'auto';
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  negativeAnchor?: number;
  showAnimation?: boolean;
  animationDuration?: number;
  animationEasing?: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear';
}

const defaultProps: Partial<WaterfallConnectorLineProps> = {
  stroke: '#666',
  strokeWidth: 1,
  strokeDasharray: '5 5',
  layout: 'horizontal',
  showAnimation: true,
  animationDuration: 1000,
  animationEasing: 'ease',
};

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

interface Point {
  x: number;
  y: number;
}

export const WaterfallConnectorLine: React.FC<WaterfallConnectorLineProps> = (rawProps) => {
  const props = { ...defaultProps, ...rawProps };
  const {
    data,
    layout,
    baseValue,
    stroke,
    strokeWidth,
    strokeDasharray,
    negativeAnchor,
    showAnimation,
    animationDuration,
    animationEasing,
  } = props;

  const offset = useOffsetInternal();

  const anchor = negativeAnchor ?? 0;

  const connectorPoints = useMemo(() => {
    if (!data || data.length < 2) {
      return [];
    }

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

    const points: Array<{ x: number; y: number }> = [];

    for (let i = 0; i < data.length - 1; i++) {
      const currentCumulativeEnd = getCumulativeValue(data, i, initialBaseValue, anchor);
      const nextCumulativeStart = getCumulativeValue(data, i + 1, initialBaseValue, anchor);

      const { x: currentX, width: currentWidth } = getBarPosition(data.length, i, totalWidth, '10%');
      const { x: nextX } = getBarPosition(data.length, i + 1, totalWidth, '10%');

      if (layout === 'horizontal') {
        const y1 = yZero - (currentCumulativeEnd - minValue) * scaleFactor;
        const y2 = yZero - (nextCumulativeStart - minValue) * scaleFactor;
        const x1 = currentX + currentWidth;
        const x2 = nextX;

        points.push({ x: x1, y: y1 });
        points.push({ x: x2, y: y2 });
      } else {
        const x1 = yZero - (currentCumulativeEnd - minValue) * scaleFactor;
        const x2 = yZero - (nextCumulativeStart - minValue) * scaleFactor;
        const y1 = currentX + currentWidth;
        const y2 = nextX;

        points.push({ x: x1, y: y1 });
        points.push({ x: x2, y: y2 });
      }
    }

    return points;
  }, [data, baseValue, offset.width, offset.height, layout, negativeAnchor, anchor]);

  if (!data || data.length < 2) {
    return null;
  }

  const lines: Array<{ start: Point; end: Point }> = [];
  for (let i = 0; i < connectorPoints.length; i += 2) {
    const point = connectorPoints[i];
    const nextPoint = connectorPoints[i + 1];
    if (point && nextPoint) {
      lines.push({ start: point, end: nextPoint });
    }
  }

  return (
    <Layer id="waterfall-connector" className="recharts-waterfall-connector">
      {lines.map((line, index) => {
        return (
          <line
            key={`connector-line-${index}`}
            x1={line.start.x}
            y1={line.start.y}
            x2={line.end.x}
            y2={line.end.y}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={strokeDasharray}
          />
        );
      })}
    </Layer>
  );
};

WaterfallConnectorLine.displayName = 'WaterfallConnectorLine';