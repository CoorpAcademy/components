// This component is a simpler version of the generic Chip component, in use in CoorpManager.

import React, {useMemo} from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import {
  NovaSolidRemoveAddAddCircle1 as AddIcon,
  NovaSolidStatusCheckCircle2 as SelectedIcon
} from '@coorpacademy/nova-icons';
import Tag from '../tag';
import style from './style.css';

const handleChipKeyDown = onClick => event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    onClick();
  }
};

const Chips = props => {
  const {text, information, tag, selected = false, onClick} = props;

  const handleClick = useMemo(() => () => onClick(), [onClick]);

  return (
    <div
      className={classnames(style.container, selected ? style.selected : style.unselected)}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={handleChipKeyDown(onClick)}
      aria-label={`${text}${tag ? ` ${tag.label}` : ''} ${information}`}
      data-name={text}
    >
      <div className={style.textZone} title={text}>
        {tag ? (
          <span className={style.heading}>
            <span className={style.text}>{text}</span>
            <span className={style.tag}>
              <Tag {...tag} />
            </span>
          </span>
        ) : (
          <span className={style.text}>{text}</span>
        )}
        <span className={style.information}>{information}</span>
      </div>
      {selected ? (
        <SelectedIcon className={style.selectedIconWrapper} />
      ) : (
        <AddIcon className={style.unselectedIconWrapper} />
      )}
    </div>
  );
};

Chips.propTypes = {
  text: PropTypes.string,
  information: PropTypes.string,
  tag: PropTypes.shape(Tag.propTypes),
  selected: PropTypes.bool,
  onClick: PropTypes.func
};

export default Chips;
