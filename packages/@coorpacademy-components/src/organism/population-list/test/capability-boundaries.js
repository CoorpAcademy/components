import test from 'ava';
import React from 'react';
import browserEnv from 'browser-env';
import {configure, mount} from 'enzyme';
import Adapter from '@wojtekmaj/enzyme-adapter-react-17';
import PopulationList from '..';
import ListItem from '../../list-item';
import ButtonLink from '../../../atom/button-link';
import {listLabels, makeListModel, rows} from '../../../test/helpers/population-list';

browserEnv();
configure({adapter: new Adapter()});

test.serial(
  'a supplied read-only card uses View without inventing a label or blocking navigation',
  t => {
    let opened = 0;
    const row = {
      ...rows[4],
      capabilities: {canEdit: false, canArchive: false},
      primaryAction: {label: 'View', onClick: () => opened++},
      onArchive: () => t.fail('archive forbidden')
    };
    const model = makeListModel({capabilities: {canCreate: false}, rows: [row]});
    const view = mount(<PopulationList model={model} labels={listLabels} />);
    t.teardown(() => view.unmount());
    t.is(
      view.find(ButtonLink).filterWhere(button => button.prop('label') === listLabels.create)
        .length,
      0
    );
    t.is(view.find(ListItem).prop('secondButtonLink'), undefined);
    const primary = view.find(ListItem).prop('buttonLink');
    t.is(primary?.label, 'View');
    t.is(primary?.icon?.faIcon?.name, 'eye');
    primary?.onClick?.();
    t.is(opened, 1);
    view.setProps({disabled: true});
    view.find(ListItem).prop('buttonLink')?.onClick?.();
    t.is(opened, 1);
    view.setProps({
      disabled: false,
      model: {
        ...model,
        capabilities: {canCreate: true},
        rows: [{...row, capabilities: {canEdit: true, canArchive: true}}]
      }
    });
    t.is(view.find(ListItem).prop('buttonLink')?.icon?.faIcon?.name, 'pen-to-square');
    t.truthy(view.find(ListItem).prop('secondButtonLink'));
    t.is(
      view.find(ButtonLink).filterWhere(button => button.prop('label') === listLabels.create)
        .length,
      1
    );
    view.setProps({model: {...model, capabilities: {}, rows: [{...row, capabilities: {}}]}});
    t.is(view.find(ListItem).prop('buttonLink')?.icon?.faIcon?.name, 'pen-to-square');
    t.truthy(view.find(ListItem).prop('secondButtonLink'));
  }
);

test.serial('an archived card exposes only the independently allowed reactivation', t => {
  let reactivated = 0;
  const row = {
    ...rows[4],
    archived: true,
    capabilities: {canReactivate: false, canArchive: true},
    primaryAction: {label: 'View', onClick: () => undefined},
    onReactivate: () => reactivated++
  };
  const model = makeListModel({rows: [row]});
  const view = mount(<PopulationList model={model} labels={listLabels} />);
  t.teardown(() => view.unmount());
  t.is(view.find(ListItem).prop('secondButtonLink'), undefined);
  t.is(view.find(ListItem).prop('buttonLink')?.icon?.faIcon?.name, 'eye');
  view.setProps({model: {...model, rows: [{...row, capabilities: {canReactivate: true}}]}});
  view.find(ListItem).prop('secondButtonLink')?.onClick?.();
  t.is(reactivated, 1);
  view.setProps({model: {...model, rows: [{...row, capabilities: {}}]}});
  t.truthy(view.find(ListItem).prop('secondButtonLink'));
});
