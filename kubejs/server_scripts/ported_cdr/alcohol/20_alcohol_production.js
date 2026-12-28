// priority: -900
// 在各模组替换配方之后迁移生产；装排液等物流仍由 recipes.js 统一补齐。
ServerEvents.recipes((event) => {
  try {
    if (cd_item_ok('ratatouille:wheat_kernels') && cd_item_ok('createdelightcore:corn_flour'))
      event.recipes.create
        .mixing(Fluid.of('createdelightcore:grain_wort', 1000), [
          Fluid.water(1000),
          '2x ratatouille:wheat_kernels',
          '2x createdelightcore:corn_flour',
        ])
        .heated()
        .id('createdelightcore:alcohol_preparation/grain_wort');
  } catch (e) {
    console.warn('[CDPRCA 3B] grain_wort mixing skipped: ' + e);
  }
  if (global.CDYoukaiDrinks.length || global.CDWorldLiquorDrinks.length) {
    try {
      if (cdFluidExists('createdelightcore:yeast') && cd_item_ok('farmersdelight:rice'))
        event.recipes.create
          .mixing(Fluid.of('createdelightcore:rice_wort', 1000), [
            Fluid.water(750),
            Fluid.of('createdelightcore:yeast', 250),
            '4x farmersdelight:rice',
          ])
          .id('createdelightcore:alcohol_preparation/rice_wort');
    } catch (e) {
      console.warn('[CDPRCA 3B] rice_wort mixing skipped: ' + e);
    }
  }

  remove_recipes_id(event, [
    'farmersdelight:cooking/apple_cider',
    'farmersrespite:brewing/apple_cider_from_water',
    'ends_delight:food/chorus_fruit_wine',
    'dungeonsdelight:monster_cooking/misc/ghastly_spirits',
  ]);

  global.CDTavernBarrelBatches.external.forEach((drink) => {
    cdAlcoholBarrelBatch(event, drink.item, drink.container, drink.barrel);
  });

  const magicDrinks = ['amethyst_tequila', 'catacombs_wine', 'ice_venom_wine'];
  magicDrinks.forEach((drink) => {
    if (!cdFluidExists('createdelightcore:' + drink + '_wort')) return;
    // 保留原生炼药配方结构和条件，只把成品液改为酒醪（1.21.1 新流体 JSON 为 {id,amount}）。
    try {
      event.forEachRecipe({ id: 'farmers_spell:alchemist_cauldron/' + drink }, (recipe) => {
        const results = recipe.json.getAsJsonArray('results');
        if (!results || results.size() === 0) return;
        const first = results.get(0).getAsJsonObject();
        if (first.has('fluid') && first.get('fluid').isJsonObject()) {
          first.getAsJsonObject('fluid').addProperty('id', 'createdelightcore:' + drink + '_wort');
        } else {
          first.addProperty('FluidName', 'createdelightcore:' + drink + '_wort');
        }
        recipe.save();
      });
    } catch (e) {
      console.warn('[CDPRCA 3B] wort replace skipped for ' + drink + ': ' + e);
    }
  });

  // CDC 仅对此配方检查并消耗每个食材槽的四份材料，空桶走独立容器槽。
  try {
    if (
      cdFluidExists('createdelightcore:ghastly_spirits_wort') &&
      cdItemExists('createdelightcore:ghastly_spirits_wort_bucket')
    ) {
      event.recipes.dungeonsdelight
        .monster_cooking(
          'createdelightcore:ghastly_spirits_wort_bucket',
          [
            '#dungeonsdelight:raw_ghast',
            '#dungeonsdelight:raw_ghast',
            'minecraft:ghast_tear',
            'minecraft:glistering_melon_slice',
            'minecraft:sugar',
            'minecraft:soul_sand',
          ],
          80,
          1.0,
          'misc',
          'minecraft:bucket'
        )
        .id('createdelightcore:alcohol_preparation/ghastly_spirits');
    }
  } catch (e) {
    console.warn('[CDPRCA 3B] ghastly_spirits monster_cooking skipped: ' + e);
  }
});
