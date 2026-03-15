import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../theme';

// `trigger` is a counter — increment it to fire a new animation
export default function XPToast({ trigger, xp = 10 }) {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (!trigger) return;

    translateY.setValue(0);
    opacity.setValue(0);
    scale.setValue(0.6);

    Animated.sequence([
      Animated.parallel([
        Animated.spring(scale, { toValue: 1.2, tension: 200, friction: 7, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 120, useNativeDriver: true }),
      ]),
      Animated.spring(scale, { toValue: 1, tension: 140, friction: 6, useNativeDriver: true }),
      Animated.delay(700),
      Animated.parallel([
        Animated.timing(translateY, { toValue: -60, duration: 450, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 450, useNativeDriver: true }),
      ]),
    ]).start();
  }, [trigger]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.toast, { opacity, transform: [{ translateY }, { scale }] }]}
    >
      <Text style={styles.text}>⚡ +{xp} XP</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    top: -4,
    right: 0,
    backgroundColor: COLORS.wheat,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    paddingVertical: 7,
    zIndex: 999,
  },
  text: {
    fontFamily: FONTS.bodyBold,
    fontSize: 14,
    color: '#fff',
    letterSpacing: 0.3,
  },
});