import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW, METRICS } from '../theme';

export default function QuestCard({ quest, streak, doneToday, daysIn, onPress, onCheckin, index = 0, totalXP = 0, earnedXP = 0 }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay: index * 80, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, delay: index * 80, useNativeDriver: true }),
    ]).start();
  }, []);

  const onPressIn = () => Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(scaleAnim, { toValue: 1, tension: 80, friction: 5, useNativeDriver: true }).start();

  const xpPct = totalXP > 0 ? Math.min(1, earnedXP / totalXP) : 0;
  const accentColor = quest.metrics?.[0] ? METRICS[quest.metrics[0]]?.color : COLORS.sienna;

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }, { scale: scaleAnim }] }}>
      <TouchableOpacity activeOpacity={1} onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut}>
        <View style={[styles.card, { backgroundColor: quest.color || COLORS.bgCard }, SHADOW.card]}>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconWrap}>
              <Text style={styles.emoji}>{quest.emoji || '🧪'}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{quest.name}</Text>
              <Text style={styles.meta}>
                Day {daysIn + 1}{quest.targetDays ? ` of ${quest.targetDays}` : ''}
              </Text>
            </View>
            <View style={styles.streakBox}>
              <Text style={styles.streakNum}>{streak}</Text>
              <Text style={styles.streakLabel}>streak</Text>
            </View>
          </View>

          {/* Metric pills */}
          <View style={styles.metricRow}>
            {(quest.metrics || []).map(m => (
              <View key={m} style={[styles.pill, { backgroundColor: METRICS[m]?.pale }]}>
                <Text style={[styles.pillText, { color: METRICS[m]?.color }]}>{METRICS[m]?.label}</Text>
              </View>
            ))}
          </View>

          {/* XP progress bar */}
          <View style={styles.xpRow}>
            <Text style={styles.xpLabel}>⚡ {earnedXP} / {totalXP} XP</Text>
            <Text style={styles.xpPct}>{Math.round(xpPct * 100)}%</Text>
          </View>
          <View style={styles.xpBg}>
            <Animated.View style={[styles.xpFill, { width: `${xpPct * 100}%`, backgroundColor: accentColor }]} />
          </View>

          {/* Check-in button */}
          <TouchableOpacity
            style={[styles.checkinBtn, doneToday ? styles.checkinDone : styles.checkinTodo]}
            onPress={doneToday ? undefined : onCheckin}
            activeOpacity={doneToday ? 1 : 0.7}
          >
            <Text style={[styles.checkinText, { color: doneToday ? COLORS.moss : COLORS.white }]}>
              {doneToday ? '✓  logged today' : `+ log today  ·  +10 XP`}
            </Text>
          </TouchableOpacity>

        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg, padding: 18, marginBottom: 14,
    borderWidth: 1, borderColor: COLORS.border,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconWrap: {
    width: 48, height: 48, borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  emoji: { fontSize: 24 },
  info: { flex: 1 },
  name: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.inkDark, marginBottom: 2 },
  meta: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.inkLight },
  streakBox: { alignItems: 'center' },
  streakNum: { fontFamily: FONTS.display, fontSize: 26, color: COLORS.sienna, lineHeight: 28 },
  streakLabel: { fontFamily: FONTS.body, fontSize: 10, color: COLORS.inkFaint },
  metricRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  pillText: { fontFamily: FONTS.bodyMedium, fontSize: 11 },

  // XP bar
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  xpLabel: { fontFamily: FONTS.bodyMedium, fontSize: 11, color: COLORS.inkLight },
  xpPct: { fontFamily: FONTS.bodyMedium, fontSize: 11, color: COLORS.inkFaint },
  xpBg: {
    height: 6, backgroundColor: 'rgba(92,61,46,0.1)',
    borderRadius: 3, marginBottom: 14, overflow: 'hidden',
  },
  xpFill: { height: '100%', borderRadius: 3 },

  checkinBtn: { borderRadius: RADIUS.md, paddingVertical: 11, alignItems: 'center' },
  checkinTodo: { backgroundColor: COLORS.inkMid },
  checkinDone: { backgroundColor: COLORS.mossPale, borderWidth: 1, borderColor: COLORS.mossLight },
  checkinText: { fontFamily: FONTS.bodyMedium, fontSize: 13 },
});