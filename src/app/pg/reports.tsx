import React from 'react';
import { router, Stack } from 'expo-router';
import { Card, Dot, H, List, Notice, Page, Row } from '../../components/ui';
import { useLoad } from '../../lib/useLoad';
import { Hue } from '../../lib/theme';

const LOOK: Record<string, [string, Hue]> = {
  occupancy: ['pie-chart', 'violet'], rooms: ['bed', 'blue'], vacancies: ['log-out', 'orange'], collections: ['cash', 'green'], dues: ['alert-circle', 'red'],
  expenses: ['receipt', 'amber'], profit: ['trending-up', 'teal'], income: ['stats-chart', 'green'], properties: ['business', 'sky'], food: ['fast-food', 'orange'],
  complaints: ['construct', 'violet'], conversion: ['funnel', 'pink'], register: ['people', 'navy'], police: ['shield-checkmark', 'navy'],
};

/** Reports: the same reports as the website; each opens on screen and can be shared as PDF or Excel (CSV). */
export default function Reports() {
  const q = useLoad<{ reports: Record<string, string>; locked: Record<string, string> }>('/pg/reports');
  return (
    <>
      <Stack.Screen options={{ title: 'Reports' }} />
      <Page q={q}>{d => (
        <>
          <Card style={{ paddingVertical: 4 }}>
            <List items={Object.entries(d.reports)} keyOf={([k]) => k} render={([k, v]) => (
              <Row left={<Dot icon={(LOOK[k] || ['document', 'navy'])[0]} hue={(LOOK[k] || ['document', 'navy'])[1]} size={38} />} title={v} sub="Open · share as PDF or Excel" onPress={() => router.push(`/pg/report/${k}` as any)} testID={`report-${k}`} />
            )} />
          </Card>
          {Object.keys(d.locked).length ? (
            <Card><H sub="Professional plan or the Advanced analytics add-on">More reports</H>
              <List items={Object.entries(d.locked)} keyOf={([k]) => k} render={([k, v]) => <Row left={<Dot icon="lock-closed" hue="navy" size={34} />} title={v} onPress={() => router.push('/pg/plan' as any)} />} />
            </Card>
          ) : null}
          <Notice t="info" text="Reports use your real residents, bills, payments and expenses — nothing is estimated." />
        </>
      )}</Page>
    </>
  );
}
