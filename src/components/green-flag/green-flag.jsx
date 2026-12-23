import classNames from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';

import greenFlagIcon from './icon--green-flag.svg';
import restartIcon from './icon--restart.svg';
import styles from './green-flag.css';

// Scripts that finish sooner than this would only make the icon flicker.
const RESTART_ICON_DELAY = 200;

class GreenFlagComponent extends React.Component {
    constructor (props) {
        super(props);
        this.state = {
            showRestart: false
        };
        this.timeout = null;
    }
    componentDidMount () {
        if (this.props.active) this.scheduleRestartIcon();
    }
    componentDidUpdate (prevProps) {
        if (prevProps.active === this.props.active) return;
        clearTimeout(this.timeout);
        if (this.props.active) this.scheduleRestartIcon();
        // eslint-disable-next-line react/no-did-update-set-state
        else this.setState({showRestart: false});
    }
    componentWillUnmount () {
        clearTimeout(this.timeout);
    }
    scheduleRestartIcon () {
        this.timeout = setTimeout(() => this.setState({showRestart: true}), RESTART_ICON_DELAY);
    }
    render () {
        const {
            active,
            className,
            onClick,
            restartTitle,
            title,
            ...componentProps
        } = this.props;
        const showRestart = active && this.state.showRestart;
        return (
            <img
                className={classNames(
                    className,
                    styles.greenFlag,
                    {
                        [styles.isActive]: active
                    }
                )}
                draggable={false}
                src={showRestart ? restartIcon : greenFlagIcon}
                title={showRestart ? restartTitle : title}
                onClick={onClick}
                // tw: also fire click when opening context menu
                // (right click on all systems and alt+click on chromebooks)
                onContextMenu={onClick}
                {...componentProps}
            />
        );
    }
}
GreenFlagComponent.propTypes = {
    active: PropTypes.bool,
    className: PropTypes.string,
    onClick: PropTypes.func.isRequired,
    restartTitle: PropTypes.string,
    title: PropTypes.string
};
GreenFlagComponent.defaultProps = {
    active: false,
    restartTitle: 'Restart',
    title: 'Go'
};
export default GreenFlagComponent;
