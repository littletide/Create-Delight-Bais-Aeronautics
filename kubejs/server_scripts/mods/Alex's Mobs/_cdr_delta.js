// priority: 900
// 由 CDR main 自动提取的增量（Alex's Mobs）。每条配方都做存在性守卫，缺物品时静默跳过。
ServerEvents.recipes((event) => {
  const e = event;
  const run = (ids, fn) => {
    if (!ids.every((id) => !id.includes(':') || global.cdrHasItem(id))) return;
    try {
      fn();
    } catch (err) {
      console.warn('[CDR增量跳过] ' + err);
    }
  };
  // [K6] festival_delicacies 未安装：原「艾草驱蚊炖菜」增量配方已清理
  run(
    [
      'createdelightcore:fragment_of_border',
      'alexsmobs:shattered_dimensional_carver',
      'ae2:singularity',
    ],
    () => {
      e.recipes.kubejs
        .shapeless('createdelightcore:fragment_of_border', [
          'alexsmobs:shattered_dimensional_carver',
          'ae2:singularity',
        ])
        .keepIngredient('alexsmobs:shattered_dimensional_carver')
        .id('createdelightcore:fragment_of_border_from_shattered_dimensional_carver');
    }
  );
  run(['alexsmobs:kangaroo_burger', 'someassemblyrequired:burger_bun', 'minecraft:carrot'], () => {
    e.recipes.kubejs
      .shapeless('alexsmobs:kangaroo_burger', [
        'someassemblyrequired:burger_bun',
        '2x #alexsdelight:cooked_kangaroo',
        '#c:salad_ingredients/cabbage',
        'minecraft:carrot',
      ])
      .id('createdelightcore:kangaroo_burger');
  });
});
