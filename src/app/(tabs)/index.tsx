import React from 'react';
import { PgHome } from '../../components/PgHome';
import { StaysDesk } from '../../components/StaysDesk';
import { useAuth } from '../../lib/auth';

export default function Today() {
  const { me } = useAuth();
  if (!me) return null;
  // PG owners open on PG Manager (their stays desk is the "Stays" tab); hosts and co-hosts on the stays desk
  return me.features.stays && me.home !== 'pg' ? <StaysDesk /> : <PgHome />;
}
