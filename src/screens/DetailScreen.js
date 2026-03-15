import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS, FONTS, RADIUS, SHADOW, METRICS } from '../theme';
import {
  getStorage, setStorage, genId, getToday,
  getDaysSince, hasCheckinToday, getStreak, getVerdict,
} from '../storage';
import CheckInModal from '../components/CheckInModal';

const VERDICT_STYLE = {
  helped:  { bg: COLORS.mossPale,   text: COLORS.moss,   label: '↑ this quest is helping' },
  neutral: { bg: COLORS.wheatPale,  text: COLORS.wheat,  label: '→ neutral so far' },
  hurt:    { bg: COLORS.siennaPale, text: COLORS.sienna, label: '↓ seems to be hurting' },
};

export default function DetailScreen({ route, navigation }) {
  const { questId } = route.params;
  const [data, setData] = useState({ quests: [], checkins: [] });
  const [checkinOpen, setCheckinOpen] = useState(false);

  const load = async () => { setData(await getStorage()); };
  useFocusEffect(useCallback(() => { load(); }, []));

  const quest = data.quests.find(q => q.id === questId);
  if (!quest) return null;

  const checkins = data.checkins
    .filter(c => c.questId === questId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const verdict = getVerdict(data.checkins, questId);
  const vd = verdict ? VERDICT_STYLE[verdict] : null;
  const days = getDaysSince(quest.startDate);
  const streak = getStreak(data.checkins, questId);
  const canCheckin = quest.status === 'active' && !hasCheckinToday(data.checkins, questId);

  const handleSaveCheckin = async (scores, note) => {
    const nc = { id: genId(), questId, date: getToday(), scores, note };
    const updated = { ...data, checkins: [...data.checkins, nc] };
    await setStorage(updated);
    setData(updated);
    setCheckinOpen(false);
  };

  const handleEnd = (status) => {
    Alert.alert(
      status === 'completed' ? 'Complete quest?' : 'Abandon quest?',
      status === 'completed' ? 'Mark this quest as done.' : 'Are you sure you want to abandon this quest?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Yes', style: status === 'abandoned' ? 'destructive' : 'default', onPress: async () => {
          const d = await getStorage();
          const q = d.quests.find(x => x.id === questId);
          if (q) { q.status = status; await setStorage(d); load(); }
        }},
      ]
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[quest.color || '#FDF6E8', COLORS.bg]} style={styles.headerGrad}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.back}>← back</Text>
          </TouchableOpacity>
          <Text style={styles.headerEmoji}>{quest.emoji}</Text>
        </View>
        <Text style={styles.questName}>{quest.name}</Text>
        {quest.description ? <Text style={styles.questDesc}>{quest.description}</Text> : null}

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statVal}>{days}</Text>
            <Text style={styles.statLabel}>days in</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statVal}>{streak}</Text>
            <Text style={styles.statLabel}>streak</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statVal}>{checkins.length}</Text>
            <Text style={styles.statLabel}>check-ins</Text>
          </View>
          {quest.targetDays && <>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statVal}>{quest.targetDays}</Text>
              <Text style={styles.statLabel}>target</Text>
            </View>
          </>}
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Verdict */}
        {vd && (
          <View style={[styles.verdictBanner, { backgroundColor: vd.bg }]}>
            <Text style={[styles.verdictText, { color: vd.text }]}>{vd.label}</Text>
          </View>
        )}

        {/* Actions */}
        {quest.status === 'active' && (
          <View style={styles.actions}>
            {canCheckin && (
              <TouchableOpacity style={styles.checkinBtn} onPress={() => setCheckinOpen(true)}>
                <Text style={styles.checkinBtnText}>+ log today's check-in</Text>
              </TouchableOpacity>
            )}
            <View style={styles.endRow}>
              <TouchableOpacity style={styles.endBtn} onPress={() => handleEnd('completed')}>
                <Text style={styles.endText}>✓ Mark complete</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.endBtn, styles.abandonBtn]} onPress={() => handleEnd('abandoned')}>
                <Text style={[styles.endText, { color: COLORS.sienna }]}>Abandon</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* History */}
        <Text style={styles.sectionLabel}>check-in history</Text>
        {checkins.length === 0 ? (
          <View style={styles.emptyLog}>
            <Text style={styles.emptyLogText}>No check-ins yet. Log your first one!</Text>
          </View>
        ) : (
          checkins.map(c => (
            <View key={c.id} style={[styles.logEntry, SHADOW.soft]}>
              <Text style={styles.logDate}>{c.date}</Text>
              <View style={styles.logScores}>
                {(quest.metrics || []).map(m =>
                  c.scores?.[m] != null ? (
                    <View key={m} style={[styles.logPill, { backgroundColor: METRICS[m]?.pale }]}>
                      <Text style={[styles.logPillText, { color: METRICS[m]?.color }]}>
                        {METRICS[m]?.label} {c.scores[m]}
                      </Text>
                    </View>
                  ) : null
                )}
              </View>
              {c.note ? <Text style={styles.logNote}>"{c.note}"</Text> : null}
            </View>
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      <CheckInModal
        visible={checkinOpen}
        quest={quest}
        onClose={() => setCheckinOpen(false)}
        onSave={handleSaveCheckin}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  headerGrad: { paddingTop: 52, paddingBottom: 24, paddingHorizontal: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  back: { fontFamily: FONTS.body, fontSize: 14, color: COLORS.inkLight },
  headerEmoji: { fontSize: 28 },
  questName: { fontFamily: FONTS.displayBold, fontSize: 26, color: COLORS.inkDark, marginBottom: 4 },
  questDesc: { fontFamily: FONTS.displayItalic, fontSize: 14, color: COLORS.inkLight, lineHeight: 20, marginBottom: 16 },
  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: RADIUS.md, padding: 14,
  },
  stat: { flex: 1, alignItems: 'center' },
  statVal: { fontFamily: FONTS.display, fontSize: 20, color: COLORS.inkDark },
  statLabel: { fontFamily: FONTS.body, fontSize: 10, color: COLORS.inkFaint, marginTop: 2 },
  statDivider: { width: 1, height: 32, backgroundColor: COLORS.border },
  scroll: { padding: 20 },
  verdictBanner: {
    borderRadius: RADIUS.md, padding: 12,
    alignItems: 'center', marginBottom: 16,
  },
  verdictText: { fontFamily: FONTS.bodyBold, fontSize: 13 },
  actions: { marginBottom: 20 },
  checkinBtn: {
    backgroundColor: COLORS.inkMid,
    borderRadius: RADIUS.lg,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  checkinBtnText: { fontFamily: FONTS.bodyBold, fontSize: 14, color: COLORS.white },
  endRow: { flexDirection: 'row', gap: 10 },
  endBtn: {
    flex: 1, paddingVertical: 11, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: COLORS.borderMid, alignItems: 'center',
  },
  abandonBtn: { borderColor: COLORS.siennaLight },
  endText: { fontFamily: FONTS.bodyMedium, fontSize: 13, color: COLORS.inkMid },
  sectionLabel: {
    fontFamily: FONTS.bodyMedium, fontSize: 11, color: COLORS.inkFaint,
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12,
  },
  logEntry: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md,
    padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: COLORS.border,
  },
  logDate: { fontFamily: FONTS.bodyMedium, fontSize: 12, color: COLORS.inkFaint, marginBottom: 8 },
  logScores: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  logPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  logPillText: { fontFamily: FONTS.bodyMedium, fontSize: 12 },
  logNote: { fontFamily: FONTS.displayItalic, fontSize: 12, color: COLORS.inkLight, marginTop: 8, lineHeight: 18 },
  emptyLog: { padding: 24, alignItems: 'center' },
  emptyLogText: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.inkFaint },
});
