import React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Empty, Icon, Notice, Page } from '../../components/ui';
import { api } from '../../lib/api';
import { useFlash } from '../../lib/flash';
import { useLoad } from '../../lib/useLoad';
import { DIET, Dish, MEAL_NAME, Menu, useStudent } from '../../lib/student';
import { C, inr } from '../../lib/theme';

const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Each meal has its own look: icon, gradient and the usual time. */
const MEAL: Record<string, { icon: string; g: [string, string]; tint: string; bg: string; time: string }> = {
  breakfast: { icon: 'sunny', g: ['#fbbf24', '#f97316'], tint: '#c2410c', bg: '#fff7ed', time: 'Morning' },
  lunch: { icon: 'partly-sunny', g: ['#34d399', '#059669'], tint: '#047857', bg: '#ecfdf5', time: 'Afternoon' },
  snacks: { icon: 'cafe', g: ['#f472b6', '#db2777'], tint: '#be185d', bg: '#fdf2f8', time: 'Evening' },
  dinner: { icon: 'moon', g: ['#818cf8', '#4f46e5'], tint: '#4338ca', bg: '#eef2ff', time: 'Night' },
};
const ORDER = ['breakfast', 'lunch', 'snacks', 'dinner'];

function DietMark({ d }: { d: Dish['diet'] }) {
  if (!d || !DIET[d]) return null;
  return (
    <View style={{ width: 16, height: 16, borderWidth: 1.6, borderColor: DIET[d][1], borderRadius: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: DIET[d][1] }} />
    </View>
  );
}

