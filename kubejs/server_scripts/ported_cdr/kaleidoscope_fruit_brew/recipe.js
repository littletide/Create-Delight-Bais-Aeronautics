// priority: -900
ServerEvents.recipes((event) => {
  const pineappleJuice = 'kaleidoscope_fruit_brew:pineapple_juice';
  const pineappleSlice = 'fruitsdelight:pineapple_slice';
  const durianJuice = 'kaleidoscope_fruit_brew:durian_juice';
  const durianFlesh = 'fruitsdelight:durian_flesh';

  cdAlcoholPressingRecipe(
    event,
    pineappleJuice,
    pineappleSlice,
    125,
    'kaleidoscope_tavern:pressing_tub/pineapple_bucket'
  );
  cdAlcoholPressingRecipe(
    event,
    durianJuice,
    durianFlesh,
    250,
    'kaleidoscope_tavern:pressing_tub/durian_bucket'
  );

  const cgtMods = [
    'creategearsandtavern',
    'kaleidoscope_fruit_brew',
    'fruitsdelight',
    'farmersdelight',
  ];
  if (cgtMods.every((mod) => Platform.isLoaded(mod))) {
    try {
      if (cdFluidExists(pineappleJuice) && cd_item_ok(pineappleSlice))
        event.recipes.create
          .compacting(Fluid.of(pineappleJuice, 1000), '8x ' + pineappleSlice)
          .id('creategearsandtavern:compacting/pineapple_juice_from_pineapple');
      if (cdFluidExists(durianJuice) && cd_item_ok(durianFlesh))
        event.recipes.create
          .compacting(Fluid.of(durianJuice, 1000), '4x ' + durianFlesh)
          .id('creategearsandtavern:compacting/durian_juice_from_durian');
    } catch (e) {
      console.warn('[CDPRCA 3B] fruit brew compacting skipped: ' + e);
    }
  }

  global.CDTavernBarrelBatches.fruitBrew.forEach((drink) => {
    cdAlcoholBarrelBatch(event, drink.item, drink.container, drink.barrel);
  });
});
