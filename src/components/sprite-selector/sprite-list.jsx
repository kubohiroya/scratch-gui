import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import {getHostIntegration} from '../../addons/hooks.js';

import DragConstants from '../../lib/drag-constants';

import Box from '../box/box.jsx';
import SpriteSelectorItem from '../../containers/sprite-selector-item.jsx';
import SortableHOC from '../../lib/sortable-hoc.jsx';
import SortableAsset from '../asset-panel/sortable-asset.jsx';
import ThrottledPropertyHOC from '../../lib/throttled-property-hoc.jsx';

import styles from './sprite-selector.css';

const ThrottledSpriteSelectorItem = ThrottledPropertyHOC('asset', 500)(SpriteSelectorItem);

const SpriteGrid = getHostIntegration()?.SpriteGrid ||
    (({className, children}) => <Box className={className}>{children}</Box>);

const spriteListClasses = getHostIntegration()?.spriteListClasses;

const useSpriteCodeWindows = getHostIntegration()?.useSpriteCodeWindows || (() => null);

const SpriteList = function (props) {
    const codeWindows = useSpriteCodeWindows();
    const {compact, onRenameSprite, renameSpriteLabel, stageTile} = props.hostList;
    // The same function until something it shows changes, so that the sprites do not all render again.
    const renderEditorMenu = React.useCallback(({MenuItem}, rename, id) => ({
        // eslint-disable-next-line react/jsx-no-bind
        open: codeWindows && <MenuItem onClick={() => codeWindows.open(id)}>{codeWindows.openLabel}</MenuItem>,
        rename: rename && renameSpriteLabel ? <MenuItem onClick={rename}>{renameSpriteLabel}</MenuItem> : null
    }), [codeWindows, renameSpriteLabel]);
    const {
        containerRef,
        editingTarget,
        draggingIndex,
        draggingType,
        hoveredTarget,
        onDeleteSprite,
        onDuplicateSprite,
        onExportSprite,
        onSelectSprite,
        onAddSortable,
        onRemoveSortable,
        ordering,
        raised,
        selectedId,
        items
    } = props;

    const isSpriteDrag = draggingType === DragConstants.SPRITE;

    return (
        <Box
            className={classNames(styles.scrollWrapper, spriteListClasses?.scroll,
                compact && spriteListClasses?.compact, {
                    [styles.scrollWrapperDragging]: draggingType === DragConstants.BACKPACK_SPRITE
                })}
            componentRef={containerRef}
        >
            <SpriteGrid
                className={styles.itemsWrapper}
                compact={compact}
                stageTile={stageTile}
            >
                {items.map((sprite, index) => {

                    // If the sprite has just received a block drop, used for green highlight
                    const receivedBlocks = (
                        hoveredTarget.sprite === sprite.id &&
                    sprite.id !== editingTarget &&
                    hoveredTarget.receivedBlocks
                    );

                    // If the sprite is indicating it can receive block dropping, used for blue highlight
                    let isRaised = !receivedBlocks && raised && sprite.id !== editingTarget;

                    // A sprite is also raised if a costume or sound is being dragged.
                    // Note the absence of the self-sharing check: a sprite can share assets with itself.
                    // This is a quirk of 2.0, but seems worth leaving possible, it
                    // allows quick (albeit unusual) duplication of assets.
                    isRaised = isRaised || [
                        DragConstants.COSTUME,
                        DragConstants.SOUND,
                        DragConstants.BACKPACK_COSTUME,
                        DragConstants.BACKPACK_SOUND,
                        DragConstants.BACKPACK_CODE].includes(draggingType);

                    return (
                        <SortableAsset
                            className={classNames(styles.spriteWrapper, {
                                [styles.placeholder]: isSpriteDrag && index === draggingIndex})}
                            index={isSpriteDrag ? ordering.indexOf(index) : index}
                            key={sprite.name}
                            onAddSortable={onAddSortable}
                            onRemoveSortable={onRemoveSortable}
                        >
                            <ThrottledSpriteSelectorItem
                                asset={sprite.costume && sprite.costume.asset}
                                className={classNames(styles.sprite, {
                                    [styles.raised]: isRaised,
                                    [styles.receivedBlocks]: receivedBlocks
                                })}
                                dragPayload={sprite.id}
                                dragType={DragConstants.SPRITE}
                                id={sprite.id}
                                index={index}
                                key={sprite.id}
                                name={sprite.name}
                                selected={sprite.id === (codeWindows ? codeWindows.selectedId : selectedId)}
                                onClick={codeWindows?.select || onSelectSprite}
                                renderEditorMenu={codeWindows || renameSpriteLabel ? renderEditorMenu : null}
                                onDeleteButtonClick={onDeleteSprite}
                                onDuplicateButtonClick={onDuplicateSprite}
                                onExportButtonClick={onExportSprite}
                                onRenameButtonClick={onRenameSprite}
                            />
                        </SortableAsset>
                    );
                })}
            </SpriteGrid>
        </Box>
    );
};

SpriteList.propTypes = {
    containerRef: PropTypes.func,
    draggingIndex: PropTypes.number,
    draggingType: PropTypes.oneOf(Object.keys(DragConstants)),
    editingTarget: PropTypes.string,
    hostList: PropTypes.shape({
        compact: PropTypes.bool,
        onRenameSprite: PropTypes.func,
        renameSpriteLabel: PropTypes.string,
        stageTile: PropTypes.node
    }).isRequired,
    hoveredTarget: PropTypes.shape({
        hoveredSprite: PropTypes.string,
        receivedBlocks: PropTypes.bool,
        sprite: PropTypes.string
    }),
    items: PropTypes.arrayOf(PropTypes.shape({
        costume: PropTypes.shape({
            url: PropTypes.string,
            name: PropTypes.string.isRequired,
            bitmapResolution: PropTypes.number.isRequired,
            rotationCenterX: PropTypes.number.isRequired,
            rotationCenterY: PropTypes.number.isRequired
        }),
        name: PropTypes.any, // modified by folders addon
        order: PropTypes.number.isRequired
    })),
    onAddSortable: PropTypes.func,
    onDeleteSprite: PropTypes.func,
    onDuplicateSprite: PropTypes.func,
    onExportSprite: PropTypes.func,
    onRemoveSortable: PropTypes.func,
    onSelectSprite: PropTypes.func,
    ordering: PropTypes.arrayOf(PropTypes.number),
    raised: PropTypes.bool,
    selectedId: PropTypes.string
};

export default SortableHOC(SpriteList);
