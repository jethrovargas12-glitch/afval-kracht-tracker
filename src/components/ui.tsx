import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import Ionicons from '@expo/vector-icons/Ionicons';

import { keyToDate, num, shortDate } from '@/lib/format';
import { C } from '@/lib/theme';

export function Screen({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        {children}
      </ScrollView>
      {footer}
    </SafeAreaView>
  );
}

type Variant = 'title' | 'h2' | 'h3' | 'body' | 'small' | 'section';
export function Txt({ v = 'body', color, style, children, lines }: { v?: Variant; color?: string; style?: StyleProp<TextStyle>; children: ReactNode; lines?: number }) {
  return (
    <Text accessibilityRole={v === 'title' || v === 'h2' || v === 'section' ? 'header' : undefined} numberOfLines={lines} style={[s[v], color ? { color } : null, style]}>
      {children}
    </Text>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

type Icon = keyof typeof Ionicons.glyphMap;
type Kind = 'primary' | 'lime' | 'ghost' | 'danger';
const KIND: Record<Kind, { bg: string; fg: string; border: string }> = {
  primary: { bg: C.accent, fg: C.accentInk, border: C.accent },
  lime: { bg: C.lime, fg: C.limeInk, border: C.lime },
  ghost: { bg: C.surface2, fg: C.text, border: C.line },
  danger: { bg: 'transparent', fg: C.danger, border: C.danger },
};
export function Btn({ label, onPress, kind = 'primary', icon, disabled, small, style }: { label: string; onPress: () => void; kind?: Kind; icon?: Icon; disabled?: boolean; small?: boolean; style?: StyleProp<ViewStyle> }) {
  const k = KIND[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.btn, small && s.btnSmall, { backgroundColor: k.bg, borderColor: k.border, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 }, style]}>
      {icon && <Ionicons name={icon} size={small ? 16 : 20} color={k.fg} />}
      <Text style={[s.btnText, small && { fontSize: 14 }, { color: k.fg }]}>{label}</Text>
    </Pressable>
  );
}

export function IconBtn({ icon, label, onPress, color = C.text, disabled }: { icon: Icon; label: string; onPress: () => void; color?: string; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} hitSlop={6} style={({ pressed }) => [s.iconBtn, { opacity: disabled ? 0.35 : pressed ? 0.6 : 1 }]}>
      <Ionicons name={icon} size={20} color={color} />
    </Pressable>
  );
}

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress?: () => void }) {
  const text = <Text style={[s.chipText, { color: on ? C.accentInk : onPress ? C.text : C.muted }]}>{label}</Text>;
  if (!onPress) return <View style={s.chip}>{text}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!on }} onPress={onPress} style={[s.chip, s.chipTap, on && { backgroundColor: C.accent, borderColor: C.accent }]}>
      {text}
    </Pressable>
  );
}

export function CheckCircle({ on, onPress, label }: { on: boolean; onPress: () => void; label: string }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={label} onPress={onPress} hitSlop={8} style={[s.check, on && { backgroundColor: C.lime, borderColor: C.lime }]}>
      {on && <Ionicons name="checkmark" size={20} color={C.limeInk} />}
    </Pressable>
  );
}

export function Field({ label, error, style, ...input }: { label: string; error?: string | null; style?: StyleProp<ViewStyle> } & Omit<TextInputProps, 'style'>) {
  return (
    <View style={[{ gap: 6 }, style]}>
      <Text style={s.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor="#6d7785" selectionColor={C.accent} {...input} style={[s.input, error ? { borderColor: C.danger } : null]} />
      {error ? <Text style={{ color: C.danger, fontSize: 13 }}>{error}</Text> : null}
    </View>
  );
}

/** Own dialog: Alert.alert does nothing on web. */
export function Confirm({ open, title, body, yes, kind = 'danger', onYes, onNo }: { open: boolean; title: string; body: string; yes: string; kind?: Kind; onYes: () => void; onNo: () => void }) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onNo}>
      <View style={s.backdrop}>
        <View style={[s.card, { gap: 10, width: '100%', maxWidth: 420 }]} accessibilityViewIsModal>
          <Txt v="h2">{title}</Txt>
          <Txt color={C.muted}>{body}</Txt>
          <Btn label={yes} kind={kind} onPress={onYes} style={{ marginTop: 8 }} />
          <Btn label="Cancel" kind="ghost" onPress={onNo} />
        </View>
      </View>
    </Modal>
  );
}

