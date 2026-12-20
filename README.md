# scale-handles

Foundry VTT Module that enables on-canvas UI scaling settings for each user.

## Installation and Setup

Option 1: Install via the usual foundry package manager. <https://foundryvtt.com/packages/scale-handles>

Option 2: Install by pasting the latest released [module.json](https://github.com/jarrodlombardo/scale-handles/releases/latest/download/module.json) in the module installer's `Manifest URL` box.

After installing, remember to enable the module in the world so you can use it.

## Usage

This module provides the following Game Settings for all users:

* **Scale Factor** A constant factor to multiply the handle size by. Less than 1.0 is smaller. Greater then 1.0 is larger. Default is 1.0.
* **Autoscale Handles** Core behavior uses constant size control handles on the canvas (the handles get larger and smaller on your screen as you zoom in and out). Enabling this setting causes **most** handles to scale based on your current zoom each time the control layer is changed. Scale Factor is also applied to handles as part of the Autoscale calculation.
* **Canvas Ruler Scaling** Scale all Canvas Rulers based on Scale Factor.
  * **Autoscale Canvas Rulers** Automatically scale Canvas Rulers every time they refresh. Scale Factor is also applied to handles as part of the Autoscale calculation. This setting is ignored if *Canvas Ruler Scaling* is unchecked.
* **Placeable HUD Scaling** Scale all Placeable HUD UI based on Scale Factor. An example of a Placeable HUD is the HUD that appears around a Token when you right click.
  * **Autoscale Placeable HUD** Automatically scale Placeable HUD UI every time they refresh. Scale Factor is also applied to the HUD as part of the Autoscale calculation. This setting is ignored if *Placeable HUD Scaling* is unchecked.

This module provides the following Game Settings for GM users:

* **Wall Scaling** Scale all Wall endpoint handles based on Scale Factor.
  * **Autoscale Walls** Automatically scale Wall endpoint handles every time they refresh. Scale Factor is also applied to handles as part of the Autoscale calculation. This setting is ignored if *Wall Scaling* is unchecked.
 
![scale-handles Game Settings screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/settings-tab.png?raw=true)

If you see handles that don't scale but should, please [open an issue](https://github.com/jarrodlombardo/scale-handles/issues).

## Autoscaling Examples

| Handles | Core Behavior | Autoscaled | Description |
| ------- | ------------- | ---------- | ----------- |
| Ambient Light Handles | ![light-layer screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/regular/light-layer.png?raw=true) ![light-layer zoomed-out screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/regular/light-layer-zoom-out.png?raw=true) | ![autoscaled light-layer screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/autoscaled/light-layer.png?raw=true) ![autoscaled light-layer zoom-out screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/autoscaled/light-layer-zoom-out.png?raw=true) | While zoom is close, the scaled light handles are roughly the same size as core. <br><br> While zoomed out, the scaled light handles are much bigger than core, making them easy to see and operate.|
| Canvas Ruler Handles and Label | ![ruler screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/regular/ruler.png?raw=true) ![ruler zoomed-out screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/regular/ruler-zoom-out.png?raw=true) | ![autoscaled ruler screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/autoscaled/ruler.png?raw=true) ![autoscaled ruler zoom-out screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/autoscaled/ruler-zoom-out.png?raw=true) | While zoom is close, the scaled ruler is roughly the same size as core. <br><br> While zoomed out, the scaled ruler is much bigger than core, making it easy to see and operate.|
| Token HUD | ![token-hud screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/regular/token-hud.png?raw=true) ![token-hud zoomed-out screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/regular/token-hud-zoom-out.png?raw=true) | ![autoscaled token-hud screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/autoscaled/token-hud.png?raw=true) ![autoscaled token-hud zoom-out screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/autoscaled/token-hud-zoom-out.png?raw=true) | While zoom is close, the token HUD is roughly the same size as core. <br><br> While zoomed out, the scaled token HUD is much bigger than core, making it easy to see and operate.|
| Wall Endpoints | ![wall-layer screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/regular/wall-layer.png?raw=true) ![wall-layer zoomed-out screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/regular/wall-layer-zoom-out.png?raw=true) | ![autoscaled wall-layer screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/autoscaled/wall-layer.png?raw=true) ![autoscaled wall-layer zoom-out screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/autoscaled/wall-layer-zoom-out.png?raw=true) | While zoom is close, the scaled wall endpoints are roughly the same size as core. <br><br> While zoomed out, the scaled wall endpoints are much bigger than core, making them easy to see and operate.|

Screenshots were captured on Foundry VTT v14.371 and system [dnd5e](https://foundryvtt.com/packages/dnd5e/) 6.1.2. Scene background created by [Jarrod Lombardo](https://github.com/jarrodlombardo/) with the free version of [Inkarnate](https://inkarnate.com/). 
