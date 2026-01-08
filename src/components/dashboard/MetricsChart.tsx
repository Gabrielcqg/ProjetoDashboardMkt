import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  ReferenceLine,
  ComposedChart,
} from "recharts";

interface MetricsChartProps {
  data: Array<{
    date: string; // ISO (YYYY-MM-DD)
    reach_actual: number | null;
    reach_forecast: number | null;
    engagement_rate_actual: number | null;
    engagement_rate_forecast: number | null;
    posts_count_actual: number | null;
    posts_count_forecast: number | null;
    saved_posts_actual: number | null;
    saved_posts_forecast: number | null;
  }>;
  type: "line" | "bar";
  title: string;
  dataKey: string;
  color: string;
  viewMode?: "daily" | "monthly";
  forecastColor?: string;
}

const chartConfig = {
  reach: { label: "Reach", color: "hsl(var(--primary))" },
  engagement_rate: { label: "Engagement Rate", color: "hsl(var(--aurora))" },
  posts_count: { label: "Posts", color: "hsl(var(--accent))" },
  saved_posts: { label: "Saves", color: "hsl(var(--accent))" },
};

export const MetricsChart = ({
  data,
  type,
  title,
  dataKey,
  color,
  viewMode = "monthly",
  forecastColor = "hsl(var(--muted-foreground))",
}: MetricsChartProps) => {
  const formattedData = useMemo(() => {
    const monthNames = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    const sorted = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const years = new Set(sorted.map((item) => new Date(item.date + "T00:00:00").getFullYear()));
    const showYear = years.size > 1;

    return sorted.map((item) => {
      const itemDate = new Date(item.date + "T00:00:00");

      const actualValue = (item as any)[`${dataKey}_actual`] as number | null;
      const forecastValue = (item as any)[`${dataKey}_forecast`] as number | null;
      const isForecast = actualValue === null && forecastValue !== null;

      let label: string;
      if (viewMode === "monthly") {
        const mm = monthNames[itemDate.getMonth()];
        const yy = String(itemDate.getFullYear()).slice(-2);
        label = showYear ? `${mm}/${yy}` : mm;
      } else {
        const day = itemDate.getDate().toString().padStart(2, "0");
        const month = (itemDate.getMonth() + 1).toString().padStart(2, "0");
        label = `${day}/${month}`;
      }

      // ✅ não coloca "(Prev.)" no eixo (isso espremia o final)
      // a indicação fica na ReferenceLine e no tooltip.
      const axisLabel = label;

      return {
        date: axisLabel,
        fullDate: item.date,
        actualValue,
        forecastValue,
        isForecast,
      };
    });
  }, [data, viewMode, dataKey]);

  const isCompositeEngagement = type === "bar" && dataKey === "engagement_rate";

  const Chart = isCompositeEngagement
    ? ComposedChart
    : type === "line"
    ? LineChart
    : BarChart;

  const forecastTick = formattedData.find((d) => d.isForecast)?.date;
  const hasForecast = Boolean(forecastTick);

  // ✅ dá um respiro no topo do Y
  const yMaxPadFactor = dataKey === "engagement_rate" ? 1.25 : 1.15;

  // ✅ margem do chart: resolve “colado nas bordas”
  const chartMargin =
    viewMode === "monthly"
      ? { top: 24, right: 28, left: 10, bottom: 22 }
      : { top: 24, right: 18, left: 10, bottom: 18 };

  // ✅ eixo X: não espremendo o final (deixa ticks menores e com padding)
  const xTickFont = viewMode === "monthly" ? 12 : 11;

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg font-medium text-foreground">{title}</CardTitle>
      </CardHeader>

      <CardContent className="pt-0">
        <ChartContainer config={chartConfig} className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <Chart data={formattedData} margin={chartMargin}>
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                interval={0}
                tickMargin={12}
                padding={{ left: 10, right: 10 }} // ✅ espaço lateral pro primeiro/último tick
                tick={{
                  fontSize: xTickFont,
                  fill: "hsl(var(--muted-foreground))",
                }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                width={44} // ✅ fixa largura pra não “grudar”
                tickMargin={12}
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                padding={{ top: 18, bottom: 6 }}
                domain={[0, (dataMax: number) => Math.ceil((dataMax || 0) * yMaxPadFactor)]}
              />

              {/* ✅ linha/etiqueta de previsão */}
              {hasForecast && (
                <ReferenceLine
                  x={forecastTick}
                  stroke={forecastColor}
                  strokeDasharray="3 3"
                  ifOverflow="extendDomain"
                  label={{
                    value: "Prev.",
                    position: "insideTopRight",
                    fill: forecastColor,
                    fontSize: 12,
                  }}
                />
              )}

              <ChartTooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const actualData = payload.find((p) => p.dataKey === "actualValue");
                    const forecastData = payload.find((p) => p.dataKey === "forecastValue");

                    const formatValue = (val: any) => {
                      const n = Number(val);
                      if (!Number.isFinite(n)) return "-";
                      if (dataKey === "engagement_rate") return `${n.toFixed(1)}%`;
                      return n.toLocaleString();
                    };

                    const isForecastLabel = formattedData.find((d) => d.date === label)?.isForecast;

                    return (
                      <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
                        <p className="text-sm font-medium text-foreground mb-2">
                          {label} {isForecastLabel ? "(Prev.)" : ""}
                        </p>

                        {actualData?.value !== null && actualData?.value !== undefined && (
                          <p className="text-sm font-medium" style={{ color }}>
                            Real: {formatValue(actualData.value)}
                          </p>
                        )}

                        {forecastData?.value !== null && forecastData?.value !== undefined && (
                          <p className="text-sm" style={{ color: forecastColor }}>
                            Previsto: {formatValue(forecastData.value)}
                          </p>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />

              {isCompositeEngagement ? (
                <>
                  <Bar dataKey="actualValue" fill={color} radius={[6, 6, 0, 0]} />
                  {hasForecast && (
                    <Line
                      type="monotone"
                      dataKey="forecastValue"
                      stroke={forecastColor}
                      strokeWidth={2}
                      strokeDasharray="6 6"
                      connectNulls
                      dot={{ fill: forecastColor, stroke: forecastColor, strokeWidth: 2, r: 6 }}
                      activeDot={{ r: 8, stroke: forecastColor, strokeWidth: 2 }}
                      opacity={0.95}
                      isAnimationActive={false}
                    />
                  )}
                </>
              ) : type === "line" ? (
                <>
                  {hasForecast && (
                    <Line
                      type="monotone"
                      dataKey="forecastValue"
                      stroke={forecastColor}
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      connectNulls
                      dot={{ fill: forecastColor, stroke: forecastColor, strokeWidth: 2, r: 6 }}
                      activeDot={{ r: 8, stroke: forecastColor, strokeWidth: 2 }}
                      opacity={0.95}
                      isAnimationActive={false}
                    />
                  )}

                  <Line
                    type="monotone"
                    dataKey="actualValue"
                    stroke={color}
                    strokeWidth={2}
                    dot={{ fill: color, strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: color, strokeWidth: 2 }}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                </>
              ) : (
                <Bar dataKey="actualValue" fill={color} radius={[6, 6, 0, 0]} />
              )}
            </Chart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};
