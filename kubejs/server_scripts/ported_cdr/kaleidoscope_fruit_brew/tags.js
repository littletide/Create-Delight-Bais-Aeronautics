ServerEvents.tags('item', (event) => {
  (global.CDKaleidoscopeFruitBrewDrinks || []).forEach((drink) => {
    if (!drink.juice || !drink.juice.startsWith('kaleidoscope_fruit_brew:')) return;
    const bucket = drink.juice.replace(/_juice$/, '_bucket');
    if (cdItemExists(bucket)) event.add('quality_food:material_whitelist', bucket);
  });
});

ServerEvents.tags('fluid', (event) => {
  const registry = global.CDServerJavaClasses.$ForgeRegistries.FLUID;
  const rl = global.CDServerJavaClasses.$ResourceLocation;
  const flow = global.CDServerJavaClasses.$FlowingFluid;
  (global.CDKaleidoscopeFruitBrewDrinks || []).forEach((drink) => {
    if (!drink.juice || !drink.juice.startsWith('kaleidoscope_fruit_brew:')) return;
    if (!cdFluidExists(drink.juice)) return;
    const juiceFluids = [drink.juice];
    try {
      const fluid = registry.getValue(rl.tryParse(drink.juice));
      if (flow && fluid instanceof flow) {
        const flowing = registry.getKey(fluid.getFlowing());
        if (flowing) juiceFluids.push(flowing.toString());
      }
    } catch (e) {
      console.warn('[fruit_brew_tags] 查询流动果汁失败 ' + drink.juice + ': ' + e);
    }
    event.add('quality_food_fluids:quality_fluids', juiceFluids);
    event.add('quality_food_fluids:world_quality_fluids', juiceFluids);
  });
});
