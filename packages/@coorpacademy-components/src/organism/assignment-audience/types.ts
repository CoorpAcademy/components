import PropTypes from 'prop-types';

// Each file row resolves to one of four statuses. A never-connected account is `valid` and added
// with no warning; a deactivated account is `inactive`, skipped and reported.
export const STATUSES = ['valid', 'unknown', 'ambiguous', 'inactive'] as const;
export type UploadRowStatus = typeof STATUSES[number];

const labelsByStatus = PropTypes.shape({
  valid: PropTypes.string,
  unknown: PropTypes.string,
  ambiguous: PropTypes.string,
  inactive: PropTypes.string
});

const fileType = PropTypes.shape({
  name: PropTypes.string,
  detail: PropTypes.string
});

export const UploadResultPropTypes = {
  file: fileType,
  // The four count labels, formatted by the app, e.g. {valid: '201 valid', unknown: '6 unknown'}
  summary: labelsByStatus,
  keptLabel: PropTypes.string,
  // The logins not kept, with their reason, as a file the app builds: offered only when some are
  report: PropTypes.shape({
    label: PropTypes.string.isRequired,
    onDownload: PropTypes.func.isRequired
  }),
  removeLabel: PropTypes.string,
  onRemove: PropTypes.func
};

const learnerType = PropTypes.shape({
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  login: PropTypes.string.isRequired
});

const AssignmentAudiencePropTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  disabledExplanation: PropTypes.string,
  invalidTargets: PropTypes.arrayOf(
    PropTypes.shape({
      ref: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      onRemove: PropTypes.func.isRequired
    })
  ),
  invalidLabel: PropTypes.string,
  error: PropTypes.string,
  disabled: PropTypes.bool,

  populations: PropTypes.shape({
    title: PropTypes.string,
    subtitle: PropTypes.string,
    selectAllLabel: PropTypes.string,
    unselectAllLabel: PropTypes.string,
    search: PropTypes.shape({
      placeholder: PropTypes.string,
      value: PropTypes.string,
      onChange: PropTypes.func
    }),
    emptyMessages: PropTypes.shape({
      firstMessage: PropTypes.string,
      secondMessage: PropTypes.string
    }),
    options: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string.isRequired,
        value: PropTypes.string.isRequired,
        selected: PropTypes.bool.isRequired,
        // The population's learner count, formatted by the app, shown on its chip
        count: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        all: PropTypes.bool,
        locked: PropTypes.bool,
        typeTag: PropTypes.shape({
          label: PropTypes.string.isRequired,
          type: PropTypes.oneOf(['info', 'advanced']).isRequired
        })
      })
    ).isRequired,
    // Receives the selected options, with selected: true
    onChange: PropTypes.func.isRequired
  }),
  upload: PropTypes.shape({
    // The file line and the result, once the file is checked
    ...UploadResultPropTypes,
    title: PropTypes.string,
    subtitle: PropTypes.string,
    templateLink: PropTypes.shape({
      label: PropTypes.string,
      href: PropTypes.string,
      download: PropTypes.oneOfType([PropTypes.bool, PropTypes.string])
    }),
    // A sample of the expected file, shown left of the upload: a header and example values
    templatePreview: PropTypes.shape({
      header: PropTypes.string.isRequired,
      rows: PropTypes.arrayOf(PropTypes.string)
    }),
    // The Coorpmanager uploader's texts: the hint, the button, the drop text, the loader text
    dropzone: PropTypes.shape({
      description: PropTypes.string,
      browse: PropTypes.string,
      dropLabel: PropTypes.string,
      loadingLabel: PropTypes.string
    }),
    status: PropTypes.oneOf(['idle', 'loading', 'done', 'error']).isRequired,
    error: PropTypes.string,
    // Receives the first File. Parsing and login resolution belong to the consumer.
    onUpload: PropTypes.func.isRequired
  }),
  individuals: PropTypes.shape({
    title: PropTypes.string,
    placeholder: PropTypes.string,
    value: PropTypes.string,
    suggestions: PropTypes.arrayOf(learnerType),
    selected: PropTypes.arrayOf(learnerType),
    // Prefixes a removable chip's accessible name, e.g. 'Remove' → « Remove Camille Durand »
    removeLabel: PropTypes.string,
    // Receives the query, searched by name or login
    onSearch: PropTypes.func.isRequired,
    // Receives the original {id, label, login} suggestion
    onAdd: PropTypes.func.isRequired,
    // Receives the learner id
    onRemove: PropTypes.func.isRequired
  }),
  assigned: PropTypes.shape({
    title: PropTypes.string.isRequired,
    subtitle: PropTypes.string,
    expanded: PropTypes.bool.isRequired,
    toggleLabel: PropTypes.string.isRequired,
    onToggle: PropTypes.func.isRequired,
    notice: PropTypes.string,
    filters: PropTypes.arrayOf(
      PropTypes.shape({
        key: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
        selected: PropTypes.bool.isRequired
      }).isRequired
    ).isRequired,
    onFilter: PropTypes.func.isRequired,
    search: PropTypes.shape({
      value: PropTypes.string.isRequired,
      placeholder: PropTypes.string.isRequired,
      onChange: PropTypes.func.isRequired
    }).isRequired,
    pagination: PropTypes.shape({
      label: PropTypes.string.isRequired,
      onPrevious: PropTypes.func,
      onNext: PropTypes.func
    }).isRequired,
    columns: PropTypes.arrayOf(PropTypes.string.isRequired).isRequired,
    rows: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        fields: PropTypes.arrayOf(PropTypes.string.isRequired).isRequired,
        action: PropTypes.shape({
          label: PropTypes.string.isRequired,
          onClick: PropTypes.func.isRequired,
          variant: PropTypes.oneOf(['danger', 'neutral']).isRequired
        }),
        actionText: PropTypes.string
      }).isRequired
    ).isRequired,

    selection: PropTypes.shape({
      selectedIds: PropTypes.arrayOf(PropTypes.string.isRequired).isRequired,
      onToggleRow: PropTypes.func.isRequired,
      onTogglePage: PropTypes.func.isRequired,
      summary: PropTypes.string,
      bulkActions: PropTypes.arrayOf(
        PropTypes.shape({
          label: PropTypes.string.isRequired,
          variant: PropTypes.oneOf(['danger', 'neutral']).isRequired,
          onClick: PropTypes.func.isRequired
        }).isRequired
      ),
      notice: PropTypes.shape({
        message: PropTypes.string.isRequired,
        action: PropTypes.shape({
          label: PropTypes.string.isRequired,
          onClick: PropTypes.func.isRequired
        })
      })
    }),
    footnote: PropTypes.string,
    emptyLabel: PropTypes.string.isRequired
  }),
  total: PropTypes.shape({
    label: PropTypes.string.isRequired,
    detail: PropTypes.string
  })
};

