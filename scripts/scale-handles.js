// debug tooling
// Hooks.on("canvasReady", () => {
//     window.__PIXI_DEVTOOLS__ = { renderer: canvas.app.renderer, stage: canvas.app.stage };
// });

const layersWithHandles = new Set();
const MODULE_NAME = 'scale-handles';
const SCALE_FACTOR_KEY = 'scaleFactor';
const KEYS = Object.freeze({
    AUTOSCALE: 'autoscale',
    SCALE_CANVAS_RULER: 'scaleCanvasRuler',
    AUTOSCALE_CANVAS_RULER: 'autoscaleCanvasRuler',
    SCALE_PLACEABLE_HUD: 'scalePlaceableHUD',
    AUTOSCALE_PLACEABLE_HUD: 'autoscalePlaceableHUD',
    SCALE_WALLS: 'scaleWalls',
    AUTOSCALE_WALLS: 'autoscaleWalls'
});

Hooks.once('ready', () => {
    if (!game.modules.get('lib-wrapper')?.active && game.user.isGM)
        ui.notifications.error(`Module ${MODULE_NAME} requires the 'libWrapper' module. Please install and activate it.`);
});

const settingGet = function (key) {
    return game.settings.get(MODULE_NAME, `${key}-${game.user.name}`);
}

const scaleFactor = function () { return settingGet(SCALE_FACTOR_KEY); }
const scaleMultiply = function (value) { return value * scaleFactor(); }
const scaleDivide = function (value) { return value / scaleFactor(); }
const autoscaleFactor = function () { return 1 / (canvas.scene._viewPosition.scale * canvas.dimensions.uiScale); }
const autoscaleMultiply = function (value) { return value * autoscaleFactor(); }
const autoscaleDivide = function (value) { return value / autoscaleFactor(); }

Hooks.once("setup", () => {
    const SETTINGS = new Map();
    SETTINGS.set(SCALE_FACTOR_KEY, {
        name: game.i18n.localize(`${MODULE_NAME}.${SCALE_FACTOR_KEY}Label`),
        hint: game.i18n.localize(`${MODULE_NAME}.${SCALE_FACTOR_KEY}LabelHint`),
        scope: 'user',
        config: true,
        type: Number,
        default: 1.0,
        range: { min: 0 },
        requiresReload: true
    });
    for (const keyValue of Object.values(KEYS)) {
        SETTINGS.set(keyValue, {
            name: game.i18n.localize(`${MODULE_NAME}.${keyValue}Label`),
            hint: game.i18n.localize(`${MODULE_NAME}.${keyValue}LabelHint`),
            scope: 'user',
            config: true,
            type: Boolean,
            default: true,
            requiresReload: true
        });
    }
    const settingRegister = function (key) {
        game.settings.register(MODULE_NAME, `${key}-${game.user.name}`, SETTINGS.get(key));
    }
    settingRegister(SCALE_FACTOR_KEY);
    settingRegister(KEYS.AUTOSCALE);
    settingRegister(KEYS.SCALE_CANVAS_RULER);
    settingRegister(KEYS.AUTOSCALE_CANVAS_RULER);
    settingRegister(KEYS.SCALE_PLACEABLE_HUD);
    settingRegister(KEYS.AUTOSCALE_PLACEABLE_HUD);

    const autoscaleHandles = settingGet(KEYS.AUTOSCALE);
    const scaleCanvasRuler = settingGet(KEYS.SCALE_CANVAS_RULER);
    const autoscaleCanvasRuler = scaleCanvasRuler && settingGet(KEYS.AUTOSCALE_CANVAS_RULER);
    const scalePlaceableHUD = settingGet(KEYS.SCALE_PLACEABLE_HUD);
    const autoscalePlaceableHUD = scalePlaceableHUD && settingGet(KEYS.AUTOSCALE_PLACEABLE_HUD);

    let scaleWalls = false;
    let autoscaleWalls = false;
    if (game.user.isGM) {
        settingRegister(KEYS.SCALE_WALLS);
        settingRegister(KEYS.AUTOSCALE_WALLS);
        scaleWalls = settingGet(KEYS.SCALE_WALLS);
        autoscaleWalls = scaleWalls && settingGet(KEYS.AUTOSCALE_WALLS);
    }

    const scale_draw = async function (wrapped, style) {
        let newStyle = { ...style, size: scaleMultiply(style.size) };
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
            let newStyle = { ...style, size: autoscaleMultiply(style.size) };
            await scale_draw(wrapped, newStyle);

            // Handles are drawn before they are added as children, so we need to
            // traverse ancestors later.
            setTimeout(recordLayerAncestorName, 500, this);
        };
        libWrapper.register(
            MODULE_NAME,
            `foundry.canvas.containers.ShapeControlsHandle.prototype.draw`,
            autoscale_draw,
            "WRAPPER",
        );
    } else {
        libWrapper.register(
            MODULE_NAME,
            `foundry.canvas.containers.ShapeControlsHandle.prototype.draw`,
            scale_draw,
            "WRAPPER",
        );
    }

    if (scaleWalls) {
        const scale_wall_value = scaleMultiply;
        const autoscale_wall_value = function (value) {
            return scale_wall_value(autoscaleMultiply(value));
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
            let newStyle = { ...style, radius: scaleMultiply(style.radius) };
            return newStyle;
        };
        const scale_getSegmentStyle = function (wrapped, waypoint) {
            const style = wrapped(waypoint);
            let newStyle = { ...style, width: scaleMultiply(style.width) };
            return newStyle;
        };
        const scale_getWaypointLabelContext = function (wrapped, waypoint, state) {
            const context = wrapped(waypoint, state);
            if (context) {
                let newContext = { ...context, uiScale: scaleMultiply(context.uiScale) };
                return newContext;
            }
        };

        if (autoscaleCanvasRuler) {
            const autoscale_getWaypointStyle = function (wrapped, waypoint) {
                const style = scale_getWaypointStyle(wrapped, waypoint);
                let newStyle = { ...style, radius: autoscaleMultiply(style.radius) };
                return newStyle;
            };
            const autoscale_getSegmentStyle = function (wrapped, waypoint) {
                const style = scale_getSegmentStyle(wrapped, waypoint);
                let newStyle = { ...style, width: autoscaleMultiply(style.width) };
                return newStyle;
            };
            const autoscale_getWaypointLabelContext = function (wrapped, waypoint, state) {
                const context = scale_getWaypointLabelContext(wrapped, waypoint, state);
                if (context) {
                    let newContext = { ...context, uiScale: autoscaleMultiply(context.uiScale) };
                    return newContext;
                }
            };
            libWrapper.register(
                MODULE_NAME,
                `foundry.canvas.interaction.Ruler.prototype._getWaypointStyle`,
                autoscale_getWaypointStyle,
                "WRAPPER",
            );
            libWrapper.register(
                MODULE_NAME,
                `foundry.canvas.interaction.Ruler.prototype._getSegmentStyle`,
                autoscale_getSegmentStyle,
                "WRAPPER",
            );
            libWrapper.register(
                MODULE_NAME,
                `foundry.canvas.interaction.Ruler.prototype._getWaypointLabelContext`,
                autoscale_getWaypointLabelContext,
                "WRAPPER",
            );
        } else {
            libWrapper.register(
                MODULE_NAME,
                `foundry.canvas.interaction.Ruler.prototype._getWaypointStyle`,
                scale_getWaypointStyle,
                "WRAPPER",
            );
            libWrapper.register(
                MODULE_NAME,
                `foundry.canvas.interaction.Ruler.prototype._getSegmentStyle`,
                scale_getSegmentStyle,
                "WRAPPER",
            );
            libWrapper.register(
                MODULE_NAME,
                `foundry.canvas.interaction.Ruler.prototype._getWaypointLabelContext`,
                scale_getWaypointLabelContext,
                "WRAPPER",
            );
        }
    }

    if (scalePlaceableHUD) {
        const scale_HUD_updatePosition = function (wrapped, position) {
            position = wrapped(position);
            position.scale = scaleMultiply(position.scale);
            position.width = scaleDivide(position.width);
            position.height = scaleDivide(position.height);
            return position;
        };
        if (autoscalePlaceableHUD) {
            const autoscale_HUD_updatePosition = function (wrapped, position) {
                position = scale_HUD_updatePosition(wrapped, position);
                position.scale = autoscaleMultiply(position.scale);
                position.width = autoscaleDivide(position.width);
                position.height = autoscaleDivide(position.height);
                return position;
            };
            libWrapper.register(
                MODULE_NAME,
                `foundry.applications.hud.BasePlaceableHUD.prototype._updatePosition`,
                autoscale_HUD_updatePosition,
                "WRAPPER",
            );
        } else {
            libWrapper.register(
                MODULE_NAME,
                `foundry.applications.hud.BasePlaceableHUD.prototype._updatePosition`,
                scale_HUD_updatePosition,
                "WRAPPER",
            );
        }
    }

});

