// ECharts 按需引入（只注册用到的图表类型 + 组件，避免整包）。
import * as echarts from "echarts/core";
import {
  BarChart,
  PieChart,
  LineChart,
  RadarChart,
} from "echarts/charts";
import {
  TooltipComponent,
  GridComponent,
  LegendComponent,
  RadarComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([
  BarChart,
  PieChart,
  LineChart,
  RadarChart,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  RadarComponent,
  CanvasRenderer,
]);

export { echarts };

// 统一图表配色（墨绿 + 暖金 + 低饱和第三色），轴/网格极淡白。
export const CHART = {
  magenta: "#55C7B5",
  gold: "#F0D586",
  goldDeep: "#D8B45F",
  third: "#8E9A94",
  axis: "rgba(248,251,249,0.54)",
  split: "rgba(248,251,249,0.08)",
  text: "rgba(248,251,249,0.82)",
};

/** 横向渐变（墨绿→金）：用于 bar，纯对象形式免 graphic 依赖。 */
export function magentaToGold(x2 = 1) {
  return {
    type: "linear" as const,
    x: 0,
    y: 0,
    x2,
    y2: 0,
    colorStops: [
      { offset: 0, color: CHART.magenta },
      { offset: 1, color: CHART.gold },
    ],
  };
}

/** 纵向面积渐变（墨绿→透明 / 金调）。 */
export function areaGradient(top: string, bottom = "rgba(85,199,181,0)") {
  return {
    type: "linear" as const,
    x: 0,
    y: 0,
    x2: 0,
    y2: 1,
    colorStops: [
      { offset: 0, color: top },
      { offset: 1, color: bottom },
    ],
  };
}
