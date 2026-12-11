import test from 'ava';
import React from 'react';
import browserEnv from 'browser-env';
import {cleanup, fireEvent, render, within} from '@testing-library/react';
import PopulationEdition from '..';
import {wrappingComponent} from '../../../test/helpers/render-component';
import {makeEditor, labels} from '../../../test/helpers/population-edition';
import {makeHR, hrLabels} from '../../../test/helpers/population-hr-edition';
import {makeModel as makeCatalogue} from '../../../test/helpers/population-catalogue-access';
import {makeModel as makeConditions, makeRow} from '../../../test/helpers/population-conditions';
import {
  readOnlyAnalytics,
  readOnlyHeader,
  auditInformation
} from '../../../test/helpers/population-access';
import {IsolatedEditor} from './helpers/shell';

browserEnv();
test.afterEach.always(cleanup);

test.serial('locked conditions keep name and catalogue editable without changing the draft', t => {
  const calls: unknown[] = [];
  const forbidden = () => t.fail('locked condition changed');
  const conditions = makeConditions({
    groups: [{id: 'group', rows: [makeRow({onRemove: forbidden})], onAdd: forbidden}],
    onAddGroup: forbidden,
    includeSupport: {checked: true, onChange: forbidden}
  });
  const base = makeHR({
    capabilities: {canEditConditions: false},
    conditions,
    name: {value: 'Finance teams', onChange: value => calls.push(value)}
  });
  const catalogue = makeCatalogue();
  const model = {
    ...base,
    catalogue: {
      ...catalogue,
      choices: catalogue.choices.map(choice => ({
        ...choice,
        onChange: (checked: boolean) => calls.push([choice.id, checked])
      }))
    }
  };
  const view = render(<PopulationEdition model={model} labels={hrLabels} />, {
    wrapper: wrappingComponent
  });
  const section = within(view.getByRole('group', {name: hrLabels.conditions.title}));
  t.is(
    section.getByRole('combobox', {name: hrLabels.conditions.field}).getAttribute('aria-disabled'),
    'true'
  );
  t.is(
    section
      .getByRole('combobox', {name: hrLabels.conditions.comparison})
      .getAttribute('aria-disabled'),
    'true'
  );
  t.true(
    (section.getByRole('textbox', {name: hrLabels.conditions.value}) as HTMLInputElement).disabled
  );
  t.true(
    (section.getByRole('checkbox', {name: hrLabels.conditions.supportLabel}) as HTMLInputElement)
      .disabled
  );
  fireEvent.click(section.getByRole('button', {name: hrLabels.conditions.addCondition}));
  fireEvent.click(section.getByRole('button', {name: hrLabels.conditions.addGroup}));
  fireEvent.click(section.getByRole('checkbox', {name: hrLabels.conditions.supportLabel}));
  fireEvent.input(view.getByRole('textbox', {name: 'Name'}), {target: {value: 'Finance Europe'}});
  fireEvent.click(view.getByRole('radio', {name: 'Custom playlists only'}));
  t.is(calls[0], 'Finance Europe');
  t.is(calls.length, 2);
  t.is((view.getByRole('textbox', {name: 'Name'}) as HTMLInputElement).value, 'Finance teams');
  t.true(
    (section.getByRole('checkbox', {name: hrLabels.conditions.supportLabel}) as HTMLInputElement)
      .checked
  );
  t.true(section.getAllByText('Finance').length > 0);
});

test.serial('capabilities update the rendered controls without changing the supplied data', t => {
  const model = makeEditor({capabilities: {canEdit: false, canEditConditions: true}});
  const view = render(<PopulationEdition model={model} labels={labels} />, {
    wrapper: wrappingComponent
  });
  t.true((view.getByRole('textbox', {name: 'Name'}) as HTMLInputElement).disabled);
  view.rerender(
    <PopulationEdition model={{...model, capabilities: {canEdit: true}}} labels={labels} />
  );
  t.false((view.getByRole('textbox', {name: 'Name'}) as HTMLInputElement).disabled);
  view.rerender(
    <PopulationEdition model={{...model, capabilities: {}, archived: true}} labels={labels} />
  );
  t.true((view.getByRole('textbox', {name: 'Name'}) as HTMLInputElement).disabled);
  t.is((view.getByRole('textbox', {name: 'Name'}) as HTMLInputElement).value, model.name.value);
});

test.serial('read-only HR keeps manager refresh available while blocking catalogue choices', t => {
  const model = makeHR({capabilities: {canEdit: false}});
  const view = render(<PopulationEdition model={model} labels={hrLabels} />, {
    wrapper: wrappingComponent
  });
  const catalogue = within(view.getByRole('group', {name: 'Catalogue access'}));
  t.true(catalogue.getAllByRole('radio').every(input => (input as HTMLInputElement).disabled));
  t.false((view.getByRole('button', {name: 'Refresh'}) as HTMLButtonElement).disabled);
});

test.serial('the existing header renders only App-supplied audit and read-only actions', t => {
  const view = render(<IsolatedEditor {...readOnlyAnalytics} header={readOnlyHeader} />, {
    wrapper: wrappingComponent
  });
  t.is(view.queryByRole('button', {name: 'Save'}), null);
  t.is(view.queryByRole('button', {name: 'Archive'}), null);
  const information = view.getByTestId('header-with-actions-information');
  fireEvent.keyDown(information, {key: 'Enter'});
  t.is(view.getByTestId('tooltip').textContent, auditInformation.content);
  view.rerender(
    <IsolatedEditor
      {...readOnlyAnalytics}
      header={{
        ...readOnlyHeader,
        informationTooltip: {label: 'Population information', content: 'Creator unknown'}
      }}
    />
  );
  t.is(view.getByTestId('tooltip').textContent, 'Creator unknown');
  view.rerender(
    <IsolatedEditor
      {...readOnlyAnalytics}
      header={{...readOnlyHeader, informationTooltip: undefined}}
    />
  );
  t.is(view.queryByTestId('header-with-actions-information'), null);
});
