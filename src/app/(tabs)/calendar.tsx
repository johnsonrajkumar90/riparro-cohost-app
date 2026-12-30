import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { BookingRow, Booking, platformName } from '../../components/rows';
import { Card, Dot, Empty, H, Icon, List, Notice, Row, Screen, Seg, Loading } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useLoad } from '../../lib/useLoad';
import { C, P, Hue, dlong, inr, monthName, platformHue, ymd } from '../../lib/theme';

type Block = { listing: string; title: string; from: string; to: string; reason: string };
type StaysCal = { month: string; listings: { key: string; kind: string; title: string }[]; listing: string | null; bookings: Booking[]; blocks: Block[] };
type PgEvent = { date: string; type: 'move_in' | 'move_out' | 'rent_due' | 'rent_paid'; title: string; sub: string; tenant_id?: number; invoice_id?: number };
type Bar = { key: string; start: string; end: string; label: string; hue: Hue; striped?: boolean };

const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const PG_HUE: Record<PgEvent['type'], Hue> = { move_in: 'green', move_out: 'orange', rent_due: 'red', rent_paid: 'teal' };
const PG_ICON: Record<PgEvent['type'], string> = { move_in: 'log-in', move_out: 'log-out', rent_due: 'alert-circle', rent_paid: 'checkmark-circle' };
const PG_NAME: Record<PgEvent['type'], string> = { move_in: 'Moves in', move_out: 'Leaves', rent_due: 'Rent due', rent_paid: 'Rent paid' };

const addDays = (s: string, n: number) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
const shiftMonth = (ym: string, n: number) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

/** Monday-first weeks that cover the month: [[ 'YYYY-MM-DD' × 7 ], …]. */
function weeksOf(ym: string): string[][] {
  const [y, m] = ym.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const lead = (first.getDay() + 6) % 7;
  let d = ymd(new Date(y, m - 1, 1 - lead));
  const last = ymd(new Date(y, m, 0));
  const out: string[][] = [];
  while (d <= last) {
    const w: string[] = [];
    for (let i = 0; i < 7; i++) { w.push(d); d = addDays(d, 1); }
    out.push(w);
  }
  return out;
}

const LANES = 3;

