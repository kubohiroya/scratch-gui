import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import VM from 'scratch-vm';

import {getHostIntegration} from '../../addons/hooks.js';
import Box from '../box/box.jsx';
import {STAGE_DISPLAY_SIZES} from '../../lib/layout-constants.js';
import StageHeader from '../../containers/stage-header.jsx';
import Stage from '../../containers/stage.jsx';
import Loader from '../loader/loader.jsx';

import styles from './stage-wrapper.css';

const StagePanel = getHostIntegration()?.StagePanel;

const StageWrapperComponent = function (props) {
    const {
        hostLayout,
        isEmbedded,
        isFullScreen,
        isRtl,
        isRendererSupported,
        loading,
        stageBounds,
        stageSize,
        vm
    } = props;

    const renderStage = (width, floating, inputDocument) => (isRendererSupported ? (
        <Stage
            refreshInputBounds={floating}
            stageInputDocument={inputDocument}
            stageDisplayWidth={width}
            stageSize={stageSize}
            vm={vm}
        />
    ) : null);
    const renderHeader = width => (
        <StageHeader
            hostLayout={hostLayout}
            stageDisplayWidth={width}
            stageSize={stageSize}
            vm={vm}
        />
    );

    return (
        <Box
            className={classNames(
                styles.stageWrapper,
                hostLayout.stageClassName,
                {
                    [styles.embedded]: isEmbedded,
                    [styles.fullScreen]: isFullScreen,
                    [styles.loading]: loading,
                    [styles.offsetControls]: !(isEmbedded || isFullScreen)
                }
            )}
            dir={isRtl ? 'rtl' : 'ltr'}
        >
            {StagePanel && stageBounds && isRendererSupported ? (
                <StagePanel
                    {...stageBounds}
                    isFullScreen={isFullScreen}
                    /* eslint-disable react/jsx-no-bind */
                    render={renderStage}
                    renderHeader={renderHeader}
                    /* eslint-enable react/jsx-no-bind */
                    width={hostLayout.stageDisplayWidth}
                />
            ) : (
                <>
                    <Box className={styles.stageMenuWrapper}>{renderHeader(hostLayout.stageDisplayWidth)}</Box>
                    <Box className={styles.stageCanvasWrapper}>{renderStage(hostLayout.stageDisplayWidth)}</Box>
                </>
            )}
            {loading ? (
                <Loader isFullScreen={isFullScreen} />
            ) : null}
        </Box>
    );
};

StageWrapperComponent.propTypes = {
    hostLayout: PropTypes.shape({stageClassName: PropTypes.string, stageDisplayWidth: PropTypes.number}),
    isEmbedded: PropTypes.bool,
    isFullScreen: PropTypes.bool,
    isRendererSupported: PropTypes.bool.isRequired,
    isRtl: PropTypes.bool.isRequired,
    loading: PropTypes.bool,
    stageBounds: PropTypes.shape({}),
    stageSize: PropTypes.oneOf(Object.keys(STAGE_DISPLAY_SIZES)).isRequired,
    vm: PropTypes.instanceOf(VM).isRequired
};

StageWrapperComponent.defaultProps = {
    hostLayout: {}
};

export default StageWrapperComponent;
