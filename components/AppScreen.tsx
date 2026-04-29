import { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { palette } from '@/constants/Colors';

type AppScreenProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  heroBackground: string;
  heroAccent: string;
  children: ReactNode;
};

export function AppScreen({
  eyebrow,
  title,
  subtitle,
  heroBackground,
  heroAccent,
  children,
}: AppScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.canvas}>
        <View style={[styles.orb, styles.orbOne, { backgroundColor: heroBackground }]} />
        <View style={[styles.orb, styles.orbTwo, { backgroundColor: palette.paper }]} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        <View style={[styles.heroCard, { backgroundColor: heroBackground }]}>
          <Text style={[styles.eyebrow, { color: heroAccent }]}>{eyebrow}</Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>

        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  canvas: {
    ...StyleSheet.absoluteFillObject,
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.9,
  },
  orbOne: {
    width: 220,
    height: 220,
    top: -70,
    right: -60,
  },
  orbTwo: {
    width: 180,
    height: 180,
    left: -70,
    top: 180,
    opacity: 0.7,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 8,
  },
  heroCard: {
    borderRadius: 34,
    paddingHorizontal: 24,
    paddingVertical: 28,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: palette.line,
    shadowColor: '#00000014',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 4,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  title: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '900',
    color: palette.ink,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 24,
    color: palette.muted,
  },
});