Hooks.on("activateCanvasLayer", (layer) => {
    const autoscaleEnabled = settingGet(KEYS.AUTOSCALE) || (game.user.isGM && settingGet(KEYS.SCALE_WALLS) && settingGet(KEYS.AUTOSCALE_WALLS));
    if (autoscaleEnabled && layersWithHandles.has(layer.hookName)) {
        // schedule a redraw
        layer.draw();
    }
});

Hooks.on('renderSettingsConfig', (app, html, options) => {
    const moduleTab = html.querySelector(`.tab[data-tab=${MODULE_NAME}]`);

    // Wrap sections of the settings in boxes
    const keysToWrap = [KEYS.SCALE_CANVAS_RULER, KEYS.SCALE_PLACEABLE_HUD, KEYS.SCALE_WALLS];
    let lastWrapper = null;
    for (let keyToWrap of keysToWrap) {
        const formDivs = moduleTab.querySelectorAll(`div:has(label[for*='${keyToWrap}'])`)
        if (formDivs && formDivs.length >= 1) {
            const wrapper = document.createElement("div");
            wrapper.style = "border-radius: 10px; border: 1px solid; padding: 10px;"
            formDivs[0].parentNode.insertBefore(wrapper, formDivs[0]);
            let index = 0;
            const input0 = formDivs[0].querySelector('input');
            for (let div of formDivs) {
                if (index > 0 && input0) {
                    // Disable the secondary inputs based on the primary input
                    const divInput = div.querySelector('input');
                    // initial state
                    divInput.disabled = !input0.checked;
                    div.style.opacity = input0.checked ? 1 : 0.4;
                    input0.addEventListener("change", () => {
                        // update on 'change'
                        divInput.disabled = !input0.checked;
                        div.style.opacity = input0.checked ? 1 : 0.4;
                    });
                }
                wrapper.appendChild(div);
                index++;
            }
            lastWrapper = wrapper;
        }
    }
    if (lastWrapper) {
        const colophon = document.createElement("div");
        colophon.innerHTML = `If you encounter any issues with this module, please <a href="https://github.com/jarrodlombardo/scale-handles/issues">notify the developer here</a>.`;
        lastWrapper.after(colophon);
    }
});