/** One dish as a card: big photo (or a coloured plate), name, veg / egg / non-veg, price for extras. */
function DishCard({ x, m, wide }: { x: Dish; m: typeof MEAL[string]; wide?: boolean }) {
  return (
    <View style={{ width: wide ? '100%' : 172, backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden', shadowColor: '#3b2a8a', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}>
      {x.photo ? <Image source={{ uri: x.photo }} style={{ width: '100%', height: wide ? 170 : 120, backgroundColor: m.bg }} resizeMode="cover" />
        : (
          <LinearGradient colors={[m.bg, '#fff']} style={{ height: wide ? 120 : 100, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: m.tint, shadowOpacity: 0.2, shadowRadius: 8, elevation: 2 }}>
              <Icon name="restaurant" size={26} color={m.tint} />
            </View>
          </LinearGradient>
        )}
      {x.price > 0 ? <View style={{ position: 'absolute', top: 10, right: 10, backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 }}><Text style={{ fontWeight: '800', color: m.tint, fontSize: 12.5 }}>{inr(x.price)}</Text></View> : null}
      <View style={{ padding: 12, gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <DietMark d={x.diet} />
          <Text style={{ fontWeight: '800', color: C.ink, fontSize: 14.5, flex: 1 }} numberOfLines={1}>{x.name}</Text>
        </View>
        <Text style={{ color: C.mute, fontSize: 12.5 }} numberOfLines={2}>{x.description || (x.price > 0 ? 'Extra — ask your PG' : 'Included in your food plan')}</Text>
      </View>
    </View>
  );
}

/** The PG's food menu for the week, with photos; residents on a food plan can skip a meal so the kitchen cooks one less. */
export default function StudentFood() {
  const q = useLoad<Menu>('/student/menu');
  const home = useStudent();
  const flash = useFlash();
  const [i, setI] = useState(0);
  const [meal, setMeal] = useState<string | null>(null);
  const [busy, setBusy] = useState('');
  const skip = async (date: string, m: string, undo: boolean) => {
    setBusy(date + m);
    try { const r = await api<{ message: string }>('/student/meals', { body: { date, meal: m, undo } }); flash(r.message); home.reload(); }
    catch (e: any) { flash(e?.message || 'Could not save.', false); } finally { setBusy(''); }
  };
  const nowMeal = useMemo(() => { const h = new Date().getHours(); return h < 10 ? 'breakfast' : h < 15 ? 'lunch' : h < 18 ? 'snacks' : 'dinner'; }, []);

  return (
    <Page q={q}>{d => {
      if (!d.has_menu) return <Empty icon="restaurant-outline" title="No menu yet" text="Your PG hasn't added the food menu. It shows up here when they do." />;
      const day = d.days[i];
      const meals = ORDER.filter(m => (day.meals[m] || []).length);
      const cur = meal && meals.includes(meal) ? meal : (i === 0 && meals.includes(nowMeal) ? nowMeal : meals[0]);
      const st = cur ? MEAL[cur] : MEAL.lunch;
      const list = cur ? day.meals[cur] : [];
      const onPlan = d.food_plan && d.food_plan !== 'none';
      const skipped = !!cur && (home.data?.skips || []).some(s => s.date === day.date && s.meal === cur);
      const canSkip = onPlan && !!cur && cur !== 'snacks';
      const dt = new Date(day.date + 'T00:00:00');
      return (
        <>
          <LinearGradient colors={st.g} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 24, padding: 18, overflow: 'hidden' }}>
            <View style={{ position: 'absolute', right: -30, top: -30, width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,.14)' }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: 'rgba(255,255,255,.25)', alignItems: 'center', justifyContent: 'center' }}><Icon name={st.icon as any} size={28} color="#fff" /></View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: 'rgba(255,255,255,.85)', fontWeight: '700' }}>{i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DAY[dt.getDay()]} · {dt.getDate()} {MON[dt.getMonth()]}</Text>
                <Text style={{ color: '#fff', fontSize: 26, fontWeight: '800', letterSpacing: -0.4 }}>{cur ? MEAL_NAME[cur] : 'Menu'}</Text>
              </View>
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13, backgroundColor: 'rgba(255,255,255,.22)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, overflow: 'hidden' }}>{list.length} dish{list.length === 1 ? '' : 'es'}</Text>
            </View>
            {canSkip ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14, backgroundColor: 'rgba(255,255,255,.18)', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 }}>
                <Text style={{ flex: 1, color: '#fff', fontWeight: '700' }}>{skipped ? 'You skipped this meal' : 'Eating this meal'}</Text>
                <Switch value={!skipped} onValueChange={() => skip(day.date, cur!, skipped)} disabled={busy === day.date + cur} testID={`skip-${cur}`}
                  trackColor={{ true: 'rgba(255,255,255,.55)', false: 'rgba(0,0,0,.25)' }} thumbColor="#fff" />
              </View>
            ) : null}
          </LinearGradient>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {d.days.map((x, k) => {
              const t = new Date(x.date + 'T00:00:00'), on = k === i;
              return (
                <Pressable key={x.date} onPress={() => { setI(k); setMeal(null); }} testID={`fday-${k}`}
                  style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: on ? C.ink : '#fff', flexDirection: 'row', gap: 6, alignItems: 'baseline' }}>
                  <Text style={{ color: on ? '#fff' : C.mute, fontWeight: '700', fontSize: 12.5 }}>{k === 0 ? 'Today' : k === 1 ? 'Tmrw' : DAY[t.getDay()]}</Text>
                  <Text style={{ color: on ? '#fff' : C.ink, fontWeight: '800', fontSize: 15 }}>{t.getDate()}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            {ORDER.map(m => {
              const has = (day.meals[m] || []).length > 0, on = m === cur, s = MEAL[m];
              const off = (home.data?.skips || []).some(x => x.date === day.date && x.meal === m);
              return (
                <Pressable key={m} disabled={!has} onPress={() => setMeal(m)} testID={`meal-${m}`}
                  style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 16, backgroundColor: on ? s.bg : '#fff', borderWidth: 2, borderColor: on ? s.tint : 'transparent', opacity: has ? 1 : 0.4 }}>
                  <Icon name={s.icon as any} size={20} color={s.tint} />
                  <Text style={{ color: on ? s.tint : C.ink2, fontWeight: '800', fontSize: 12, marginTop: 3 }}>{MEAL_NAME[m]}</Text>
                  {off ? <Text style={{ color: C.red, fontSize: 10, fontWeight: '800' }}>skipped</Text> : <Text style={{ color: C.mute, fontSize: 10 }}>{s.time}</Text>}
                </Pressable>
              );
            })}
          </View>

          {!onPlan ? <Notice t="info" text="You are not on the PG's food plan. Ask your PG to add you." /> : null}
          {list.length ? (
            list.length === 1 ? <DishCard x={list[0]} m={st} wide /> : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' }}>
                {list.map(x => <View key={x.id} style={{ width: '48%' }}><DishCard x={x} m={st} wide /></View>)}
              </View>
            )
          ) : <Empty icon="restaurant-outline" title="No menu for this day" />}

          {d.days.slice(1, 4).some(x => ORDER.some(m => (x.meals[m] || []).length)) && i === 0 ? (
            <>
              <Text style={{ fontSize: 17, fontWeight: '800', color: C.ink, marginTop: 6 }}>Coming up</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 6 }}>
                {d.days.slice(1, 4).flatMap((x, k) => ORDER.filter(m => m === 'lunch' || m === 'dinner').flatMap(m => (x.meals[m] || []).slice(0, 1).map(dish => (
                  <Pressable key={x.date + m + dish.id} onPress={() => { setI(k + 1); setMeal(m); }}>
                    <DishCard x={dish} m={MEAL[m]} />
                    <Text style={{ color: MEAL[m].tint, fontWeight: '800', fontSize: 12, marginTop: 6 }}>{k === 0 ? 'Tomorrow' : DAY[new Date(x.date + 'T00:00:00').getDay()]} · {MEAL_NAME[m]}</Text>
                  </Pressable>
                ))))}
              </ScrollView>
            </>
          ) : null}
        </>
      );
    }}</Page>
  );
}
