import {noop} from 'lodash/fp';
import {HeaderWithActionsProps} from '../../organism/header-with-actions/types';
import {header, labels, makeEditor} from './population-edition';
import {hrHeader, hrLabels, makeHR} from './population-hr-edition';
import {listLabels, makeListModel, rows} from './population-list';

// Synthetic props prepared by an App caller: no role, ACL or ownership computation.
export const conditionsLocked = {
  model: makeHR({capabilities: {canEdit: true, canEditConditions: false}}),
  labels: {
    ...hrLabels,
    conditions: {
      ...hrLabels.conditions,
      description:
        'You can view these membership conditions. Your permissions allow changes to the name and catalogue access.'
    }
  }
};
export const conditionsLockedHeader: HeaderWithActionsProps = {
  ...hrHeader({model: conditionsLocked.model}),
  actionButtons: [{label: 'Save', type: 'primary', onClick: noop}]
};
export const readOnlyAnalytics = {
  model: makeEditor({capabilities: {canEdit: false}}),
  labels
};
export const auditInformation = {
  label: 'Population information',
  content:
    'Created by Alex Martin on 9 December 2026\nLast edited by Sam Taylor on 10 December 2026'
};
export const readOnlyHeader: HeaderWithActionsProps = {
  ...header({model: readOnlyAnalytics.model}),
  actionButtons: [],
  warning: undefined,
  saveStatus: {display: false, label: 'Saved'},
  informationTooltip: auditInformation
};
export const readOnlyList = {
  model: makeListModel({
    capabilities: {canCreate: false},
    rows: [
      {
        ...rows[4],
        capabilities: {canEdit: false, canArchive: false, canReactivate: false},
        primaryAction: {label: 'View', onClick: noop}
      }
    ],
    resultLabel: '1 of 1 populations'
  }),
  labels: listLabels
};