export default AssignmentAudiencePropTypes;

type LabelsByStatus = Partial<Record<UploadRowStatus, string>>;

export type UploadResultProps = {
  file?: {name?: string; detail?: string};
  summary?: LabelsByStatus;
  keptLabel?: string;
  report?: {label: string; onDownload: () => void};
  removeLabel?: string;
  onRemove?: () => void;
};

export type PopulationOption = {
  name: string;
  value: string;
  selected: boolean;
  count?: string | number;
  all?: boolean;
  locked?: boolean;
  typeTag?: {label: string; type: 'info' | 'advanced'};
};

export type Learner = {
  id: string;
  label: string;
  login: string;
};

export type AssignedLearnersProps = {
  title: string;
  subtitle?: string;
  expanded: boolean;
  toggleLabel: string;
  onToggle: () => void;
  notice?: string;
  filters: Array<{key: string; label: string; selected: boolean}>;
  onFilter: (key: string) => void;
  search: {value: string; placeholder: string; onChange: (value: string) => void};
  pagination: {label: string; onPrevious?: () => void; onNext?: () => void};
  columns: string[];
  rows: Array<{
    id: string;
    fields: string[];
    action?: {label: string; onClick: () => void; variant: 'danger' | 'neutral'};
    actionText?: string;
  }>;

  selection?: {
    selectedIds: string[];
    onToggleRow: (id: string) => void;
    onTogglePage: () => void;
    summary?: string;
    bulkActions?: Array<{label: string; variant: 'danger' | 'neutral'; onClick: () => void}>;
    notice?: {message: string; action?: {label: string; onClick: () => void}};
  };
  footnote?: string;
  emptyLabel: string;
};

export type AssignmentAudienceProps = {
  title: string;
  subtitle?: string;
  disabledExplanation?: string;
  invalidTargets?: Array<{ref: string; label: string; onRemove: () => void}>;
  invalidLabel?: string;
  error?: string;
  disabled?: boolean;
  populations?: {
    title?: string;
    subtitle?: string;
    selectAllLabel?: string;
    unselectAllLabel?: string;
    search?: {placeholder?: string; value?: string; onChange?: (query: string) => void};
    emptyMessages?: {firstMessage?: string; secondMessage?: string};
    options: PopulationOption[];
    onChange: (selected: PopulationOption[]) => void;
  };
  upload?: UploadResultProps & {
    title?: string;
    subtitle?: string;
    templateLink?: {label?: string; href?: string; download?: boolean | string};
    templatePreview?: {header: string; rows?: string[]};
    dropzone?: {
      description?: string;
      browse?: string;
      dropLabel?: string;
      loadingLabel?: string;
    };
    status: 'idle' | 'loading' | 'done' | 'error';
    error?: string;
    onUpload: (file: File) => void;
  };
  individuals?: {
    title?: string;
    placeholder?: string;
    value?: string;
    suggestions?: Learner[];
    selected?: Learner[];
    removeLabel?: string;
    onSearch: (query: string) => void;
    onAdd: (learner: Learner) => void;
    onRemove: (id: string) => void;
  };
  assigned?: AssignedLearnersProps;
  total?: {label: string; detail?: string};
};

export type AssignmentAudiencePropsFixture = {props: AssignmentAudienceProps};
