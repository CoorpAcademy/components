import React, {useCallback, useMemo} from 'react';
import uniqueId from 'lodash/fp/uniqueId';
import SearchAndChipsResults from '../search-and-chips-results';
import Banner from '../../molecule/banner';
import InputFileDraggable from '../../atom/input-file-draggable';
import Autocomplete from '../../atom/autocomplete';
import Title from '../../atom/title';
import ButtonLink from '../../atom/button-link';
import Search from '../../atom/input-search';
import Table, {ACTION_LOOKS} from '../../molecule/table';
import Chip from '../../atom/chip';
import Provider, {GetTranslateFromContext} from '../../atom/provider';
import {WebContextValues} from '../../atom/provider/web-context';
import UploadResult from './upload-result';
import AssignmentAudiencePropTypes, {AssignmentAudienceProps, Learner} from './types';
import style from './style.css';

// ButtonLink is full width by default: in the Title row it would squeeze the title column.
const FIT_CONTENT = {width: 'fit-content'};

// csv, xls and xlsx, as the types FilesPropType knows
const ACCEPTED_FILES = [
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
].join(',');

type BlockProps = {
  name: string;
  title?: string;
  subtitle?: string;
  // The Title's right-hand ButtonLink
  button?: Record<string, unknown>;
  children?: React.ReactNode;
};

const Block = ({name, title, subtitle, button, children}: BlockProps) => (
  <section data-name={name} className={style.block}>
    {title ? (
      <div className={style.blockHead}>
        <Title
          type="form-group"
          titleSize="medium"
          title={title}
          subtitle={subtitle}
          button={button}
          headingLevel={3}
        />
      </div>
    ) : null}
    {children}
  </section>
);

// A sample of the file to upload: its one column, a header and two example logins.
const TemplatePreview = ({header, rows = []}: {header: string; rows?: string[]}) => (
  <div className={style.templatePreview} data-name="upload-template-preview">
    <div className={style.templateHeader}>{header}</div>
    <ul className={style.templateRows}>
      {rows.map(row => (
        <li key={row}>{row}</li>
      ))}
    </ul>
  </div>
);

// A removable chip says what a click does, e.g. « Remove Camille Durand »; no label, its text.
const chipLabel = (removeLabel: string | undefined, name: string) =>
  removeLabel ? `${removeLabel} ${name}` : undefined;

