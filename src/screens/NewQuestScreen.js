import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS, SHADOW, METRICS } from '../theme';
import { getStorage, setStorage, genId, getToday } from '../storage';

const BG_COLORS = [
  COLORS.siennaPale, COLORS.mossPale, COLORS.tealPale,
  COLORS.wheatPale, COLORS.rosePale, COLORS.bgCard,
];

const EMOJI_SUGGESTIONS = ['🌅','🍵','📓','🏃','🧘','💧','📵','🌿','⚡','🎯','🌙','🥗'];

export default function NewQuestScreen({ navigation }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(getToday());
  const [targetDays, setTargetDays] = useState('30');
  const [emoji, setEmoji] = useState('🧪');
  const [color, setColor] = useState(BG_COLORS[0]);
  const [selectedMetrics, setSelectedMetrics] = useState(['mood','productivity','focus','energy']);

  const toggleMetric = (m) => {
    setSelectedMetrics(prev =>
      prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]
    );
  };

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Name required', 'Give your quest a name.'); return; }
    if (!selectedMetrics.length) { Alert.alert('Pick metrics', 'Select at least one metric to track.'); return; }
    const quest = {
      id: genId(),
      name: name.trim(),
      description: description.trim(),
      startDate,
      targetDays: parseInt(targetDays) || null,
      emoji,
      color,
      metrics: selectedMetrics,
      status: 'active',
    };
    const data = await getStorage();
    data.quests.push(quest);
    await setStorage(data);
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <LinearGradient colors={['#F5ECD7', '#EDE0C4']} style={styles.headerGrad}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.back}>← back</Text>
            </TouchableOpacity>
            <Text style={styles.title}>New Quest</Text>
            <TouchableOpacity onPress={handleSave}>
              <Text style={styles.saveLink}>Begin</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Emoji picker */}
          <View style={styles.emojiSection}>
            <View style={[styles.emojiPreview, { backgroundColor: color }]}>
              <Text style={styles.emojiMain}>{emoji}</Text>
            </View>
            <View style={styles.emojiGrid}>
              {EMOJI_SUGGESTIONS.map(e => (
                <TouchableOpacity key={e} style={[styles.emojiOption, emoji === e && styles.emojiSelected]} onPress={() => setEmoji(e)}>
                  <Text style={{ fontSize: 20 }}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Color picker */}
          <Text style={styles.label}>card colour</Text>
          <View style={styles.colorRow}>
            {BG_COLORS.map(c => (
              <TouchableOpacity
                key={c} style={[styles.colorDot, { backgroundColor: c }, color === c && styles.colorSelected]}
                onPress={() => setColor(c)}
              />
            ))}
          </View>

          {/* Name */}
          <Text style={styles.label}>quest name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Wake up at 6am"
            placeholderTextColor={COLORS.inkFaint}
            value={name}
            onChangeText={setName}
          />

          {/* Description */}
          <Text style={styles.label}>description</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="What are you testing? What's your hypothesis?"
            placeholderTextColor={COLORS.inkFaint}
            value={description}
            onChangeText={setDescription}
            multiline
          />

          {/* Dates */}
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>start date</Text>
              <TextInput style={styles.input} value={startDate} onChangeText={setStartDate} />
            </View>
            <View style={{ width: 14 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>target days</Text>
              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                placeholder="30"
                placeholderTextColor={COLORS.inkFaint}
                value={targetDays}
                onChangeText={setTargetDays}
              />
            </View>
          </View>

          {/* Metrics */}
          <Text style={styles.label}>metrics to track</Text>
          <View style={styles.metricGrid}>
            {Object.entries(METRICS).map(([key, m]) => {
              const selected = selectedMetrics.includes(key);
              return (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.metricPill,
                    { backgroundColor: selected ? m.pale : COLORS.bgCard, borderColor: selected ? m.color : COLORS.border }
                  ]}
                  onPress={() => toggleMetric(key)}
                >
                  <Text style={[styles.metricPillText, { color: selected ? m.color : COLORS.inkLight }]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Submit */}
          <TouchableOpacity style={styles.submitBtn} onPress={handleSave}>
            <Text style={styles.submitText}>Begin this quest ✦</Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  headerGrad: { paddingTop: 52, paddingBottom: 16, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { fontFamily: FONTS.body, fontSize: 14, color: COLORS.inkLight },
  title: { fontFamily: FONTS.displayBold, fontSize: 20, color: COLORS.inkDark },
  saveLink: { fontFamily: FONTS.bodyBold, fontSize: 14, color: COLORS.sienna },
  scroll: { padding: 20 },

  emojiSection: { flexDirection: 'row', gap: 16, alignItems: 'center', marginBottom: 20 },
  emojiPreview: {
    width: 72, height: 72, borderRadius: RADIUS.lg,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  emojiMain: { fontSize: 36 },
  emojiGrid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiOption: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.bgCard,
    borderWidth: 1, borderColor: COLORS.border,
  },
  emojiSelected: { borderColor: COLORS.sienna, backgroundColor: COLORS.siennaPale },

  colorRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  colorDot: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: 'transparent' },
  colorSelected: { borderColor: COLORS.inkMid },

  label: {
    fontFamily: FONTS.bodyMedium, fontSize: 11, color: COLORS.inkFaint,
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    padding: 13,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.inkDark,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
  },
  textarea: { minHeight: 84, textAlignVertical: 'top' },
  row: { flexDirection: 'row' },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  metricPill: {
    paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
  },
  metricPillText: { fontFamily: FONTS.bodyMedium, fontSize: 13 },
  submitBtn: {
    backgroundColor: COLORS.inkMid,
    borderRadius: RADIUS.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitText: { fontFamily: FONTS.bodyBold, fontSize: 15, color: COLORS.white },
});
