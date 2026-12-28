if (global.hasMod('alexsmobs')) {
  ServerEvents.recipes((event) => {
    remove_recipes_id(event, ['alexsmobs:mosquito_repellent_stew', 'alexsmobs:kangaroo_burger']);
  });
}

// [K6] festival_delicacies 未安装：原「艾草驱蚊炖菜」配方分支已清理
if (global.hasAllMods(['alexsmobs', 'ae2'])) {
  ServerEvents.recipes((event) => {
    event.recipes.kubejs
      .shapeless('createdelightcore:fragment_of_border', [
        'alexsmobs:shattered_dimensional_carver',
        'ae2:singularity',
      ])
      .keepIngredient('alexsmobs:shattered_dimensional_carver')
      .id('createdelightcore:alexsmobs/fragment_of_border_from_shattered_dimensional_carver');
  });
}

// [K6] amfd 未安装：原烤肋骨串替换配方分支（依赖 amfd:singular_cooked_moose_rib）已清理
