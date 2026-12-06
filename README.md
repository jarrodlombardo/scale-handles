# scale-handles

Foundry VTT Module that configures shape handle scaling for each player.

## Installation and Setup

Option 1: Install via the usual foundry package manager. <https://foundryvtt.com/packages/scale-handles>

Option 2: Install by pasting the latest released [module.json](https://github.com/jarrodlombardo/scale-handles/releases/latest/download/module.json) in the module installer's `Manifest URL` box.

After installing, remember to enable the module in the world so you can use it.

## Usage

This module provides the following Game Settings for all users:

* **Scale Factor** A constant factor to multiply the handle size by. Less than 1.0 is smaller. Greater then 1.0 is larger. Default is 1.0.
* **Enable Autoscaling** Core behavior uses constant size control handles on the canvas (the handles get larger and smaller on your screen as you zoom in and out). Enabling this setting causes handles to scale based on your current zoom each time the control layer is changed. Scale Factor is applied to handles after Autoscaling is calculated.

This module provides the following Game Settings for GM users:

* **Enable Wall Scaling** Scale all Wall endpoint handles based on Scale Factor.
* **Enable Wall Autoscaling** Automatically scale Wall endpoint handles every time they refresh. Scale Factor is also applied to handles after Autoscaling is calculated. This setting is ignored if *Enable Wall Scaling* is unchecked.

The handles on Tiles, selected Regions, Ambient Lights, and Wall enpoints are currently known to scale.
