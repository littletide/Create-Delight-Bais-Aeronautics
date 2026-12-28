/** @format */

// 无限盘
// 1.21.1 的 ExtendedAE 没有通用 extendedae:infinity_cell + NBT，
// 每种流体由 startup_scripts/mods/ae2/eae/inf_cells.js 注册为 createdelightcore:<ns>_<path>_cell。
const transitionalItem = 'createdelightcore:incomplete_infinity_cell';

ServerEvents.recipes((event) => {
  const { create } = event.recipes;
  global.INFINITE_SOURCE_FLUIDS.forEach((f) => {
    const cellId = 'createdelightcore:' + String(f).replace(':', '_') + '_cell';
    if (!global.itemExists(cellId)) return;
    create
      .sequenced_assembly(
        Item.of(cellId, 1),
        'ae2:cell_component_256k',
        create.filling(transitionalItem, [transitionalItem, Fluid.of(f, 1000)])
      )
      .loops(4096)
      .transitionalItem(transitionalItem)
      .id(`createdelightcore:infinity_cell_${String(f).replace(/[^a-zA-Z0-9_]/g, '_')}`);
  });
});
