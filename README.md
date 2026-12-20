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
 
![scale-handeles Game Settings screenshot](https://github.com/jarrodlombardo/documentation/blob/main/scale-handles/settings-tab.png?raw=true)

If you see handles that don't scale but should, please [open an issue](https://github.com/jarrodlombardo/scale-handles/issues).
