import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, Modal, TouchableOpacity, TextInput,
  ScrollView, Animated, StyleSheet, Dimensions,
} from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW, METRICS } from '../theme';

const { height: SCREEN_H } = Dimensions.get('window');

const METRIC_EMOJIS = { mood: '🌸', productivity: '⚡', focus: '🎯', energy: '🌿' };

export default function CheckInModal({ visible, quest, onClose, onSave }) {
  const slideAnim = useRef(new Animated.Value(SCREEN_H)).current;
  const [scores, setScores] = useState({ mood: 5, productivity: 5, focus: 5, energy: 5 });
  const [note, setNote] = useState('');

  const metrics = quest?.metrics || ['mood', 'productivity', 'focus', 'energy'];

  useEffect(() => {
    if (visible) {
      setScores({ mood: 5, productivity: 5, focus: 5, energy: 5 });
      setNote('');
      Animated.spring(slideAnim, {
        toValue: 0, tension: 60, friction: 12, useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: SCREEN_H, duration: 250, useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const handleSave = () => {
    const filtered = {};
    metrics.forEach(m => { filtered[m] = scores[m]; });
    onSave(filtered, note.trim());
  };

  const ScoreRow = ({ metric }) => {
    const m = METRICS[metric];
    const val = scores[metric];
    return (
      <View style={styles.sliderGroup}>
        <View style={styles.sliderHeader}>
          <Text style={styles.sliderEmoji}>{METRIC_EMOJIS[metric]}</Text>
          <Text style={[styles.sliderLabel, { color: m.color }]}>{m.label}</Text>
          <Text style={[styles.sliderVal, { color: m.color }]}>{val}</Text>
        </View>
        <View style={styles.sliderTrack}>
          <View style={[styles.sliderFill, { width: `${(val - 1) / 9 * 100}%`, backgroundColor: m.color }]} />
          {[1,2,3,4,5,6,7,8,9,10].map(n => (
            <TouchableOpacity
              key={n}
              style={[styles.sliderTick, val >= n && { backgroundColor: m.color }]}
              onPress={() => setScores(s => ({ ...s, [metric]: n }))}
            />
          ))}
        </View>
        <View style={styles.sliderHints}>
          <Text style={styles.hintText}>Low</Text>
          <Text style={styles.hintText}>High</Text>
        </View>
      </View>
    );
  };

  if (!quest) return null;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
      <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.handle} />
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={[styles.questIconWrap, { backgroundColor: quest.color }]}>
              <Text style={styles.questEmoji}>{quest.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.modalTitle}>{quest.name}</Text>
              <Text style={styles.modalSub}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </Text>
            </View>
          </View>

          {/* Sliders */}
          <Text style={styles.sectionLabel}>how are you feeling?</Text>
          {metrics.map(m => <ScoreRow key={m} metric={m} />)}

          {/* Note */}
          <Text style={styles.sectionLabel}>notes (optional)</Text>
          <TextInput
            style={styles.noteInput}
            multiline
            placeholder="Any observations from today..."
            placeholderTextColor={COLORS.inkFaint}
            value={note}
            onChangeText={setNote}
          />

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveText}>Save check-in</Text>
            </TouchableOpacity>
          </View>
          <View style={{ height: 20 }} />
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(44,31,14,0.45)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 12,
    maxHeight: SCREEN_H * 0.92,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: COLORS.borderMid,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24,
  },
  questIconWrap: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  questEmoji: { fontSize: 24 },
  modalTitle: { fontFamily: FONTS.displayBold, fontSize: 18, color: COLORS.inkDark },
  modalSub: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.inkLight, marginTop: 2 },
  sectionLabel: {
    fontFamily: FONTS.bodyMedium, fontSize: 11,
    color: COLORS.inkFaint, letterSpacing: 0.8,
    textTransform: 'uppercase', marginBottom: 14, marginTop: 4,
  },
  sliderGroup: { marginBottom: 22 },
  sliderHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10,
  },
  sliderEmoji: { fontSize: 16 },
  sliderLabel: { fontFamily: FONTS.bodyMedium, fontSize: 14, flex: 1 },
  sliderVal: { fontFamily: FONTS.display, fontSize: 22 },
  sliderTrack: {
    height: 36, flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(92,61,46,0.06)',
    borderRadius: 18, overflow: 'hidden',
    position: 'relative',
  },
  sliderFill: {
    position: 'absolute', left: 0, top: 0, bottom: 0, opacity: 0.15,
  },
  sliderTick: {
    flex: 1, height: '100%', borderRightWidth: 1,
    borderRightColor: 'rgba(92,61,46,0.06)',
    backgroundColor: 'transparent',
  },
  sliderHints: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  hintText: { fontFamily: FONTS.body, fontSize: 10, color: COLORS.inkFaint },
  noteInput: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 14,
    padding: 14,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.inkDark,
    minHeight: 80,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
  },
  actions: { flexDirection: 'row', gap: 10 },
  cancelBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.borderMid,
    alignItems: 'center',
  },
  cancelText: { fontFamily: FONTS.bodyMedium, fontSize: 14, color: COLORS.inkLight },
  saveBtn: {
    flex: 2, paddingVertical: 14, borderRadius: 14,
    backgroundColor: COLORS.inkMid, alignItems: 'center',
  },
  saveText: { fontFamily: FONTS.bodyBold, fontSize: 14, color: COLORS.white },
});
