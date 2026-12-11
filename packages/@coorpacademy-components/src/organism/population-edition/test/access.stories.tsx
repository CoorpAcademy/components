import React from 'react';
import {
  conditionsLocked,
  conditionsLockedHeader,
  readOnlyAnalytics,
  readOnlyHeader
} from '../../../test/helpers/population-access';
import {EditorShell, IsolatedEditor} from './helpers/shell';

export default {title: 'Organism/PopulationEdition/Access capabilities'};

export const EditableHRWithLockedConditions = () => (
  <EditorShell {...conditionsLocked} header={conditionsLockedHeader} />
);
export const ReadOnlyAnalyticsWithAudit = () => (
  <EditorShell {...readOnlyAnalytics} header={readOnlyHeader} />
);
export const HistoricalAnalyticsWithoutCreator = () => (
  <EditorShell
    {...readOnlyAnalytics}
    header={{
      ...readOnlyHeader,
      informationTooltip: {
        label: 'Population information',
        content: 'Creator unknown\nLast edited by Sam Taylor on 10 December 2026'
      }
    }}
  />
);
export const IsolatedLockedConditions = () => (
  <IsolatedEditor {...conditionsLocked} header={conditionsLockedHeader} />
);
