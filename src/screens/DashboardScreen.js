import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, RefreshControl,
  TouchableOpacity, Animated,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS, FONTS, RADIUS, SHADOW, METRICS } from '../theme';
import {
  getStorage, setStorage, genId, getToday,
  getDaysSince, hasCheckinToday, getStreak, getAvgScore, getUser,
  awardXP, XP_PER_CHECKIN, questTotalXP,
} from '../storage';
import MetricCard from '../components/MetricCard';
import QuestCard from '../components/QuestCard';
import CheckInModal from '../components/CheckInModal';
import TrendChart from '../components/TrendChart';
import XPToast from '../components/XPToast';

export default function DashboardScreen({ navigation }) {
  const [data, setData] = useState({ quests: [], checkins: [] });
  const [user, setUser] = useState(null);
  const [checkinQuest, setCheckinQuest] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [xpToast, setXpToast] = useState(false);
  const [totalXP, setTotalXP] = useState(0);
  const xpAnim = useRef(new Animated.Value(1)).current;
  const toastKey = useRef(0);

  const load = async () => {
    const [d, u] = await Promise.all([getStorage(), getUser()]);
    setData(d);
    setUser(u);
    setTotalXP(u?.totalXP || 0);
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const activeQuests = data.quests.filter(q => q.status === 'active');

  const globalAvg = (metric) => {
    const vals = activeQuests.map(q => getAvgScore(data.checkins, q.id, metric)).filter(v => v != null);
    if (!vals.length) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };

  const handleSaveCheckin = async (scores, note) => {
    const newCheckin = { id: genId(), questId: checkinQuest.id, date: getToday(), scores, note };
    const updated = { ...data, checkins: [...data.checkins, newCheckin] };
    await setStorage(updated);
    setData(updated);
    setCheckinQuest(null);

    // Award XP
    const newTotal = await awardXP(XP_PER_CHECKIN);
    setTotalXP(newTotal);

    // Trigger toast + pill pulse
    toastKey.current += 1;
    setXpToast(v => !v); // toggle to re-trigger useEffect in XPToast
    setTimeout(() => setXpToast(v => !v), 50); // force re-mount trick

    Animated.sequence([
      Animated.spring(xpAnim, { toValue: 1.25, tension: 200, friction: 5, useNativeDriver: true }),
      Animated.spring(xpAnim, { toValue: 1, tension: 120, friction: 6, useNativeDriver: true }),
    ]).start();
  };

  // XP toast trigger: use a counter so each checkin fires a fresh animation
  const [toastTrigger, setToastTrigger] = useState(0);
  const triggerToast = () => setToastTrigger(n => n + 1);

  const handleSaveCheckinWithToast = async (scores, note) => {
    const newCheckin = { id: genId(), questId: checkinQuest.id, date: getToday(), scores, note };
    const updated = { ...data, checkins: [...data.checkins, newCheckin] };
    await setStorage(updated);
    setData(updated);
    setCheckinQuest(null);
    const newTotal = await awardXP(XP_PER_CHECKIN);
    setTotalXP(newTotal);
    triggerToast();
    Animated.sequence([
      Animated.spring(xpAnim, { toValue: 1.3, tension: 200, friction: 5, useNativeDriver: true }),
      Animated.spring(xpAnim, { toValue: 1, tension: 100, friction: 6, useNativeDriver: true }),
    ]).start();
  };

  const firstName = user?.name?.split(' ')[0] || 'Adventurer';
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#F5ECD7', '#EDE0C4']} style={styles.headerGrad}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.appName}>Side Quest Log</Text>
            <Text style={styles.tagline}>run side quests to boost xp points</Text>
          </View>

          {/* XP Pill */}
          <View style={styles.xpWrap}>
            <XPToast visible={toastTrigger} xp={XP_PER_CHECKIN} />
            <Animated.View style={[styles.xpPill, { transform: [{ scale: xpAnim }] }]}>
              <Text style={styles.xpEmoji}>⚡</Text>
              <Text style={styles.xpText}>{totalXP} XP</Text>
            </Animated.View>
          </View>
        </View>

        {/* Greeting row */}
        <View style={styles.greetRow}>
          <Text style={styles.greeting}>Hey, {firstName} 👋</Text>
          <TouchableOpacity style={styles.newBtn} onPress={() => navigation.navigate('NewQuest')}>
            <Text style={styles.newBtnText}>＋</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.dateText}>{today}</Text>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.sienna} />}
        showsVerticalScrollIndicator={false}
      >
        {activeQuests.length === 0 ? (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>🗺️</Text>
              <Text style={styles.emptyTitle}>Start your first quest</Text>
              <Text style={styles.emptyDesc}>
                Pick one small thing to experiment with — waking up earlier, cutting caffeine, daily walks.
                Log daily to earn XP and track how it affects your mood, focus and energy.
              </Text>
              <View style={styles.xpHintRow}>
                <Text style={styles.xpHint}>⚡ Each daily log = +{XP_PER_CHECKIN} XP</Text>
              </View>
              <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.navigate('NewQuest')}>
                <Text style={styles.emptyBtnText}>＋ Add your first quest</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inspoLabel}>need inspiration?</Text>
            <View style={styles.inspoGrid}>
              {[
                { emoji: '🌅', text: 'Wake up at 6am' },
                { emoji: '📵', text: 'No phone before 9am' },
                { emoji: '💧', text: '2L of water daily' },
                { emoji: '🧘', text: '10 min meditation' },
                { emoji: '📓', text: 'Daily journaling' },
                { emoji: '🚶', text: '30 min walk daily' },
              ].map(({ emoji, text }) => (
                <TouchableOpacity
                  key={text}
                  style={styles.inspoChip}
                  onPress={() => navigation.navigate('NewQuest', { prefill: text, prefillEmoji: emoji })}
                >
                  <Text style={styles.inspoEmoji}>{emoji}</Text>
                  <Text style={styles.inspoText}>{text}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <>
            <Text style={styles.sectionLabel}>avg across active quests</Text>
            <View style={styles.metricRow}>
              {Object.entries(METRICS).map(([key, m]) => (
                <MetricCard key={key} metric={key} label={m.label} value={globalAvg(key)} color={m.color} pale={m.pale} />
              ))}
            </View>

            <Text style={styles.sectionLabel}>active quests</Text>
            {activeQuests.map((q, i) => (
              <QuestCard
                key={q.id}
                quest={q}
                index={i}
                streak={getStreak(data.checkins, q.id)}
                doneToday={hasCheckinToday(data.checkins, q.id)}
                daysIn={getDaysSince(q.startDate)}
                totalXP={questTotalXP(q)}
                earnedXP={data.checkins.filter(c => c.questId === q.id).length * XP_PER_CHECKIN}
                onPress={() => navigation.navigate('Detail', { questId: q.id })}
                onCheckin={() => setCheckinQuest(q)}
              />
            ))}

            <View style={[styles.chartCard, SHADOW.soft]}>
              <Text style={styles.chartTitle}>14-day trend</Text>
              <Text style={styles.chartSub}>rolling average across all active quests</Text>
              <TrendChart checkins={data.checkins} activeQuests={activeQuests} />
            </View>
          </>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>

      <CheckInModal
        visible={!!checkinQuest}
        quest={checkinQuest}
        onClose={() => setCheckinQuest(null)}
        onSave={handleSaveCheckinWithToast}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  headerGrad: { paddingTop: 52, paddingBottom: 16, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  appName: { fontFamily: FONTS.displayBold, fontSize: 22, color: COLORS.inkDark },
  tagline: { fontFamily: FONTS.displayItalic, fontSize: 11, color: COLORS.inkLight, marginTop: 2 },

  // XP pill
  xpWrap: { position: 'relative', alignItems: 'flex-end' },
  xpPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: COLORS.wheat,
    borderRadius: RADIUS.full,
    paddingHorizontal: 12, paddingVertical: 7,
  },
  xpEmoji: { fontSize: 13 },
  xpText: { fontFamily: FONTS.bodyBold, fontSize: 13, color: COLORS.white },

  greetRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  greeting: { fontFamily: FONTS.displayBold, fontSize: 20, color: COLORS.inkDark },
  dateText: { fontFamily: FONTS.displayItalic, fontSize: 12, color: COLORS.inkLight, marginTop: 3 },
  newBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.inkMid,
    alignItems: 'center', justifyContent: 'center',
  },
  newBtnText: { color: COLORS.white, fontSize: 22, lineHeight: 26 },

  scroll: { paddingHorizontal: 20, paddingTop: 20 },
  sectionLabel: {
    fontFamily: FONTS.bodyMedium, fontSize: 11, color: COLORS.inkFaint,
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12,
  },
  metricRow: { flexDirection: 'row', marginBottom: 24 },

  // Empty state
  emptyWrap: { paddingTop: 8 },
  emptyCard: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.xl,
    padding: 28, alignItems: 'center', marginBottom: 28,
    borderWidth: 1, borderColor: COLORS.border,
  },
  emptyEmoji: { fontSize: 52, marginBottom: 14 },
  emptyTitle: { fontFamily: FONTS.displayBold, fontSize: 20, color: COLORS.inkDark, marginBottom: 10, textAlign: 'center' },
  emptyDesc: { fontFamily: FONTS.body, fontSize: 14, color: COLORS.inkLight, textAlign: 'center', lineHeight: 21, marginBottom: 16 },
  xpHintRow: {
    backgroundColor: COLORS.wheatPale, borderRadius: RADIUS.full,
    paddingHorizontal: 16, paddingVertical: 7, marginBottom: 20,
  },
  xpHint: { fontFamily: FONTS.bodyMedium, fontSize: 12, color: COLORS.wheat },
  emptyBtn: { backgroundColor: COLORS.inkMid, borderRadius: RADIUS.lg, paddingVertical: 14, paddingHorizontal: 28 },
  emptyBtnText: { fontFamily: FONTS.bodyBold, fontSize: 14, color: COLORS.white },

  inspoLabel: {
    fontFamily: FONTS.bodyMedium, fontSize: 11, color: COLORS.inkFaint,
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12,
  },
  inspoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  inspoChip: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.full,
    paddingHorizontal: 14, paddingVertical: 9,
    borderWidth: 1, borderColor: COLORS.border,
  },
  inspoEmoji: { fontSize: 15 },
  inspoText: { fontFamily: FONTS.bodyMedium, fontSize: 12, color: COLORS.inkMid },

  chartCard: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: 18, marginBottom: 14,
    borderWidth: 1, borderColor: COLORS.border,
  },
  chartTitle: { fontFamily: FONTS.display, fontSize: 15, color: COLORS.inkDark, marginBottom: 2 },
  chartSub: { fontFamily: FONTS.body, fontSize: 11, color: COLORS.inkFaint, marginBottom: 14 },
});