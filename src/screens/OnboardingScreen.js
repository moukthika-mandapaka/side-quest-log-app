import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Animated, KeyboardAvoidingView, Platform, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS, SHADOW } from '../theme';
import { saveUser, genId } from '../storage';

const { height: SCREEN_H } = Dimensions.get('window');

const GOALS = [
  { id: 'health',       label: 'Health & fitness',  emoji: '🌿' },
  { id: 'mind',         label: 'Mental clarity',     emoji: '🧘' },
  { id: 'productivity', label: 'Productivity',        emoji: '⚡' },
  { id: 'habits',       label: 'Building habits',    emoji: '🔁' },
  { id: 'sleep',        label: 'Better sleep',       emoji: '🌙' },
  { id: 'creativity',   label: 'Creativity',         emoji: '🎨' },
];

export default function OnboardingScreen({ onComplete }) {
  const [step, setStep] = useState(0); // 0 = welcome, 1 = name, 2 = goals
  const [name, setName] = useState('');
  const [selectedGoals, setSelectedGoals] = useState([]);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const transition = (nextStep) => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
      setStep(nextStep);
      Animated.timing(fadeAnim, { toValue: 1, duration: 280, useNativeDriver: true }).start();
    });
  };

  const toggleGoal = (id) => {
    setSelectedGoals(prev =>
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  };

  const handleFinish = async () => {
    const user = {
      id: genId(),
      name: name.trim(),
      goals: selectedGoals,
      joinedAt: new Date().toISOString(),
    };
    await saveUser(user);
    onComplete(user);
  };

  return (
    <LinearGradient colors={['#F5ECD7', '#EDE0C4', '#E2D5BA']} style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Animated.View style={[styles.inner, { opacity: fadeAnim }]}>

          {/* STEP 0 — Welcome */}
          {step === 0 && (
            <View style={styles.stepWrap}>
              <View style={styles.logoWrap}>
                <Text style={styles.logoEmoji}>🗺️</Text>
              </View>
              <Text style={styles.appName}>Side Quest Log</Text>
              <Text style={styles.tagline}>
                Run side quests to boost XP points.{'\n'}Track what changes your mood, focus & energy.
              </Text>
              <View style={styles.featureList}>
                {[
                  ['🧪', 'Track daily experiments'],
                  ['📊', 'See mood, focus & energy trends'],
                  ['✦',  'Discover what moves the needle'],
                ].map(([emoji, text]) => (
                  <View key={text} style={styles.featureRow}>
                    <Text style={styles.featureEmoji}>{emoji}</Text>
                    <Text style={styles.featureText}>{text}</Text>
                  </View>
                ))}
              </View>
              <TouchableOpacity style={styles.primaryBtn} onPress={() => transition(1)}>
                <Text style={styles.primaryBtnText}>Begin your journey ✦</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 1 — Name */}
          {step === 1 && (
            <View style={styles.stepWrap}>
              <Text style={styles.stepEmoji}>👋</Text>
              <Text style={styles.stepTitle}>What's your name?</Text>
              <Text style={styles.stepSub}>We'll use this to personalise your experience.</Text>
              <TextInput
                style={styles.nameInput}
                placeholder="Your name..."
                placeholderTextColor={COLORS.inkFaint}
                value={name}
                onChangeText={setName}
                autoFocus
                returnKeyType="next"
                onSubmitEditing={() => name.trim() && transition(2)}
              />
              <TouchableOpacity
                style={[styles.primaryBtn, !name.trim() && styles.btnDisabled]}
                onPress={() => name.trim() && transition(2)}
                disabled={!name.trim()}
              >
                <Text style={styles.primaryBtnText}>Continue →</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 2 — Goals */}
          {step === 2 && (
            <ScrollView
              contentContainerStyle={styles.stepWrap}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.stepEmoji}>🎯</Text>
              <Text style={styles.stepTitle}>What are you{'\n'}curious about?</Text>
              <Text style={styles.stepSub}>Pick anything that resonates. You can always change this.</Text>
              <View style={styles.goalsGrid}>
                {GOALS.map(g => {
                  const selected = selectedGoals.includes(g.id);
                  return (
                    <TouchableOpacity
                      key={g.id}
                      style={[styles.goalPill, selected && styles.goalPillSelected]}
                      onPress={() => toggleGoal(g.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.goalEmoji}>{g.emoji}</Text>
                      <Text style={[styles.goalLabel, selected && styles.goalLabelSelected]}>
                        {g.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <TouchableOpacity style={styles.primaryBtn} onPress={handleFinish}>
                <Text style={styles.primaryBtnText}>
                  {`Let's go, ${name.trim().split(' ')[0]} ✦`}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleFinish} style={{ marginTop: 14 }}>
                <Text style={styles.skipText}>Skip for now</Text>
              </TouchableOpacity>
            </ScrollView>
          )}

          {/* Step dots */}
          {step > 0 && (
            <View style={styles.dots}>
              {[1, 2].map(i => (
                <View key={i} style={[styles.dot, step === i && styles.dotActive]} />
              ))}
            </View>
          )}

        </Animated.View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, justifyContent: 'center' },
  stepWrap: {
    paddingHorizontal: 32,
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
  },

  // Welcome
  logoWrap: {
    width: 88, height: 88, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1, borderColor: COLORS.border,
  },
  logoEmoji: { fontSize: 42 },
  appName: {
    fontFamily: FONTS.displayBold, fontSize: 28,
    color: COLORS.inkDark, marginBottom: 10, textAlign: 'center',
  },
  tagline: {
    fontFamily: FONTS.displayItalic, fontSize: 16,
    color: COLORS.inkMid, textAlign: 'center', lineHeight: 24, marginBottom: 36,
  },
  featureList: { width: '100%', marginBottom: 40, gap: 14 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  featureEmoji: { fontSize: 20, width: 28, textAlign: 'center' },
  featureText: { fontFamily: FONTS.body, fontSize: 15, color: COLORS.inkMid },

  // Steps
  stepEmoji: { fontSize: 48, marginBottom: 16 },
  stepTitle: {
    fontFamily: FONTS.displayBold, fontSize: 26,
    color: COLORS.inkDark, textAlign: 'center', marginBottom: 10, lineHeight: 34,
  },
  stepSub: {
    fontFamily: FONTS.body, fontSize: 14,
    color: COLORS.inkLight, textAlign: 'center', lineHeight: 21, marginBottom: 32,
  },
  nameInput: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: RADIUS.md,
    padding: 16,
    fontFamily: FONTS.display,
    fontSize: 20,
    color: COLORS.inkDark,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 24,
    textAlign: 'center',
  },

  // Goals
  goalsGrid: {
    width: '100%', flexDirection: 'row',
    flexWrap: 'wrap', gap: 10, marginBottom: 32, justifyContent: 'center',
  },
  goalPill: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
    paddingHorizontal: 16, paddingVertical: 11,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  goalPillSelected: {
    backgroundColor: COLORS.inkMid,
    borderColor: COLORS.inkMid,
  },
  goalEmoji: { fontSize: 16 },
  goalLabel: { fontFamily: FONTS.bodyMedium, fontSize: 13, color: COLORS.inkMid },
  goalLabelSelected: { color: COLORS.white },

  // Buttons
  primaryBtn: {
    width: '100%', backgroundColor: COLORS.inkMid,
    borderRadius: RADIUS.lg, paddingVertical: 16,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.4 },
  primaryBtnText: { fontFamily: FONTS.bodyBold, fontSize: 15, color: COLORS.white },
  skipText: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.inkFaint },

  // Dots
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingBottom: 32 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.inkFaint, opacity: 0.4 },
  dotActive: { backgroundColor: COLORS.sienna, opacity: 1, width: 18 },
});