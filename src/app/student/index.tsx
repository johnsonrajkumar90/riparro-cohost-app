import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Card, Dot, Grid, H, Hero, List, Notice, Page, Row, Stat } from '../../components/ui';
import { useLoad } from '../../lib/useLoad';
import { MEAL_NAME, Menu, useStudent } from '../../lib/student';
import { C, dlong, dshort, inr } from '../../lib/theme';

export default function StudentHome() {
  const q = useStudent();
  const menu = useLoad<Menu>('/student/menu');
  return (
    <Page q={q}>{d => {
      const today = menu.data?.days[0];
      const meals = today ? Object.entries(today.meals).filter(([, v]) => v.length) : [];
      return (
        <>
          <Hero title={`Hi, ${d.me.name.split(' ')[0]} 👋`} sub={d.pg.title + (d.pg.location ? ' · ' + d.pg.location : '')}>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              {[d.me.room && `Room ${d.me.room}${d.me.bed ? ' · Bed ' + d.me.bed : ''}`, d.me.room_type, d.pg.gate_closes && `Gate closes ${d.pg.gate_closes}`].filter(Boolean).map(x => (
                <Text key={x as string} style={{ backgroundColor: 'rgba(255,255,255,.16)', color: '#fff', borderRadius: 12, paddingHorizontal: 11, paddingVertical: 6, fontWeight: '700', fontSize: 13, overflow: 'hidden' }}>{x}</Text>
              ))}
            </View>
          </Hero>
          {d.me.status === 'notice' ? <Notice t="warn" text={`You are on notice${d.me.leaving_on ? ' — leaving on ' + dlong(d.me.leaving_on) : ''}.`} /> : null}
          <Card style={{ borderLeftWidth: 5, borderLeftColor: d.due > 0 ? C.red : C.ok }}>
            <Text style={{ color: C.mute, fontWeight: '600' }}>{d.due > 0 ? 'Rent to pay' : 'Rent'}</Text>
            <Text style={{ fontSize: 30, fontWeight: '800', color: d.due > 0 ? C.red : C.ok, marginVertical: 4 }}>{d.due > 0 ? inr(d.due) : 'All paid ✓'}</Text>
            <Text style={{ color: C.mute }}>{d.open.length ? `${d.open.length} bill${d.open.length === 1 ? '' : 's'} open · next due ${dshort(d.open[0].due_date)}` : `Monthly rent ${inr(d.me.rent)}`}</Text>
            {d.due > 0 ? <Btn title="Pay rent" icon="wallet" style={{ marginTop: 12 }} onPress={() => router.push('/student/rent' as any)} testID="payrent" /> : null}
          </Card>
          <Grid>
            <Stat label="Monthly rent" value={inr(d.me.rent)} hue="blue" icon="home" />
            <Stat label="Deposit paid" value={inr(d.me.deposit_paid)} hue="teal" icon="shield-checkmark" />
          </Grid>
          <Card onPress={() => router.push('/student/food' as any)}>
            <H sub={meals.length ? 'Today at your PG' : 'Your PG hasn\'t added a menu yet'} right={<Dot icon="fast-food" hue="orange" size={34} />}>Food menu</H>
            {meals.map(([m, list]) => (
              <View key={m} style={{ flexDirection: 'row', gap: 10, paddingVertical: 6 }}>
                <Text style={{ width: 82, fontWeight: '700', color: C.ink2 }}>{MEAL_NAME[m] || m}</Text>
                <Text style={{ flex: 1, color: C.ink }} numberOfLines={2}>{list.map(x => x.name).join(', ')}</Text>
              </View>
            ))}
          </Card>
          {d.notices.length ? <Card><H right={<Dot icon="megaphone" hue="violet" size={34} />}>Notices from your PG</H><List items={d.notices.slice(0, 5)} keyOf={n => n.id} render={n => <Row title={n.title} sub={n.body} />} /></Card> : null}
          <Card style={{ paddingVertical: 4 }}>
            <Row left={<Dot icon="construct" hue="violet" size={38} />} title="Something broken?" sub="Tell your PG — Wi-Fi, water, cleaning, food" onPress={() => router.push('/student/help' as any)} />
            <Row left={<Dot icon="airplane" hue="sky" size={38} />} title="Going home?" sub="Tell your PG about leave and skip meals" onPress={() => router.push('/student/more' as any)} />
          </Card>
        </>
      );
    }}</Page>
  );
}
