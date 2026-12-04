import fixture from './picker-mode';

export default {
  props: {
    ...fixture.props,
    populations: {
      ...fixture.props.populations,
      options: [
        {
          name: 'Commercial teams',
          value: 'rh',
          count: '120 learners',
          selected: false,
          typeTag: {label: 'HR', type: 'info'}
        },
        {
          name: 'Managers France',
          value: 'analytics',
          count: '85 learners',
          selected: true,
          typeTag: {label: 'Analytics', type: 'advanced'}
        }
      ]
    }
  }
};
