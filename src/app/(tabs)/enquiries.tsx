import React, { useState } from 'react';
import { PgEnquiries } from '../../components/PgEnquiries';
import { StaysEnquiries } from '../../components/StaysEnquiries';
import { Seg } from '../../components/ui';
import { useAuth } from '../../lib/auth';

/** Enquiries: stays (hosts / co-hosts) and PG (PG owners and staff with Enquiries); both when someone has both. */
export default function Enquiries() {
  const { me, can } = useAuth();
  const stays = !!me?.features.stays;
  const pg = !!me?.features.pg && can('enquiries');
  const [mode, setMode] = useState<'stays' | 'pg'>(me?.home === 'pg' || !stays ? 'pg' : 'stays');
  const top = stays && pg ? <Seg value={mode} onChange={setMode} items={[{ key: 'pg', label: 'PG enquiries' }, { key: 'stays', label: 'Stay enquiries' }]} /> : undefined;
  return mode === 'pg' && pg ? <PgEnquiries top={top} /> : <StaysEnquiries top={top} />;
}
