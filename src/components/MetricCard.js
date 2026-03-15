import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW } from '../theme';

export default function MetricCard({ metric, label, value, color, pale }) {
  return (
    <View style={[styles.card, { backgroundColor: pale }, SHADOW.soft]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color }]}>{label}</Text>
      <Text style={[styles.value, { color }]}>
        {value != null ? value.toFixed(1) : '—'}
      </Text>
      <Text style={[styles.sub, { color }]}>/10</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: RADIUS.md,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 6,
  },
  label: {
    fontFamily: FONTS.body,
    fontSize: 10,
    letterSpacing: 0.5,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  value: {
    fontFamily: FONTS.display,
    fontSize: 22,
    lineHeight: 26,
  },
  sub: {
    fontFamily: FONTS.body,
    fontSize: 10,
    opacity: 0.6,
  },
});
