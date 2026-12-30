import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Card, Empty, Icon, Notice, Page } from '../../components/ui';
import { api } from '../../lib/api';
import { useFlash } from '../../lib/flash';
import { useLoad } from '../../lib/useLoad';
import { DIET, MEAL_NAME, Menu, useStudent } from '../../lib/student';
import { C, P, Hue, inr } from '../../lib/theme';

const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MEAL_HUE = { breakfast: 'amber', lunch: 'orange', dinner: 'violet', snacks: 'pink' } as const;

/** The PG's food menu for the week, with photos; residents on a food plan can skip a meal so the kitchen cooks one less. */
export default function StudentFood() {
  const q = useLoad<Menu>('/student/menu');
  const home = useStudent();
  const flash = useFlash();
  const [i, setI] = useState(0);
  const [busy, setBusy] = useState('');
  const skip = async (date: string, meal: string, undo: boolean) => {
    setBusy(date + meal);
    try { const r = await api<{ message: string }>('/student/meals', { body: { date, meal, undo } }); flash(r.message); home.reload(); }
    catch (e: any) { flash(e?.message || 'Could not save.', false); } finally { setBusy(''); }
  };
  return (
    <Page q={q}>{d => {
      if (!d.has_menu) return <Empty icon="restaurant-outline" title="No menu yet" text="Your PG hasn't added the food menu. It shows up here when they do." />;
      const day = d.days[i];
      const onPlan = d.food_plan && d.food_plan !== 'none';
      const skips = home.data?.skips || [];
      return (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {d.days.map((x, k) => {
              const dt = new Date(x.date + 'T00:00:00'), on = k === i;
              return (
                <Pressable key={x.date} onPress={() => setI(k)} testID={`fday-${k}`} style={{ width: 62, paddingVertical: 10, borderRadius: 16, alignItems: 'center', backgroundColor: on ? P.orange.fg : '#fff' }}>
                  <Text style={{ color: on ? '#fff' : C.mute, fontWeight: '700', fontSize: 12 }}>{k === 0 ? 'Today' : k === 1 ? 'Tmrw' : DAY[dt.getDay()]}</Text>
                  <Text style={{ color: on ? '#fff' : C.ink, fontWeight: '800', fontSize: 20 }}>{dt.getDate()}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          {!onPlan ? <Notice t="info" text="You are not on the PG's food plan. Ask your PG to add you." /> : null}
          {Object.entries(day.meals).filter(([, v]) => v.length).map(([meal, list]) => {
            const h = P[((MEAL_HUE as Record<string, Hue>)[meal]) || 'orange'];
            const skipped = skips.some(s => s.date === day.date && s.meal === meal);
            const canSkip = onPlan && meal !== 'snacks';
            return (
              <Card key={meal} style={{ padding: 0, overflow: 'hidden' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: h.bg, paddingHorizontal: 16, paddingVertical: 10 }}>
                  <Text style={{ flex: 1, color: h.fg, fontWeight: '800', fontSize: 16 }}>{MEAL_NAME[meal] || meal}</Text>
                  {canSkip ? (
                    <Pressable onPress={() => skip(day.date, meal, skipped)} disabled={busy === day.date + meal} testID={`skip-${meal}`}
                      style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: skipped ? C.red : '#fff' }}>
                      <Text style={{ color: skipped ? '#fff' : h.fg, fontWeight: '800', fontSize: 12.5 }}>{skipped ? 'Skipped · undo' : 'Skip this meal'}</Text>
                    </Pressable>
                  ) : null}
                </View>
                {list.map(x => (
                  <View key={x.id} style={{ flexDirection: 'row', gap: 12, padding: 12, alignItems: 'center', borderTopWidth: 1, borderTopColor: C.line }}>
                    {x.photo ? <Image source={{ uri: x.photo }} style={{ width: 58, height: 58, borderRadius: 14, backgroundColor: C.navy50 }} />
                      : <View style={{ width: 58, height: 58, borderRadius: 14, backgroundColor: h.bg, alignItems: 'center', justifyContent: 'center' }}><Icon name="restaurant" size={24} color={h.fg} /></View>}
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        {x.diet && DIET[x.diet] ? <View style={{ width: 14, height: 14, borderWidth: 1.5, borderColor: DIET[x.diet][1], borderRadius: 3, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: DIET[x.diet][1] }} /></View> : null}
                        <Text style={{ fontWeight: '700', color: C.ink, fontSize: 15, flex: 1 }}>{x.name}</Text>
                      </View>
                      {x.description ? <Text style={{ color: C.mute, fontSize: 13 }} numberOfLines={2}>{x.description}</Text> : null}
                    </View>
                    {x.price > 0 ? <Text style={{ fontWeight: '800', color: h.fg }}>{inr(x.price)}</Text> : null}
                  </View>
                ))}
              </Card>
            );
          })}
          {!Object.values(day.meals).some(v => v.length) ? <Empty icon="restaurant-outline" title="No menu for this day" /> : null}
        </>
      );
    }}</Page>
  );
}
