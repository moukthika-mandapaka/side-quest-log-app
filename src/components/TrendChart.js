import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { COLORS, FONTS, METRICS } from '../theme';

const { width: SCREEN_W } = Dimensions.get('window');
const CHART_W = SCREEN_W - 80;
const CHART_H = 140;
const PAD = { top: 10, bottom: 24, left: 28, right: 10 };

function scaleY(val, min = 0, max = 10) {
  return PAD.top + (CHART_H - PAD.top - PAD.bottom) * (1 - (val - min) / (max - min));
}
function scaleX(i, total) {
  return PAD.left + (i / (total - 1)) * (CHART_W - PAD.left - PAD.right);
}

function Svg({ width, height, children }) {
  const React = require('react');
  try {
    const { Svg: RNSvg, Path, Circle, Line, Text: SvgText } = require('react-native-svg');
    return <RNSvg width={width} height={height}>{children}</RNSvg>;
  } catch {
    return <View style={{ width, height }} />;
  }
}

export default function TrendChart({ checkins, activeQuests }) {
  let SvgLib, Path, Circle, Line, SvgText;
  try {
    const lib = require('react-native-svg');
    SvgLib = lib.Svg;
    Path = lib.Path;
    Circle = lib.Circle;
    Line = lib.Line;
    SvgText = lib.Text;
  } catch {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>Install react-native-svg to see the trend chart.</Text>
      </View>
    );
  }

  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }

  const metricKeys = ['mood', 'productivity', 'focus', 'energy'];
  const datasets = metricKeys.map(m => {
    const data = days.map(day => {
      const hits = checkins.filter(c =>
        c.date === day &&
        c.scores?.[m] != null &&
        activeQuests.some(q => q.id === c.questId)
      );
      if (!hits.length) return null;
      return hits.reduce((a, c) => a + c.scores[m], 0) / hits.length;
    });
    return { metric: m, data };
  });

  const xLabels = days.filter((_, i) => i % 2 === 0);

  return (
    <View>
      <View style={styles.legend}>
        {metricKeys.map(m => (
          <View key={m} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: METRICS[m].color }]} />
            <Text style={styles.legendText}>{METRICS[m].label}</Text>
          </View>
        ))}
      </View>
      <SvgLib width={CHART_W} height={CHART_H}>
        {/* Grid lines */}
        {[2,4,6,8,10].map(y => (
          <Line key={y}
            x1={PAD.left} y1={scaleY(y)} x2={CHART_W - PAD.right} y2={scaleY(y)}
            stroke="rgba(92,61,46,0.08)" strokeWidth={1}
          />
        ))}
        {/* Y axis labels */}
        {[0,5,10].map(y => (
          <SvgText key={y}
            x={PAD.left - 6} y={scaleY(y) + 4}
            fontSize={9} fill={COLORS.inkFaint} textAnchor="end"
          >{y}</SvgText>
        ))}

        {/* Lines per metric */}
        {datasets.map(({ metric, data }) => {
          const color = METRICS[metric].color;
          const points = data.map((v, i) => v != null ? { x: scaleX(i, days.length), y: scaleY(v) } : null);
          // Build path with gaps
          let d = '';
          points.forEach((p, i) => {
            if (p == null) return;
            const prev = points.slice(0, i).reverse().find(x => x != null);
            d += prev ? `L${p.x},${p.y}` : `M${p.x},${p.y}`;
          });
          return (
            <React.Fragment key={metric}>
              <Path d={d} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              {points.map((p, i) => p != null ? (
                <Circle key={i} cx={p.x} cy={p.y} r={3} fill={color} />
              ) : null)}
            </React.Fragment>
          );
        })}

        {/* X axis labels */}
        {days.map((day, i) => i % 3 === 0 ? (
          <SvgText key={day}
            x={scaleX(i, days.length)} y={CHART_H - 4}
            fontSize={8} fill={COLORS.inkFaint} textAnchor="middle"
          >{day.slice(5)}</SvgText>
        ) : null)}
      </SvgLib>
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendText: { fontFamily: FONTS.body, fontSize: 11, color: COLORS.inkLight },
  fallback: { padding: 16, alignItems: 'center' },
  fallbackText: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.inkFaint },
});
