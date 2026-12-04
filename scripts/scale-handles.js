const layersWithHandles = new Set();

// debug tooling
// Hooks.on("canvasReady", () => {
//     window.__PIXI_DEVTOOLS__ = { renderer: canvas.app.renderer, stage: canvas.app.stage };
// });

Hooks.once("setup", () => {
    let scaleFactorSetting = {
        name: game.i18n.localize('scale-handles.scaleFactorLabel'),
        hint: game.i18n.localize('scale-handles.scaleFactorLabelHint'),
        scope: 'user',
        config: true,
        type: Number,
        default: 1.0,
        range: {min: 0},
        requiresReload: true
    }
    let autoscaleSetting = {
        name: game.i18n.localize('scale-handles.autoscaleLabel'),
        hint: game.i18n.localize('scale-handles.autoscaleLabelHint'),
        scope: 'user',
        config: true,
        type: Boolean,
        default: true,
        requiresReload: true
    }
    game.settings.register('scale-handles', 'scaleFactor-'+game.user.name, scaleFactorSetting);
    game.settings.register('scale-handles', 'autoscale-'+game.user.name, autoscaleSetting)

    const Handle = foundry.canvas.containers.ShapeControlsHandle;
    const original_draw = Handle.prototype.draw;

    const scaleFactor = game.settings.get('scale-handles', 'scaleFactor-'+game.user.name);
    const autoscale = game.settings.get('scale-handles', 'autoscale-'+game.user.name)

    const findLayerAncestor = function(obj) {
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
    const recordLayerAncestorName = function(obj) {
        const layer = findLayerAncestor(obj);
        if (layer) {
            layersWithHandles.add(layer.hookName);
        }
    };

    const scale_draw = async function(style) {
        let newStyle = {...style, size: style.size * scaleFactor};
        await original_draw.call(this, newStyle);
    };
    const autoscale_draw = async function(style) {
        const autoscaleFactor = 1 / (canvas.scene._viewPosition.scale * canvas.dimensions.uiScale);
        let newStyle = {...style, size: style.size * autoscaleFactor};
        await scale_draw.call(this, newStyle);

        // Handles are drawn before they are added as children, so we need to
        // traverse ancestors later.
        setTimeout(recordLayerAncestorName, 500, this);
    };

    if (autoscale) {
        Handle.prototype.draw = autoscale_draw;
    } else {
        Handle.prototype.draw = scale_draw;
    }
});

Hooks.on("activateCanvasLayer", (layer) => {
    const autoscale = game.settings.get('scale-handles', 'autoscale-'+game.user.name)
    if (autoscale && layersWithHandles.has(layer.hookName)){
        // schedule a redraw
        layer.draw();
    }
});