const AssignmentAudience = (
  {
    title,
    subtitle,
    disabledExplanation,
    invalidTargets,
    invalidLabel,
    error,
    disabled = false,
    populations,
    upload,
    individuals,
    total,
    assigned
  }: AssignmentAudienceProps,
  context: WebContextValues
) => {
  const translate = GetTranslateFromContext(context);

  const selection = assigned?.selection;
  const selectedIds = new Set(selection?.selectedIds);
  const selectableRows = assigned?.rows.filter(row => row.action) || [];
  const pageSelected =
    selectableRows.length > 0 && selectableRows.every(row => selectedIds.has(row.id));
  const pageDisabled = disabled || selectableRows.length === 0;

  const handleSelectionAction = useCallback(
    (onClick: () => void) => () => {
      if (!disabled) onClick();
    },
    [disabled]
  );

  const populationOptions = populations?.options || [];
  const isSelected = (option: typeof populationOptions[number]) => option.selected || option.locked;
  const allSelected = populationOptions.some(option => option.all && isSelected(option));
  const sourcesDisabled = disabled || allSelected;
  const showExplanation = allSelected && Boolean(disabledExplanation);
  const loading = upload?.status === 'loading';
  const populationQuery = (populations?.search?.value || '').toLowerCase();
  const listedOptions = populationOptions.filter(option =>
    option.name.toLowerCase().includes(populationQuery)
  );
  const listedSelected = listedOptions.length > 0 && listedOptions.every(isSelected);
  const emitSelection = (
    select: (option: typeof populationOptions[number]) => boolean | undefined
  ) => {
    if (!disabled)
      populations?.onChange(
        populationOptions.filter(select).map(option => ({...option, selected: true}))
      );
  };
  const handlePopulationToggle = (value: string) => () => {
    const target = populationOptions.find(option => option.value === value);
    if (!target || target.locked) return;
    emitSelection(option => (option.value === value ? !isSelected(option) : isSelected(option)));
  };
  const handleBulkSelection = () => {
    if (listedOptions.length === 0) return;
    emitSelection(
      option =>
        option.locked || (listedOptions.includes(option) ? !listedSelected : isSelected(option))
    );
  };
  const handlePopulationSearch = (value: string) => {
    if (!disabled) populations?.search?.onChange?.(value);
  };
  const onUpload = upload?.onUpload;
  const onRemoveFile = upload?.onRemove;
  const value = individuals?.value || '';
  const suggestions = individuals?.suggestions;
  const selected = individuals?.selected;
  const onSearch = individuals?.onSearch;
  const onAdd = individuals?.onAdd;
  const onRemove = individuals?.onRemove;
  const explanationId = useMemo(() => uniqueId('assignment-audience-explanation-'), []);
  // The native input receives both a browse and a drop, and fires change for each.
  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files && event.target.files[0];
      if (sourcesDisabled || loading || !file) return;
      onUpload?.(file);
    },
    [sourcesDisabled, loading, onUpload]
  );

  // The loader's cross cancels the check: the file is dropped, as with Remove.
  const handleCancelCheck = useCallback(() => {
    if (!sourcesDisabled) onRemoveFile?.();
  }, [sourcesDisabled, onRemoveFile]);

  const availableSuggestions = useMemo(
    () =>
      sourcesDisabled
        ? []
        : (suggestions || []).filter(
            suggestion => !selected?.some(learner => learner.id === suggestion.id)
          ),
    [sourcesDisabled, suggestions, selected]
  );
  const handleSearch = useCallback(
    ({value: query, reason}: {value: string; reason: string}) =>
      !sourcesDisabled && reason === 'input-changed' && onSearch?.(query),
    [sourcesDisabled, onSearch]
  );
  const handleAdd = useCallback(
    ({suggestion}: {suggestion: {value: string}}) => {
      const learner = availableSuggestions.find(item => item.id === suggestion.value);
      if (!sourcesDisabled && learner) onAdd?.(learner);
    },
    [sourcesDisabled, availableSuggestions, onAdd]
  );
  const handleRemove = useCallback(
    (id: string) => () => {
      if (!sourcesDisabled) onRemove?.(id);
    },
    [sourcesDisabled, onRemove]
  );

  // Toggle, filters and pager sit in a <fieldset disabled> when `disabled`: the browser never
  // fires their clicks, so they need no guard. The search input still emits input events.
  const handleAssignedToggle = useCallback(() => assigned?.onToggle(), [assigned]);
  const handleAssignedFilter = useCallback(
    (key: string) => () => assigned?.onFilter(key),
    [assigned]
  );
  const handleAssignedSearch = useCallback(
    (query: string) => {
      if (!disabled) assigned?.search.onChange(query);
    },
    [disabled, assigned]
  );
  const handleAssignedPrevious = useCallback(() => assigned?.pagination.onPrevious?.(), [assigned]);
  const handleAssignedNext = useCallback(() => assigned?.pagination.onNext?.(), [assigned]);

  return (
    <section className={style.container} data-name="assignment-audience" aria-label={title}>
      <Title
        type="form-group"
        titleSize="xl-strong"
        title={title}
        subtitle={subtitle}
        headingLevel={2}
      />
      {error ? (
        <p role="alert" className={style.fieldError}>
          {error}
        </p>
      ) : null}
      {invalidTargets?.length ? (
        <fieldset disabled={disabled} className={style.sources} data-name="invalid-targets">
          {invalidTargets.map(target => (
            <div key={target.ref} data-target-ref={target.ref}>
              <Banner
                type="error"
                message={invalidLabel ? `${target.label}: ${invalidLabel}` : target.label}
                cta={[
                  {
                    type: 'button',
                    label: 'Remove',
                    action: () => {
                      if (!disabled) target.onRemove();
                    }
                  }
                ]}
              />
            </div>
          ))}
        </fieldset>
      ) : null}

      {populations ? (
        <fieldset disabled={disabled} className={style.sources}>
          <Block name="populations" title={populations.title} subtitle={populations.subtitle}>
            <SearchAndChipsResults
              resultsMaxHeight={236}
              results-aria-label={populations.title}
              emptyMessages={populations.emptyMessages}
              results={listedOptions.map(option => ({
                ...(option.typeTag && {
                  tag: {
                    ...option.typeTag,
                    customStyle: {
                      color: option.typeTag.type === 'advanced' ? '#2B00A3' : '#0042AD',
                      backgroundColor:
                        option.typeTag.type === 'advanced'
                          ? 'rgba(115, 64, 255, 0.15)'
                          : 'rgba(0, 97, 255, 0.15)'
                    }
                  }
                }),
                text: option.name,
                information:
                  option.count === undefined || option.count === null ? '' : String(option.count),
                selected: Boolean(isSelected(option)),
                onClick: handlePopulationToggle(option.value)
              }))}
              selectAllButton={
                populationOptions.length >= 2
                  ? {
                      label: listedSelected
                        ? populations.unselectAllLabel
                        : populations.selectAllLabel,
                      icon: listedSelected ? 'close' : 'add',
                      disabled: disabled || listedOptions.length === 0,
                      onClick: handleBulkSelection
                    }
                  : undefined
              }
              search={
                populationOptions.length >= 2 && populations.search
                  ? {
                      placeholder: populations.search.placeholder || '',
                      value: populations.search.value || '',
                      disabled,
                      onChange: handlePopulationSearch,
                      onClear: () => handlePopulationSearch('')
                    }
                  : undefined
              }
            />
            {showExplanation ? (
              <p id={explanationId} className={style.explanation}>
                {disabledExplanation}
              </p>
            ) : null}
          </Block>
        </fieldset>
      ) : null}

      {upload || individuals ? (
        <fieldset
          disabled={sourcesDisabled}
          aria-describedby={showExplanation ? explanationId : undefined}
          className={style.sources}
          data-name="audience-sources"
        >
          {upload ? (
            <Block
              name="upload"
              title={upload.title}
              subtitle={upload.subtitle}
              button={
                upload.templateLink
                  ? {
                      type: 'text',
                      label: upload.templateLink.label,
                      link: sourcesDisabled
                        ? undefined
                        : {
                            href: upload.templateLink.href,
                            download: upload.templateLink.download ?? true
                          },
                      disabled: sourcesDisabled,
                      'data-name': 'upload-template-link',
                      customStyle: FIT_CONTENT
                    }
                  : undefined
              }
            >
              <div className={style.upload}>
                {upload.templatePreview ? <TemplatePreview {...upload.templatePreview} /> : null}
                <div
                  className={upload.status === 'done' ? style.uploadMain : style.dropzone}
                  aria-busy={loading}
                  aria-live="polite"
                  data-name="upload-dropzone"
                >
                  {upload.status === 'done' ? (
                    <UploadResult
                      {...upload}
                      onRemove={upload.onRemove ? handleCancelCheck : undefined}
                      report={
                        upload.report
                          ? {
                              ...upload.report,
                              onDownload: () => {
                                if (!sourcesDisabled) upload.report?.onDownload();
                              }
                            }
                          : undefined
                      }
                    />
                  ) : (
                    <InputFileDraggable
                      name="assignment-audience-file"
                      filesTypes={ACCEPTED_FILES}
                      description={upload.dropzone?.description}
                      uploadLabel={upload.dropzone?.browse}
                      errorButtonLabel={upload.dropzone?.browse}
                      dragAndDropLabel={upload.dropzone?.dropLabel}
                      loadingLabel={upload.dropzone?.loadingLabel}
                      loading={loading}
                      disabled={sourcesDisabled}
                      error={upload.status === 'error' ? upload.error : ''}
                      onChange={handleFileChange}
                      onReset={handleCancelCheck}
                    />
                  )}
                </div>
              </div>
            </Block>
          ) : null}
          {individuals ? (
            <Block name="individuals" title={individuals.title}>
              <Autocomplete
                title={individuals.placeholder}
                theme="coorpmanager"
                value={value}
                suggestions={availableSuggestions.map(learner => ({
                  name: `${learner.label} · ${learner.login}`,
                  value: learner.id
                }))}
                onFetch={handleSearch}
                onSuggestionSelected={handleAdd}
                focusInputOnSuggestionClick
              />
              {(selected?.length || 0) > 0 ? (
                <div className={style.chips}>
                  {selected?.map((learner: Learner) => (
                    <Chip
                      key={learner.id}
                      text={learner.label}
                      subText={learner.login}
                      selected
                      customIcon={sourcesDisabled ? 'none' : 'times'}
                      ariaLabel={
                        sourcesDisabled
                          ? undefined
                          : chipLabel(individuals.removeLabel, learner.label)
                      }
                      onClick={sourcesDisabled ? undefined : handleRemove(learner.id)}
                    />
                  ))}
                </div>
              ) : null}
            </Block>
          ) : null}
        </fieldset>
      ) : null}
      {total ? (
        <div className={style.total} data-name="estimated-audience" aria-live="polite">
          <span className={style.totalLabel}>{total.label}</span>
          {total.detail ? <span className={style.muted}>{total.detail}</span> : null}
        </div>
      ) : null}
      {assigned ? (
        <div className={style.assignedCard} data-name="assigned-learners">
          {assigned.notice ? (
            <div role="status">
              <Banner type="info" message={assigned.notice} />
            </div>
          ) : null}
          <fieldset disabled={disabled} className={style.assignedControls}>
            <Block
              name="assigned-header"
              title={assigned.title}
              subtitle={assigned.subtitle}
              button={{
                label: assigned.toggleLabel,
                type: 'secondary',
                className: style.assignedButton,
                disabled,
                onClick: handleAssignedToggle
              }}
            />
            {assigned.expanded ? (
              <>
                <div className={style.assignedFilters}>
                  {assigned.filters.map(filter => (
                    <button
                      key={filter.key}
                      type="button"
                      aria-pressed={filter.selected}
                      className={
                        filter.selected ? style.assignedFilterSelected : style.assignedFilter
                      }
                      disabled={disabled}
                      onClick={handleAssignedFilter(filter.key)}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
                <div className={style.assignedToolbar}>
                  <div className={style.assignedSearch}>
                    <Search
                      value={assigned.search.value}
                      placeholder={assigned.search.placeholder}
                      onChange={handleAssignedSearch}
                    />
                  </div>
                  <div className={style.assignedPagination}>
                    <span>{assigned.pagination.label}</span>
                    <ButtonLink
                      label="‹"
                      type="secondary"
                      className={style.assignedButton}
                      disabled={disabled || !assigned.pagination.onPrevious}
                      onClick={handleAssignedPrevious}
                    />
                    <ButtonLink
                      label="›"
                      type="secondary"
                      className={style.assignedButton}
                      disabled={disabled || !assigned.pagination.onNext}
                      onClick={handleAssignedNext}
                    />
                  </div>
                </div>

                {selection?.bulkActions?.length ? (
                  <div className={style.assignedSelectionBar} data-name="assigned-selection-bar">
                    {selection.summary ? <span>{selection.summary}</span> : null}
                    {selection.bulkActions.map((action, index) => {
                      const {className, color, icon} = ACTION_LOOKS[action.variant];
                      return (
                        <ButtonLink
                          key={index}
                          type="text"
                          label={action.label}
                          content={<span>{action.label}</span>}
                          className={className}
                          disabled={disabled}
                          onClick={handleSelectionAction(action.onClick)}
                          icon={{
                            position: 'left',
                            faIcon: {name: icon, size: 14, color}
                          }}
                        />
                      );
                    })}
                  </div>
                ) : null}

                {selection?.notice ? (
                  <div
                    className={style.assignedSelectionNotice}
                    data-name="assigned-selection-notice"
                  >
                    <span>{selection.notice.message}</span>
                    {selection.notice.action ? (
                      <ButtonLink
                        type="text"
                        label={selection.notice.action.label}
                        content={<span>{selection.notice.action.label}</span>}
                        className={style.assignedButton}
                        customStyle={FIT_CONTENT}
                        disabled={disabled}
                        onClick={handleSelectionAction(selection.notice.action.onClick)}
                      />
                    ) : null}
                  </div>
                ) : null}
                {assigned.rows.length > 0 ? (
                  <div className={style.assignedTable}>
                    <Table
                      editable={false}
                      selectAll={
                        selection
                          ? {
                              checked: pageSelected,
                              disabled: pageDisabled,
                              ariaLabel: translate('Select all learners on this page'),
                              onChange: () => {
                                if (!pageDisabled) selection.onTogglePage();
                              }
                            }
                          : undefined
                      }
                      columns={[
                        ...assigned.columns.map(column => ({
                          title: column
                        })),
                        {title: ''}
                      ]}
                      rows={assigned.rows.map(row => ({
                        id: row.id,
                        select: selection
                          ? {
                              checked: Boolean(row.action) && selectedIds.has(row.id),
                              disabled: disabled || !row.action,
                              ariaLabel: row.fields[0] || row.id,
                              onChange: () => {
                                if (!disabled && row.action) selection.onToggleRow(row.id);
                              }
                            }
                          : undefined,
                        fields: [
                          ...row.fields,
                          row.action
                            ? {
                                // A row shows its state next to the action it allows, in every filter.
                                text: row.actionText,
                                action: {
                                  ...row.action,
                                  onClick: () => {
                                    if (!disabled) row.action?.onClick();
                                  }
                                }
                              }
                            : {text: row.actionText ?? ''}
                        ]
                      }))}
                    />
                  </div>
                ) : (
                  <p className={style.muted}>{assigned.emptyLabel}</p>
                )}
                {assigned.footnote ? (
                  <p className={style.assignedFootnote}>{assigned.footnote}</p>
                ) : null}
              </>
            ) : null}
          </fieldset>
        </div>
      ) : null}
    </section>
  );
};

AssignmentAudience.propTypes = AssignmentAudiencePropTypes;

AssignmentAudience.contextTypes = {
  translate: Provider.childContextTypes.translate
};

export default AssignmentAudience;