export function Ring({ value, goal, color, label, unit, size = 104 }: { value: number | undefined; goal: number; color: string; label: string; unit: string; size?: number }) {
  const r = size / 2 - 6;
  const len = 2 * Math.PI * r;
  const pct = value === undefined ? 0 : value / goal;
  return (
    <View style={{ alignItems: 'center', flex: 1 }} accessible accessibilityLabel={`${label}: ${value ?? 'nothing logged'} of ${goal} ${unit}`}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.line} strokeWidth={10} fill="none" />
          {pct > 0 && (
            <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={[len, len]} strokeDashoffset={len * (1 - Math.min(1, pct))} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
          )}
        </Svg>
        <Txt v="h2">{value === undefined ? '–' : `${Math.round(pct * 100)}%`}</Txt>
      </View>
      <Txt style={{ fontWeight: '700', marginTop: 8 }}>{value ?? 0} / {goal} {unit}</Txt>
      <Txt v="small">{label}</Txt>
    </View>
  );
}

export function WeightChart({ points, goal }: { points: { date: string; kg: number }[]; goal: number }) {
  const W = 320;
  const H = 150;
  const vals = [...points.map((p) => p.kg), goal];
  const lo = Math.floor(Math.min(...vals) - 0.5);
  const hi = Math.ceil(Math.max(...vals) + 0.5);
  // Spaced by date, not by index, so gaps in logging stay visible.
  const t = points.map((p) => Date.parse(p.date));
  const span = t[t.length - 1] - t[0];
  const x = (i: number) => (span === 0 ? W / 2 : 40 + ((t[i] - t[0]) / span) * (W - 56));
  const y = (kg: number) => 12 + (1 - (kg - lo) / (hi - lo)) * (H - 40);
  const dm = (d: string) => shortDate(keyToDate(d));
  return (
    <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} accessibilityLabel={`Weight from ${num(points[0].kg)} to ${num(points[points.length - 1].kg)} kilo`}>
      <Line x1={40} x2={W - 16} y1={y(goal)} y2={y(goal)} stroke={C.lime} strokeWidth={1.5} strokeDasharray={[5, 5]} />
      <SvgText x={2} y={y(goal) + 4} fill={C.lime} fontSize={11}>{num(goal)}</SvgText>
      {Math.abs(y(points[0].kg) - y(goal)) > 14 && <SvgText x={2} y={y(points[0].kg) + 4} fill={C.muted} fontSize={11}>{num(points[0].kg)}</SvgText>}
      <Polyline points={points.map((p, i) => `${x(i)},${y(p.kg)}`).join(' ')} fill="none" stroke={C.accent} strokeWidth={2.5} strokeLinejoin="round" />
      {points.map((p, i) => <Circle key={p.date} cx={x(i)} cy={y(p.kg)} r={3.5} fill={C.accent} />)}
      <SvgText x={span === 0 ? W / 2 : 40} y={H - 4} fill={C.muted} fontSize={11} textAnchor={span === 0 ? 'middle' : 'start'}>{dm(points[0].date)}</SvgText>
      {span > 0 && <SvgText x={W - 16} y={H - 4} fill={C.muted} fontSize={11} textAnchor="end">{dm(points[points.length - 1].date)}</SvgText>}
    </Svg>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 16, paddingBottom: 32, gap: 12, width: '100%', maxWidth: 640, alignSelf: 'center' },
  title: { color: C.text, fontSize: 32, fontWeight: '800', letterSpacing: -0.8 },
  h2: { color: C.text, fontSize: 21, fontWeight: '800', letterSpacing: -0.3 },
  h3: { color: C.text, fontSize: 16, fontWeight: '700' },
  body: { color: C.text, fontSize: 16, lineHeight: 22 },
  small: { color: C.muted, fontSize: 14, lineHeight: 19 },
  section: { color: C.text, fontSize: 18, fontWeight: '800', marginTop: 14 },
  card: { backgroundColor: C.surface, borderColor: C.line, borderWidth: 1, borderRadius: 20, padding: 16 },
  btn: { minHeight: 52, borderRadius: 16, borderWidth: 1, paddingHorizontal: 18, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  btnSmall: { minHeight: 44, paddingHorizontal: 14, borderRadius: 13 },
  btnText: { fontSize: 16, fontWeight: '800' },
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  chip: { borderRadius: 99, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface2, paddingHorizontal: 12, paddingVertical: 6 },
  chipTap: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14 },
  chipText: { fontSize: 14, fontWeight: '600' },
  check: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: '#4a5563', alignItems: 'center', justifyContent: 'center' },
  label: { color: C.muted, fontSize: 14, fontWeight: '600' },
  input: { color: C.text, backgroundColor: C.surface2, borderWidth: 1, borderColor: C.line, borderRadius: 14, paddingHorizontal: 14, minHeight: 50, fontSize: 17 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 24 },
});
