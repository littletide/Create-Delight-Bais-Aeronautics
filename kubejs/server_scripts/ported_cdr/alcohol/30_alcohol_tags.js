ServerEvents.tags('fluid', (event) => {
  const registry = global.CDServerJavaClasses.$ForgeRegistries.FLUID;
  const rl = global.CDServerJavaClasses.$ResourceLocation;
  const flow = global.CDServerJavaClasses.$FlowingFluid;
  function addQualityFluid(id) {
    if (!id || !cdFluidExists(id)) return;
    event.add('quality_food_fluids:quality_fluids', id);
    try {
      let fluid = registry.getValue(rl.tryParse(id));
      if (flow && fluid instanceof flow) {
        const flowingId = registry.getKey(fluid.getFlowing());
        if (flowingId) event.add('quality_food_fluids:quality_fluids', flowingId.toString());
      }
    } catch (e) {
      console.warn('[alcohol_tags] 查询流动流体失败 ' + id + ': ' + e);
    }
  }
  (global.CDAlcoholWorts || []).forEach((wort) => addQualityFluid(wort.fluid));
  (global.CDAlcoholDrinks || []).forEach((drink) => {
    if (!Item.exists(drink.item)) return;
    addQualityFluid(drink.fluid);
  });
});

ServerEvents.tags('item', (event) => {
  event.add('createdelightcore:tavern_fermented_drinks', global.CDTavernFermentedDrinks || []);
  if (global.CDVinegar && global.CDVinegar.item) {
    event.add('createdelightcore:tavern_fermented_drinks', global.CDVinegar.item);
    event.add('quality_food:material_whitelist', [
      global.CDVinegar.item,
      'northeast_china_delight:soy_residue',
      '#c:seeds/corn',
      '#c:crops/buckwheat',
    ]);
  }
  event.add('createdelightcore:vinegar_grains', [
    '#c:crops/rice',
    '#c:seeds/corn',
    '#c:crops/buckwheat',
    'ratatouille:wheat_kernels',
  ]);
});
