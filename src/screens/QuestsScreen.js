import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Animated,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS, FONTS, RADIUS, SHADOW, METRICS } from '../theme';
import { getStorage, getDaysSince, getVerdict } from '../storage';

const STATUS_STYLE = {
  active:    { bg: COLORS.mossPale,      text: COLORS.moss,  label: 'active' },
  completed: { bg: COLORS.tealPale,      text: COLORS.teal,  label: 'done' },
  abandoned: { bg: 'rgba(92,61,46,0.07)', text: COLORS.inkFaint, label: 'abandoned' },
};
const VERDICT_STYLE = {
  helped:  { bg: COLORS.mossPale,      text: COLORS.moss,     label: '↑ helped' },
  neutral: { bg: COLORS.wheatPale,     text: COLORS.wheat,    label: '→ neutral' },
  hurt:    { bg: COLORS.siennaPale,    text: COLORS.sienna,   label: '↓ hurt' },
};

export default function QuestsScreen({ navigation }) {
  const [data, setData] = useState({ quests: [], checkins: [] });

  useFocusEffect(useCallback(() => {
    getStorage().then(setData);
  }, []));

  const quests = [...data.quests].reverse();

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#F5ECD7', '#EDE0C4']} style={styles.headerGrad}>
        <View style={styles.header}>
          <Text style={styles.title}>All Quests</Text>
          <TouchableOpacity style={styles.newBtn} onPress={() => navigation.navigate('NewQuest')}>
            <Text style={styles.newBtnText}>＋</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {quests.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📓</Text>
            <Text style={styles.emptyTitle}>No quests yet</Text>
            <Text style={styles.emptyDesc}>Your experiments will live here.</Text>
          </View>
        ) : (
          quests.map((q, i) => {
            const days = getDaysSince(q.startDate);
            const checkinCount = data.checkins.filter(c => c.questId === q.id).length;
            const verdict = getVerdict(data.checkins, q.id);
            const st = STATUS_STYLE[q.status] || STATUS_STYLE.abandoned;
            const vd = verdict ? VERDICT_STYLE[verdict] : null;
            return (
              <TouchableOpacity
                key={q.id}
                style={[styles.card, { backgroundColor: q.color || COLORS.bgCard }, SHADOW.soft]}
                onPress={() => navigation.navigate('Detail', { questId: q.id })}
                activeOpacity={0.85}
              >
                <View style={styles.cardHeader}>
                  <View style={[styles.icon, { backgroundColor: 'rgba(255,255,255,0.55)' }]}>
                    <Text style={styles.iconText}>{q.emoji || '🧪'}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardName}>{q.name}</Text>
                    <Text style={styles.cardDesc} numberOfLines={2}>{q.description}</Text>
                  </View>
                </View>

                <View style={styles.tagRow}>
                  <View style={[styles.tag, { backgroundColor: st.bg }]}>
                    <Text style={[styles.tagText, { color: st.text }]}>{st.label}</Text>
                  </View>
                  {vd && (
                    <View style={[styles.tag, { backgroundColor: vd.bg }]}>
                      <Text style={[styles.tagText, { color: vd.text }]}>{vd.label}</Text>
                    </View>
                  )}
                  {(q.metrics || []).map(m => (
                    <View key={m} style={[styles.tag, { backgroundColor: METRICS[m]?.pale }]}>
                      <Text style={[styles.tagText, { color: METRICS[m]?.color }]}>{METRICS[m]?.label}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.stats}>
                  <Text style={styles.stat}><Text style={styles.statVal}>{days}</Text> days</Text>
                  <Text style={styles.statSep}>·</Text>
                  <Text style={styles.stat}><Text style={styles.statVal}>{checkinCount}</Text> check-ins</Text>
                  <Text style={styles.statSep}>·</Text>
                  <Text style={styles.stat}>since <Text style={styles.statVal}>{q.startDate}</Text></Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  headerGrad: { paddingTop: 52, paddingBottom: 16, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: FONTS.displayBold, fontSize: 24, color: COLORS.inkDark },
  newBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: COLORS.inkMid,
    alignItems: 'center', justifyContent: 'center',
  },
  newBtnText: { color: COLORS.white, fontSize: 22, lineHeight: 26 },
  scroll: { padding: 20 },
  card: {
    borderRadius: RADIUS.lg, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: COLORS.border,
  },
  cardHeader: { flexDirection: 'row', gap: 12, marginBottom: 10 },
  icon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 22 },
  cardName: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.inkDark, marginBottom: 3 },
  cardDesc: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.inkLight, lineHeight: 17 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  tag: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: RADIUS.full },
  tagText: { fontFamily: FONTS.bodyMedium, fontSize: 11 },
  stats: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  stat: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.inkFaint },
  statVal: { fontFamily: FONTS.bodyMedium, color: COLORS.inkMid },
  statSep: { marginHorizontal: 6, color: COLORS.inkFaint },
  empty: { alignItems: 'center', paddingVertical: 64 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyTitle: { fontFamily: FONTS.display, fontSize: 18, color: COLORS.inkDark, marginBottom: 6 },
  emptyDesc: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.inkLight },
});
