const layersWithHandles = new Set();

// debug tooling
// Hooks.on("canvasReady", () => {
//     window.__PIXI_DEVTOOLS__ = { renderer: canvas.app.renderer, stage: canvas.app.stage };
// });

Hooks.once('ready', () => {
    if (!game.modules.get('lib-wrapper')?.active && game.user.isGM)
        ui.notifications.error("Module 'scale-handles' requires the 'libWrapper' module. Please install and activate it.");
});


Hooks.once("setup", () => {
    let scaleFactorSetting = {
        name: game.i18n.localize('scale-handles.scaleFactorLabel'),
        hint: game.i18n.localize('scale-handles.scaleFactorLabelHint'),
        scope: 'user',
        config: true,
        type: Number,
        default: 1.0,
        range: { min: 0 },
        requiresReload: true
    };
    game.settings.register('scale-handles', 'scaleFactor-' + game.user.name, scaleFactorSetting);
    const scaleFactor = game.settings.get('scale-handles', 'scaleFactor-' + game.user.name);

    let autoscaleSetting = {
        name: game.i18n.localize('scale-handles.autoscaleLabel'),
        hint: game.i18n.localize('scale-handles.autoscaleLabelHint'),
        scope: 'user',
        config: true,
        type: Boolean,
        default: true,
        requiresReload: true
    };
    game.settings.register('scale-handles', 'autoscale-' + game.user.name, autoscaleSetting);
    const autoscaleHandles = game.settings.get('scale-handles', 'autoscale-' + game.user.name);

    let scaleCanvasRulerSetting = {
        name: game.i18n.localize('scale-handles.scaleCanvasRulerLabel'),
        hint: game.i18n.localize('scale-handles.scaleCanvasRulerLabelHint'),
        scope: 'user',
        config: true,
        type: Boolean,
        default: true,
        requiresReload: true
    };
    game.settings.register('scale-handles', 'scaleCanvasRuler-' + game.user.name, scaleCanvasRulerSetting);
    const scaleCanvasRuler = game.settings.get('scale-handles', 'scaleCanvasRuler-' + game.user.name);
    let autoscaleCanvasRulerSetting = {
        name: game.i18n.localize('scale-handles.autoscaleCanvasRulerLabel'),
        hint: game.i18n.localize('scale-handles.autoscaleCanvasRulerLabelHint'),
        scope: 'user',
        config: true,
        type: Boolean,
        default: true,
        requiresReload: true
    };
    game.settings.register('scale-handles', 'autoscaleCanvasRuler-' + game.user.name, autoscaleCanvasRulerSetting);
    const autoscaleCanvasRuler = game.settings.get('scale-handles', 'autoscaleCanvasRuler-' + game.user.name);

    let scalePlaceableHUDSetting = {
        name: game.i18n.localize('scale-handles.scalePlaceableHUDLabel'),
        hint: game.i18n.localize('scale-handles.scalePlaceableHUDLabelHint'),
        scope: 'user',
        config: true,
        type: Boolean,
        default: true,
        requiresReload: true
    };
    game.settings.register('scale-handles', 'scalePlaceableHUD-' + game.user.name, scalePlaceableHUDSetting);
    const scalePlaceableHUD = game.settings.get('scale-handles', 'scalePlaceableHUD-' + game.user.name);
    let autoscalePlaceableHUDSetting = {
        name: game.i18n.localize('scale-handles.autoscalePlaceableHUDLabel'),
        hint: game.i18n.localize('scale-handles.autoscalePlaceableHUDLabelHint'),
        scope: 'user',
        config: true,
        type: Boolean,
        default: true,
        requiresReload: true
    };
    game.settings.register('scale-handles', 'autoscalePlaceableHUD-' + game.user.name, autoscalePlaceableHUDSetting);
    const autoscalePlaceableHUD = game.settings.get('scale-handles', 'autoscalePlaceableHUD-' + game.user.name);

    let scaleWalls = false;
    let autoscaleWalls = false;
    if (game.user.isGM) {
        let scaleWallsSetting = {
            name: game.i18n.localize('scale-handles.scaleWallsLabel'),
            hint: game.i18n.localize('scale-handles.scaleWallsLabelHint'),
            scope: 'user',
            config: true,
            type: Boolean,
            default: true,
            requiresReload: true
        };
        game.settings.register('scale-handles', 'scaleWalls-' + game.user.name, scaleWallsSetting);
        scaleWalls = game.settings.get('scale-handles', 'scaleWalls-' + game.user.name);

        let autoscaleWallsSetting = {
            name: game.i18n.localize('scale-handles.autoscaleWallsLabel'),
            hint: game.i18n.localize('scale-handles.autoscaleWallsLabelHint'),
            scope: 'user',
            config: true,
            type: Boolean,
            default: true,
            requiresReload: true
        };
        game.settings.register('scale-handles', 'autoscaleWalls-' + game.user.name, autoscaleWallsSetting);
        autoscaleWalls = game.settings.get('scale-handles', 'autoscaleWalls-' + game.user.name);
    }

    const scale_draw = async function (wrapped, style) {
        let newStyle = { ...style, size: style.size * scaleFactor };
        await wrapped(newStyle);
    };
    if (autoscaleHandles) {
        const findLayerAncestor = function (obj) {
            if (obj.parent) {
                // When the parent has a layers object, we know obj is a layer.
                if (obj.parent.layers) {
                    return obj;
                }
                // Continue up the tree.
                return findLayerAncestor(obj.parent);
            }
            // No ancestor was a layer.
            return null;
        };
        const recordLayerAncestorName = function (obj) {
            const layer = findLayerAncestor(obj);
            if (layer) {
                layersWithHandles.add(layer.hookName);
            }
        };

        const autoscale_draw = async function (wrapped, style) {
            const autoscaleFactor = 1 / (canvas.scene._viewPosition.scale * canvas.dimensions.uiScale);
            let newStyle = { ...style, size: style.size * autoscaleFactor };
            await scale_draw(wrapped, newStyle);

            // Handles are drawn before they are added as children, so we need to
            // traverse ancestors later.
            setTimeout(recordLayerAncestorName, 500, this);
        };
        libWrapper.register(
            "scale-handles",
            `foundry.canvas.containers.ShapeControlsHandle.prototype.draw`,
            autoscale_draw,
            "WRAPPER",
        );
    } else {
        libWrapper.register(
            "scale-handles",
            `foundry.canvas.containers.ShapeControlsHandle.prototype.draw`,
            scale_draw,
            "WRAPPER",
        );
    }

    if (scaleWalls) {
        const scale_wall_value = function (value) {
            return value * scaleFactor;
        };
        const autoscale_wall_value = function (value) {
            const autoscaleFactor = 1 / (canvas.scene._viewPosition.scale * canvas.dimensions.uiScale);
            return scale_wall_value(value * autoscaleFactor);
        };

        layersWithHandles.add('wallsLayer');
        Hooks.on("refreshWall", (wall, flags) => {
            const scaleFunction = autoscaleWalls ? autoscale_wall_value : scale_wall_value;
            if (flags.refreshEndpoints) {
                for (let datum of wall.endpoints._geometry.graphicsData) {
                    if (datum.shape?.radius) {
                        datum.shape.radius = scaleFunction(datum.shape.radius);
                    }
                }
            }
            if (flags.refreshHighlight && wall.highlight) {
                for (let datum of wall.highlight._geometry.graphicsData) {
                    let lineStyle = datum.lineStyle;
                    if (lineStyle?.width) {
                        lineStyle.width = scaleFunction(lineStyle.width);
                    }
                    let shape = datum.shape;
                    if (shape) {
                        if (shape.radius) {
                            shape.radius = scaleFunction(shape.radius);
                        }
                        if (shape.height) {
                            const oldHeight = shape.height;
                            shape.height = scaleFunction(shape.height);
                            shape.y -= (shape.height - oldHeight) / 2;
                        }
                        if (shape.width) {
                            const oldWidth = shape.width;
                            shape.width = scaleFunction(shape.width);
                            shape.x -= (shape.width - oldWidth) / 2;
                        }
                    }
                }
            }
        });
    }

    if (scaleCanvasRuler) {
        const scale_getWaypointStyle = function (wrapped, waypoint) {
            const style = wrapped(waypoint);
            let newStyle = { ...style, radius: style.radius * scaleFactor };
            return newStyle;
        };
        const scale_getSegmentStyle = function (wrapped, waypoint) {
            const style = wrapped(waypoint);
            let newStyle = { ...style, width: style.width * scaleFactor };
            return newStyle;
        };
        const scale_getWaypointLabelContext = function (wrapped, waypoint, state) {
            const context = wrapped(waypoint, state);
            if (context) {
                let newContext = { ...context, uiScale: context.uiScale * scaleFactor };
                return newContext;
            }
        };

        if (autoscaleCanvasRuler) {
            const autoscale_getWaypointStyle = function (wrapped, waypoint) {
                const style = scale_getWaypointStyle(wrapped, waypoint);
                const autoscaleFactor = 1 / (canvas.scene._viewPosition.scale * canvas.dimensions.uiScale);
                let newStyle = { ...style, radius: style.radius * autoscaleFactor };
                return newStyle;
            };
            const autoscale_getSegmentStyle = function (wrapped, waypoint) {
                const style = scale_getSegmentStyle(wrapped, waypoint);
                const autoscaleFactor = 1 / (canvas.scene._viewPosition.scale * canvas.dimensions.uiScale);
                let newStyle = { ...style, width: style.width * autoscaleFactor };
                return newStyle;
            };
            const autoscale_getWaypointLabelContext = function (wrapped, waypoint, state) {
                const context = scale_getWaypointLabelContext(wrapped, waypoint, state);
                if (context) {
                    const autoscaleFactor = 1 / (canvas.scene._viewPosition.scale * canvas.dimensions.uiScale);
                    let newContext = { ...context, uiScale: context.uiScale * autoscaleFactor };
                    return newContext;
                }
            };
            libWrapper.register(
                "scale-handles",
                `foundry.canvas.interaction.Ruler.prototype._getWaypointStyle`,
                autoscale_getWaypointStyle,
                "WRAPPER",
            );
            libWrapper.register(
                "scale-handles",
                `foundry.canvas.interaction.Ruler.prototype._getSegmentStyle`,
                autoscale_getSegmentStyle,
                "WRAPPER",
            );
            libWrapper.register(
                "scale-handles",
                `foundry.canvas.interaction.Ruler.prototype._getWaypointLabelContext`,
                autoscale_getWaypointLabelContext,
                "WRAPPER",
            );
        } else {
            libWrapper.register(
                "scale-handles",
                `foundry.canvas.interaction.Ruler.prototype._getWaypointStyle`,
                scale_getWaypointStyle,
                "WRAPPER",
            );
            libWrapper.register(
                "scale-handles",
                `foundry.canvas.interaction.Ruler.prototype._getSegmentStyle`,
                scale_getSegmentStyle,
                "WRAPPER",
            );
            libWrapper.register(
                "scale-handles",
                `foundry.canvas.interaction.Ruler.prototype._getWaypointLabelContext`,
                scale_getWaypointLabelContext,
                "WRAPPER",
            );
        }
    }

    if (scalePlaceableHUD) {
        const scale_HUD_updatePosition = function (wrapped, position) {
            position = wrapped(position);
            position.scale = position.scale * scaleFactor;
            position.width = position.width / scaleFactor;
            position.height = position.height / scaleFactor;
            return position;
        };
        if (autoscalePlaceableHUD) {
            const autoscale_HUD_updatePosition = function (wrapped, position) {
                position = scale_HUD_updatePosition(wrapped, position);
                const autoscaleFactor = 1 / (canvas.scene._viewPosition.scale * canvas.dimensions.uiScale);
                position.scale = position.scale * autoscaleFactor;
                position.width = position.width / autoscaleFactor;
                position.height = position.height / autoscaleFactor;
                return position;
            };
            libWrapper.register(
                "scale-handles",
                `foundry.applications.hud.BasePlaceableHUD.prototype._updatePosition`,
                autoscale_HUD_updatePosition,
                "WRAPPER",
            );
        } else {
            libWrapper.register(
                "scale-handles",
                `foundry.applications.hud.BasePlaceableHUD.prototype._updatePosition`,
                scale_HUD_updatePosition,
                "WRAPPER",
            );
        }
    }

});

Hooks.on("activateCanvasLayer", (layer) => {
    const autoscale =
        game.settings.get('scale-handles', 'autoscale-' + game.user.name) ||
        (
            game.user.isGM &&
            game.settings.get('scale-handles', 'scaleWalls-' + game.user.name) &&
            game.settings.get('scale-handles', 'autoscaleWalls-' + game.user.name)
        );
    if (autoscale && layersWithHandles.has(layer.hookName)) {
        // schedule a redraw
        layer.draw();
    }
});
