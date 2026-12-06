import React from 'react';
import { LumiMascot, type LumiMascotProps } from './LumiMascot';
import { LumoMascot } from './LumoMascot';

export type PreferredCompanion = 'lumi' | 'lumo';

export const CompanionMascot: React.FC<
  LumiMascotProps & { companion?: PreferredCompanion }
> = ({ companion = 'lumi', ...props }) =>
  companion === 'lumo' ? <LumoMascot {...props} /> : <LumiMascot {...props} />;