/** One week row: day numbers, and bars that run across the days (bookings, blocks) or sit on one day (PG events). */
function Week({ days, bars, ym, today, sel, onPick, width }: { days: string[]; bars: Bar[]; ym: string; today: string; sel: string; onPick: (d: string) => void; width: number }) {
  const cw = width / 7;
  const placed = useMemo(() => {
    const segs = bars.filter(b => b.end >= days[0] && b.start <= days[6]).map(b => {
      const s = b.start < days[0] ? 0 : days.indexOf(b.start);
      const e = b.end > days[6] ? 6 : days.indexOf(b.end);
      return { b, s, e, cutL: b.start < days[0], cutR: b.end > days[6] };
    }).sort((a, z) => a.s - z.s || (z.e - z.s) - (a.e - a.s));
    const laneEnd: number[] = [];
    const more = [0, 0, 0, 0, 0, 0, 0];
    const shown: (typeof segs[0] & { lane: number })[] = [];
    for (const g of segs) {
      let lane = 0;
      while (laneEnd[lane] !== undefined && laneEnd[lane] >= g.s) lane++;
      laneEnd[lane] = g.e;
      if (lane < LANES) shown.push({ ...g, lane });
      else for (let i = g.s; i <= g.e; i++) more[i]++;
    }
    return { shown, more, lanes: Math.min(LANES, laneEnd.length) };
  }, [bars, days]);
  const h = 28 + Math.max(1, placed.lanes) * 19 + (placed.more.some(Boolean) ? 14 : 4);
  return (
    <View style={{ height: h, flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.line }}>
      {days.map((d, i) => {
        const out = d.slice(0, 7) !== ym, isT = d === today, isS = d === sel, wkend = i >= 5;
        return (
          <Pressable key={d} onPress={() => onPick(d)} accessibilityRole="button" accessibilityLabel={dlong(d)} testID={`day-${d}`}
            style={{ width: cw, height: h, backgroundColor: isS ? P.violet.bg : wkend ? '#faf8ff' : '#fff', borderLeftWidth: i ? 1 : 0, borderLeftColor: C.line }}>
            <View style={{ alignItems: 'center', paddingTop: 4 }}>
              <View style={{ minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: isT ? C.red : 'transparent' }}>
                <Text style={{ fontSize: 12.5, fontWeight: isT || isS ? '800' : '600', color: isT ? '#fff' : out ? '#b9bdd0' : isS ? P.violet.fg : C.ink }}>{Number(d.slice(8))}</Text>
              </View>
            </View>
            {placed.more[i] ? <Text style={{ position: 'absolute', bottom: 1, left: 0, right: 0, textAlign: 'center', fontSize: 10, fontWeight: '800', color: C.mute }}>+{placed.more[i]}</Text> : null}
          </Pressable>
        );
      })}
      {placed.shown.map(g => {
        const col = P[g.b.hue];
        return (
          <View key={g.b.key + days[0]} pointerEvents="none"
            style={{ position: 'absolute', top: 28 + g.lane * 19, left: g.s * cw + (g.cutL ? 0 : 3), width: (g.e - g.s + 1) * cw - (g.cutL ? 0 : 3) - (g.cutR ? 0 : 3), height: 16,
              backgroundColor: g.b.striped ? '#e4e6ef' : col.fg, borderTopLeftRadius: g.cutL ? 0 : 6, borderBottomLeftRadius: g.cutL ? 0 : 6, borderTopRightRadius: g.cutR ? 0 : 6, borderBottomRightRadius: g.cutR ? 0 : 6,
              paddingHorizontal: 4, justifyContent: 'center', borderWidth: g.b.striped ? 1 : 0, borderColor: '#c9ccda', borderStyle: g.b.striped ? 'dashed' : 'solid' }}>
            <Text numberOfLines={1} style={{ color: g.b.striped ? C.ink2 : '#fff', fontSize: 10.5, fontWeight: '700' }}>{g.b.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

export default function CalendarScreen() {
  const { me, pg } = useAuth();
  const today = ymd(new Date());
  const [ym, setYm] = useState(today.slice(0, 7));
  const [sel, setSel] = useState(today);
  const [listing, setListing] = useState<string>('');
  const both = !!me?.features.stays && !!me?.features.pg;
  const [mode, setMode] = useState<'stays' | 'pg'>(me?.features.stays ? 'stays' : 'pg');
  const [width, setWidth] = useState(0);
  const stays = useLoad<StaysCal>(mode === 'stays' ? '/calendar' : null, { month: ym });
  const pgq = useLoad<{ month: string; events: PgEvent[] }>(mode === 'pg' ? '/pg/calendar' : null, { month: ym, pg: pg || undefined });
  const q = mode === 'stays' ? stays : pgq;

  const only = stays.data && stays.data.listings.length === 1 ? stays.data.listings[0].key : '';
  const pick = listing || only; // the stay being shown ('' = the list of stays)
  const keyOf = (b: Booking) => `${b.kind}:${b.property_id}`;
  const mine = useMemo(() => stays.data ? { ...stays.data, bookings: stays.data.bookings.filter(b => keyOf(b) === pick), blocks: stays.data.blocks.filter(x => x.listing === pick) } : null, [stays.data, pick]);
  const go = (n: number) => { const m = shiftMonth(ym, n); setYm(m); setSel(m === today.slice(0, 7) ? today : m + '-01'); };
  const weeks = useMemo(() => weeksOf(ym), [ym]);

  const bars: Bar[] = useMemo(() => {
    if (mode === 'stays' && mine) {
      const b = mine.bookings.map(x => ({ key: x.source + x.id, start: x.check_in, end: addDays(x.check_out, -1) < x.check_in ? x.check_in : addDays(x.check_out, -1),
        label: (x.guest_name || platformName(x.platform)).split(' ')[0], hue: platformHue(x.platform) }));
      const k = mine.blocks.map((x, i) => ({ key: 'blk' + i, start: x.from, end: addDays(x.to, -1) < x.from ? x.from : addDays(x.to, -1), label: 'Blocked', hue: 'navy' as Hue, striped: true }));
      return [...b, ...k];
    }
    if (mode === 'pg' && pgq.data) return pgq.data.events.map((e, i) => ({ key: 'e' + i, start: e.date, end: e.date, label: e.title.split(' ')[0], hue: PG_HUE[e.type] }));
    return [];
  }, [mode, mine, pgq.data]);

  const summary = useMemo(() => {
    if (mode !== 'stays' || !mine) return null;
    const first = ym + '-01', after = shiftMonth(ym, 1) + '-01';
    let nights = 0, value = 0, count = 0;
    for (const b of mine.bookings) {
      const s = b.check_in > first ? b.check_in : first, e = b.check_out < after ? b.check_out : after;
      const n = Math.max(0, Math.round((new Date(e).getTime() - new Date(s).getTime()) / 864e5));
      nights += n;
      if (b.check_in >= first && b.check_in < after) { count++; value += Number(b.stay_value ?? b.amount ?? 0); }
    }
    const hues = Array.from(new Set(mine.bookings.map(b => platformName(b.platform)))).slice(0, 6);
    return { nights, value, count, hues };
  }, [mode, mine, ym]);

  const day = useMemo(() => {
    if (mode === 'stays' && mine) {
      const L = mine.bookings;
      return {
        arriving: L.filter(b => b.check_in === sel), leaving: L.filter(b => b.check_out === sel), staying: L.filter(b => b.check_in < sel && b.check_out > sel),
        blocks: mine.blocks.filter(x => x.from <= sel && x.to > sel), events: [] as PgEvent[],
      };
    }
    return { arriving: [], leaving: [], staying: [], blocks: [] as Block[], events: (pgq.data?.events || []).filter(e => e.date === sel) };
  }, [mode, mine, pgq.data, sel]);
  const nothing = !day.arriving.length && !day.leaving.length && !day.staying.length && !day.blocks.length && !day.events.length;
  const sect = (title: string, hue: Hue, icon: string, list: Booking[]) => list.length ? (
    <Card key={title}><H sub={`${list.length} booking${list.length === 1 ? '' : 's'}`} right={<Dot icon={icon} hue={hue} size={30} />}>{title}</H><List items={list} keyOf={b => b.source + b.id} render={b => <BookingRow b={b} />} /></Card>
  ) : null;

  if (!me) return null;
  return (
    <Screen onRefresh={q.pull} refreshing={q.refreshing}>
      {both ? <Seg value={mode} onChange={k => { setMode(k); setListing(''); }} items={[{ key: 'stays', label: 'Stays & resorts' }, { key: 'pg', label: 'PG' }]} /> : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable onPress={() => go(-1)} accessibilityLabel="Previous month" testID="prev" style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon name="chevron-back" size={20} color={C.ink} /></Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}><Text style={{ fontSize: 20, fontWeight: '800', color: C.ink }} testID="month">{monthName(ym)}</Text></View>
        <Pressable onPress={() => go(1)} accessibilityLabel="Next month" testID="next" style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon name="chevron-forward" size={20} color={C.ink} /></Pressable>
        {ym !== today.slice(0, 7) ? <Pressable onPress={() => { setYm(today.slice(0, 7)); setSel(today); }} style={{ paddingHorizontal: 12, height: 40, borderRadius: 12, backgroundColor: C.red, justifyContent: 'center' }}><Text style={{ color: '#fff', fontWeight: '800' }}>Today</Text></Pressable> : null}
      </View>

      {mode === 'stays' && pick && stays.data && stays.data.listings.length > 1 ? (
        <Pressable onPress={() => setListing('')} testID="allstays" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 14, padding: 12 }}>
          <Icon name="chevron-back" size={18} color={P.violet.fg} />
          <View style={{ flex: 1 }}><Text style={{ color: C.mute, fontSize: 12 }}>All stays</Text><Text style={{ color: C.ink, fontWeight: '800', fontSize: 15 }} numberOfLines={1}>{stays.data.listings.find(l => l.key === pick)?.title}</Text></View>
          <Text style={{ color: P.violet.fg, fontWeight: '700' }}>Change</Text>
        </Pressable>
      ) : null}

      {q.error ? <Notice t="bad" text={q.error} onRetry={q.reload} /> : null}

      {mode === 'stays' && !pick ? (
        stays.data ? (
          stays.data.listings.length ? (
            <>
              <H sub={`Tap a stay to see its calendar · ${monthName(ym)}`}>Your stays</H>
              {stays.data.listings.map((l, k) => {
                const list = stays.data!.bookings.filter(b => keyOf(b) === l.key);
                const first = ym + '-01', after = shiftMonth(ym, 1) + '-01';
                const nights = list.reduce((n, b) => n + Math.max(0, Math.round((new Date(b.check_out < after ? b.check_out : after).getTime() - new Date(b.check_in > first ? b.check_in : first).getTime()) / 864e5)), 0);
                const days = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 0).getDate();
                const pct = Math.min(100, Math.round((nights / days) * 100));
                const hue: Hue = (['violet', 'blue', 'teal', 'pink', 'orange', 'green'] as Hue[])[k % 6];
                const next = list.filter(b => b.check_out > today).sort((a, z) => a.check_in.localeCompare(z.check_in))[0];
                return (
                  <Card key={l.key} onPress={() => setListing(l.key)} testID={`stay-${l.key}`}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Dot icon={l.kind === 'resort' ? 'business' : 'home'} hue={hue} size={44} />
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontWeight: '800', color: C.ink, fontSize: 15.5 }} numberOfLines={1}>{l.title}</Text>
                        <Text style={{ color: C.mute, fontSize: 13 }}>{list.length} booking{list.length === 1 ? '' : 's'} · {nights} night{nights === 1 ? '' : 's'} booked{next ? ` · next ${next.guest_name ? next.guest_name.split(' ')[0] + ' ' : ''}${next.check_in.slice(8)}/${next.check_in.slice(5, 7)}` : ''}</Text>
                      </View>
                      <Icon name="chevron-forward" size={18} color={C.line2} />
                    </View>
                    <View style={{ height: 8, borderRadius: 4, backgroundColor: P[hue].bg, marginTop: 12, overflow: 'hidden' }}><View style={{ width: `${pct}%`, height: 8, backgroundColor: P[hue].fg }} /></View>
                    <Text style={{ color: P[hue].fg, fontSize: 12, fontWeight: '700', marginTop: 4 }}>{pct}% booked in {monthName(ym)}</Text>
                  </Card>
                );
              })}
            </>
          ) : <Empty icon="home-outline" title="No stays yet" text="Your stays and resorts show up here." />
        ) : <Loading />
      ) : null}

      {mode === 'stays' && !pick ? null : <>
      <View style={{ backgroundColor: '#fff', borderRadius: 18, overflow: 'hidden', shadowColor: '#3b2a8a', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 }}
        onLayout={e => setWidth(e.nativeEvent.layout.width)}>
        <View style={{ flexDirection: 'row', backgroundColor: P.violet.fg }}>
          {WD.map((w, i) => <Text key={w} style={{ width: width / 7, textAlign: 'center', paddingVertical: 8, color: i >= 5 ? '#fde68a' : '#fff', fontWeight: '800', fontSize: 12 }}>{w}</Text>)}
        </View>
        {width ? weeks.map(w => <Week key={w[0]} days={w} bars={bars} ym={ym} today={today} sel={sel} onPick={setSel} width={width} />) : null}
        {q.loading && !q.data ? <View style={{ position: 'absolute', top: 40, left: 0, right: 0 }}><Loading /></View> : null}
      </View>

      {summary ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {[['Bookings', String(summary.count), 'blue'], ['Nights booked', String(summary.nights), 'violet'], ['Value', inr(summary.value), 'green']].map(([l, v, h]) => (
            <View key={l} style={{ flex: 1, backgroundColor: P[h as Hue].bg, borderRadius: 14, padding: 12 }}>
              <Text style={{ color: P[h as Hue].fg, fontSize: 12, fontWeight: '700' }}>{l}</Text>
              <Text style={{ color: P[h as Hue].fg, fontSize: 18, fontWeight: '800', marginTop: 2 }} numberOfLines={1} adjustsFontSizeToFit>{v}</Text>
            </View>
          ))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {(mode === 'stays' ? [...(summary?.hues || []).map(n => [n, platformHue(n)] as [string, Hue]), ['Blocked', 'navy'] as [string, Hue]] : (Object.keys(PG_HUE) as PgEvent['type'][]).map(t => [PG_NAME[t], PG_HUE[t]] as [string, Hue])).map(([n, h]) => (
          <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: n === 'Blocked' ? '#e4e6ef' : P[h].fg }} /><Text style={{ color: C.ink2, fontSize: 12 }}>{n}</Text></View>
        ))}
      </View>

      <H sub={mode === 'stays' ? 'Arriving, staying and leaving' : 'Move-ins, move-outs and rent'}>{dlong(sel)}</H>
      {sect('Arriving', 'green', 'log-in', day.arriving)}
      {sect('Staying', 'blue', 'bed', day.staying)}
      {sect('Leaving', 'orange', 'log-out', day.leaving)}
      {day.blocks.length ? <Card><H sub="Not bookable">Blocked</H><List items={day.blocks} keyOf={x => x.listing + x.from} render={x => <Row left={<Dot icon="lock-closed" hue="navy" size={34} />} title={x.title} sub={x.reason || 'Blocked by the host'} />} /></Card> : null}
      {day.events.length ? <Card><List items={day.events} keyOf={e => e.type + (e.tenant_id || e.invoice_id) + e.title} render={e => (
        <Row left={<Dot icon={PG_ICON[e.type]} hue={PG_HUE[e.type]} size={36} />} title={e.title} sub={e.sub}
          onPress={e.tenant_id ? () => router.push(`/pg/resident/${e.tenant_id}` as any) : e.invoice_id ? () => router.push(`/pg/invoice/${e.invoice_id}` as any) : undefined} />
      )} /></Card> : null}
      {q.data && nothing ? <Empty icon="sunny-outline" title="Nothing on this day" text={mode === 'stays' ? 'Tap another day to see who arrives, stays and leaves.' : 'Tap another day to see move-ins, move-outs and rent.'} /> : null}
      </>}
    </Screen>
  );
}
