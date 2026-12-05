'use strict';
/* Server-side catalogue. Prices are in euro cents BEFORE the sale discount.
   The browser only ever sends an id, a size and a quantity, never a price.
   Keep this in step with the PRODUCTS list in the website. */
const CATALOG = {
  'star-piece': { name: 'Star fidget', cents: 1000 },
  'collapsible-katana': { name: 'Collapsible katana', cents: 800 },
  'movable-skeleton-hand': { name: 'Movable skeleton hand', cents: 600 },
  'mystery-maze-box': { name: 'Mystery maze box', cents: 500, sizes: { large: { label: 'Large', cents: 500 }, small: { label: 'Small', cents: 300 } } },
  'flexible-shark-fidget': { name: 'Flexible shark fidget', cents: 500 },
  '3d-crystal-ps5-controller-stand': { name: '3D crystal PS5 controller stand', cents: 500 },
  'red-3d-printed-ps5-controller-stand': { name: 'Red 3D printed PS5 controller stand', cents: 500 },
  'articulated-dragon-fidget': { name: 'Articulated dragon fidget', cents: 300, nosale: true },
  'christmas-tree-spiral-fidget': { name: 'Christmas tree spiral fidget', cents: 100 },
  'lizard-print': { name: 'Lizard fidget print', cents: 100 },
  'rainbow-benchy': { name: 'Rainbow benchy', cents: 100 },
  'rocktopus-print': { name: 'Rocktopus print', cents: 150 },
  '50-miniature-toilets': { name: '50 miniature toilets', cents: 150 },
  'phone-stand': { name: 'Phone stand', cents: 150 },
  'christmas-tree-fidget-spinner': { name: 'Christmas tree fidget spinner', cents: 50, nosale: true },
  'gear-cube': { name: 'Gear cube', cents: 300 },
  '7-worry-stones': { name: '7 worry stones', cents: 150 },
  'lego-speed-champions-wall-mount': { name: 'LEGO speed champions wall mount', cents: 50, nosale: true },
  'tomato-twist-fidget': { name: 'Tomato twist fidget', cents: 450 },
  'grabber-fidget': { name: 'Grabber fidget', cents: 450 },
  'lego-speed-champions-stand-print': { name: 'LEGO speed champions stand print', cents: 400 },
  /* Secret vault prints keep their full price, no sale */
  'gubby-figure': { name: 'Gubby figure', cents: 10, secret: true },
  'doberman-pooper-toothpaste': { name: 'Doberman pooper toothpaste', cents: 120, secret: true },
  'rock-pigeon': { name: 'Rock pigeon', cents: 400, secret: true }
};
module.exports = CATALOG;
