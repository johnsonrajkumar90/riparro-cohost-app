import React from 'react';
import { PgHome } from '../../components/PgHome';
import { useAuth } from '../../lib/auth';
import { StaysDesk } from '../../components/StaysDesk';

/** The second desk: PG Manager for hosts who also own a PG, or the stays desk for PG owners who also run stays. */
export default function SecondDesk() {
  const { me } = useAuth();
  return me?.home === 'pg' ? <StaysDesk /> : <PgHome />;
}
