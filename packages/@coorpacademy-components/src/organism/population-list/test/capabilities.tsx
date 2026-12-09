import test from 'ava';
import React from 'react';
import browserEnv from 'browser-env';
import {cleanup, render, fireEvent} from '@testing-library/react';
import PopulationList from '..';
import {wrappingComponent} from '../../../test/helpers/render-component';
import {listLabels, makeListModel, rows} from '../../../test/helpers/population-list';

browserEnv();
test.afterEach.always(cleanup);

test.serial('read-only cards retain View and reveal mutation controls only after new props', t => {
  let opened = 0;
  let archived = 0;
  const row = {
    ...rows[4],
    capabilities: {canEdit: false, canArchive: false},
    primaryAction: {label: 'View', onClick: () => opened++},
    onArchive: () => archived++
  };
  const model = makeListModel({capabilities: {canCreate: false}, rows: [row]});
  const view = render(<PopulationList model={model} labels={listLabels} />, {
    wrapper: wrappingComponent
  });
  t.is(view.queryByRole('button', {name: 'Archive'}), null);
  t.is(view.queryByRole('button', {name: 'Create population'}), null);
  t.truthy(view.getByRole('button', {name: 'View'}).querySelector('svg[data-icon="eye"]'));
  fireEvent.click(view.getByRole('button', {name: 'View'}));
  t.is(opened, 1);
  view.rerender(
    <PopulationList
      model={{
        ...model,
        capabilities: {canCreate: true},
        rows: [
          {
            ...row,
            capabilities: {canEdit: true, canArchive: true},
            primaryAction: {...row.primaryAction, label: 'Edit'}
          }
        ]
      }}
      labels={listLabels}
    />
  );
  t.truthy(view.getByRole('button', {name: 'Create population'}));
  t.truthy(
    view.getByRole('button', {name: 'Edit'}).querySelector('svg[data-icon="pen-to-square"]')
  );
  fireEvent.click(view.getByRole('button', {name: 'Archive'}));
  t.is(archived, 1);
  t.is(view.getAllByRole('listitem').length, 1);
});

test.serial(
  'reactivation availability follows the parent without removing archive consultation',
  t => {
    let reactivated = 0;
    const row = {
      ...rows[4],
      archived: true,
      capabilities: {canReactivate: false},
      primaryAction: {label: 'View', onClick: () => undefined},
      onReactivate: () => reactivated++
    };
    const model = makeListModel({rows: [row]});
    const view = render(<PopulationList model={model} labels={listLabels} />, {
      wrapper: wrappingComponent
    });
    t.is(view.queryByRole('button', {name: 'Reactivate'}), null);
    t.truthy(view.getByRole('button', {name: 'View'}));
    view.rerender(
      <PopulationList
        model={{...model, rows: [{...row, capabilities: {canReactivate: true}}]}}
        labels={listLabels}
      />
    );
    fireEvent.click(view.getByRole('button', {name: 'Reactivate'}));
    t.is(reactivated, 1);
  }
);
