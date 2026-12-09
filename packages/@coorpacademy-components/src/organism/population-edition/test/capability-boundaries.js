import test from 'ava';
import React from 'react';
import browserEnv from 'browser-env';
import {configure, mount} from 'enzyme';
import Adapter from '@wojtekmaj/enzyme-adapter-react-17';
import PopulationEdition from '..';
import PopulationConditions from '../../population-conditions';
import PopulationCatalogueAccess from '../../population-catalogue-access';
import PopulationOwners from '../../population-owners';
import InputText from '../../../atom/input-text';
import ButtonLink from '../../../atom/button-link';
import {makeEditor, labels, preview} from '../../../test/helpers/population-edition';
import {makeHR, hrLabels} from '../../../test/helpers/population-hr-edition';

browserEnv();
configure({adapter: new Adapter()});

test.serial('capability updates remain controlled and cannot override page locks', t => {
  let names = 0;
  let reads = 0;
  const model = makeEditor({
    capabilities: {canEdit: false, canEditConditions: true},
    name: {value: 'Onboarding', onChange: () => names++},
    preview: {...preview, retry: {label: 'Refresh preview', onClick: () => reads++}}
  });
  const view = mount(<PopulationEdition model={model} labels={labels} />);
  t.teardown(() => view.unmount());
  const name = () => view.find(InputText).filterWhere(input => input.prop('aria-label') === 'Name');
  const refresh = () =>
    view.find(ButtonLink).filterWhere(button => button.prop('label') === 'Refresh preview');
  name().prop('onChange')?.('ignored');
  t.is(names, 0);
  t.true(view.find(PopulationConditions).prop('disabled'));
  t.true(view.find(PopulationOwners).prop('disabled'));
  refresh().prop('onClick')?.();
  t.is(reads, 1);
  view.setProps({model: {...model, capabilities: {canEdit: true, canEditConditions: true}}});
  name().prop('onChange')?.('request');
  t.is(names, 1);
  t.false(view.find(PopulationConditions).prop('disabled'));
  view.setProps({model: {...model, capabilities: {}}});
  t.false(view.find(PopulationConditions).prop('disabled'));
  view.setProps({model: {...model, capabilities: {canEdit: true}, archived: true}});
  name().prop('onChange')?.('ignored');
  t.is(names, 1);
  t.true(view.find(PopulationConditions).prop('disabled'));
  view.setProps({model: {...model, capabilities: {canEdit: true}, busy: true}});
  name().prop('onChange')?.('ignored');
  t.is(names, 1);
  view.setProps({model: {...model, capabilities: {canEdit: true}}, disabled: true});
  name().prop('onChange')?.('ignored');
  t.is(names, 1);
});

test.serial('read-only HR locks catalogue while keeping applied-manager reads available', t => {
  const model = makeHR({capabilities: {canEdit: false}});
  const view = mount(<PopulationEdition model={model} labels={hrLabels} />);
  t.teardown(() => view.unmount());
  t.true(view.find(PopulationCatalogueAccess).prop('disabled'));
  t.true(view.find(PopulationConditions).prop('disabled'));
  t.truthy(view.find(ButtonLink).filterWhere(button => button.prop('label') === 'Refresh').length);
});
