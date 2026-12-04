import test from 'ava';
import browserEnv from 'browser-env';
import React from 'react';
import {cleanup, fireEvent, render, within} from '@testing-library/react';
import {wrappingComponent} from '../../../test/helpers/render-component';
import AssignmentAudience from '..';
import type {PopulationOption} from '../types';
import fixture from './fixtures/picker-mode';

browserEnv();
test.afterEach.always(cleanup);

test('population types retain readable pastel tags before and after selection', t => {
  let selected: PopulationOption[] = [];
  const options = [
    {
      name: 'Commercial teams with a long population name',
      value: 'rh',
      count: '120 learners',
      selected: false,
      typeTag: {label: 'HR', type: 'info' as const}
    },
    {
      name: 'Managers France',
      value: 'analytics',
      count: '85 learners',
      selected: true,
      typeTag: {label: 'Analytics', type: 'advanced' as const}
    }
  ];
  const view = render(
    <AssignmentAudience
      {...fixture.props}
      populations={{
        ...fixture.props.populations,
        options,
        onChange: value => {
          selected = value;
        }
      }}
    />,
    {wrapper: wrappingComponent}
  );
  const rh = view.getByRole('button', {
    name: 'Commercial teams with a long population name HR 120 learners'
  });
  const analytics = view.getByRole('button', {name: 'Managers France Analytics 85 learners'});
  const rhTag = within(rh).getByText('HR').closest('[data-name="content-tag-HR"]') as HTMLElement;
  const analyticsTag = within(analytics)
    .getByText('Analytics')
    .closest('[data-name="content-tag-Analytics"]') as HTMLElement;
  t.is(rhTag.style.backgroundColor, 'rgba(0, 97, 255, 0.15)');
  t.is(rhTag.style.color, 'rgb(0, 66, 173)');
  t.is(analyticsTag.style.backgroundColor, 'rgba(115, 64, 255, 0.15)');
  t.is(analyticsTag.style.color, 'rgb(43, 0, 163)');
  fireEvent.click(rh);
  t.deepEqual(
    selected.map(option => option.value),
    ['rh', 'analytics']
  );
  t.is(selected[0].typeTag?.label, 'HR');
  t.is(selected[1].typeTag?.label, 'Analytics');
});
