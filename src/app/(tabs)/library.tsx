import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Poster } from '@/components/clip-player';
import { Btn, CheckCircle, Chip, Field, Txt } from '@/components/ui';
import { available, buildWorkout, clips, loadsShoulder } from '@/lib/plan';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

const MUSCLES = [...new Set(clips.flatMap((c) => c.primary))].sort();

export default function Library() {
  const { data, update } = useStore();
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const rows = clips.filter(
    (c) =>
      (!muscle || c.primary.includes(muscle)) &&
      (!q || [c.name, ...c.primary, ...c.equipment].some((t) => t.toLowerCase().includes(q))),
  );
  const rehab = data.profile?.shoulder === 'rehab';
  const usable = available(data.custom, data.profile?.shoulder ?? 'full');
  const toggle = (slug: string) => update((d) => ({ ...d, custom: d.custom.includes(slug) ? d.custom.filter((x) => x !== slug) : [...d.custom, slug] }));
  const start = () => {
    if (!data.active) update((d) => ({ ...d, active: buildWorkout('My workout', usable, d.sessions) }));
    router.push('/workout');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'left', 'right']}>
      <FlatList
        data={rows}
        keyExtractor={(c) => c.slug}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.list}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 4 }}>
            <Txt v="title">Library</Txt>
            <Field label="Search by name, muscle or equipment" value={query} onChangeText={setQuery} placeholder="e.g. back or dumbbell" autoCorrect={false} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              <Chip label="All" on={muscle === null} onPress={() => setMuscle(null)} />
              {MUSCLES.map((m) => <Chip key={m} label={m} on={muscle === m} onPress={() => setMuscle(m)} />)}
            </ScrollView>
            <Txt v="small">Tick exercises to build your own workout.</Txt>
          </View>
        }
        ListEmptyComponent={
          <View style={{ gap: 12, paddingVertical: 24 }}>
            <Txt>Nothing found.</Txt>
            <Btn small kind="ghost" label="Clear search" onPress={() => { setQuery(''); setMuscle(null); }} />
          </View>
        }
        renderItem={({ item }) => (
          <View style={s.row}>
            <Pressable accessibilityRole="link" accessibilityLabel={item.name} onPress={() => router.push({ pathname: '/exercise/[slug]', params: { slug: item.slug } })} style={({ pressed }) => [s.main, pressed && { opacity: 0.7 }]}>
              <Poster clip={item} />
              <View style={{ flex: 1 }}>
                <Txt v="h3">{item.name}</Txt>
                <Txt v="small">{item.primary.join(', ')}</Txt>
                {rehab && loadsShoulder(item.slug) && <Txt v="small" color={C.warn}>Not in recovery mode</Txt>}
              </View>
            </Pressable>
            <CheckCircle on={data.custom.includes(item.slug)} label={`${item.name} in my workout`} onPress={() => toggle(item.slug)} />
          </View>
        )}
      />
      {usable.length > 0 && (
        <View style={s.footer}>
          <Btn icon="play" label={data.active ? 'Continue your workout' : `Start my workout (${usable.length})`} onPress={start} />
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  list: { padding: 16, gap: 10, width: '100%', maxWidth: 640, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 18, padding: 10, paddingRight: 14 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  footer: { paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line },
});
