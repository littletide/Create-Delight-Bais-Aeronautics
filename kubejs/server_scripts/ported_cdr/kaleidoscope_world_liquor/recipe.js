// priority: -900
// 移植自 CDR server_scripts/Kaleidoscope World Liquor/recipe.js（1.21.1 适配：命名空间归一 + 存在性守卫）
ServerEvents.recipes((event) => {
  const worldLiquor = 'kaleidoscope_world_liquor:';
  remove_recipes_id(event, [
    worldLiquor + 'barrel/dassai',
    worldLiquor + 'barrel/maotai',
    worldLiquor + 'barrel/cool_tea',
    worldLiquor + 'barrel/sour_plum',
    worldLiquor + 'barrel/ice_tea',
    worldLiquor + 'cola',
    worldLiquor + 'tonic_water',
  ]);
  if (!global.CDWorldLiquorDrinks || !global.CDWorldLiquorDrinks.length) return;
  (global.CDTavernBarrelBatches.worldLiquor || []).forEach((drink) => {
    cdAlcoholBarrelBatch(event, drink.item, drink.container, drink.barrel);
  });

  const blackTea = 'farmersrespite:black_tea';
  const iceCube = 'youkaishomecoming:ice_cube';
  const drinkRecipes = [
    { item: 'smc:ice_tea', base: blackTea, ingredients: ['fruitsdelight:lemon_slice', iceCube] },
    {
      item: worldLiquor + 'cool_tea',
      base: blackTea,
      ingredients: ['neapolitan:mint_leaves', iceCube],
    },
    {
      item: worldLiquor + 'sour_plum',
      base: 'kaleidoscope_fruit_brew:bayberry_juice',
      ingredients: ['fruitsdelight:hawberry', 'minecraft:sugar'],
      heated: true,
    },
  ];
  const allItemsOk = (list) => list.every((id) => cdItemExists(id));
  drinkRecipes.forEach((recipe) => {
    const drink = global.CDWorldLiquorDrinks.find((drink) => drink.item === recipe.item);
    if (!drink || !drink.fluid || !cdFluidExists(drink.fluid) || !cdFluidExists(recipe.base))
      return;
    if (!allItemsOk(recipe.ingredients) || !cdItemExists(recipe.item)) return;
    const recipePath = 'world_liquor_' + recipe.item.split(':')[1];
    try {
      if (event.recipes.farmersrespite && event.recipes.farmersrespite.brewing) {
        event.recipes.farmersrespite
          .brewing(
            { fluid: recipe.base, count: 1000 },
            recipe.ingredients,
            { fluid: drink.fluid, count: 1000 },
            200,
            0.35
          )
          .id(`createdelightcore:brewing/${recipePath}`);
      }
    } catch (e) {
      console.warn(`[CDPRCA 3C] skip brewing ${recipePath}: ${e}`);
    }
    try {
      const mixing = event.recipes.create.mixing(
        Fluid.of(drink.fluid, 500),
        [Fluid.of(recipe.base, 500)].concat(recipe.ingredients)
      );
      if (recipe.heated) mixing.heated();
      mixing.id(`createdelightcore:mixing/${recipePath}`);
    } catch (e) {
      console.warn(`[CDPRCA 3C] skip mixing ${recipePath}: ${e}`);
    }
  });

  const softDrinks = [
    {
      id: 'cola',
      item: worldLiquor + 'cola',
      fluid: 'createdelightcore:cola',
      ingredients: [
        'create_confectionery:bar_of_caramel',
        'createcafe:roasted_coffee_beans',
        'fruitsdelight:lemon_slice',
      ],
    },
    {
      id: 'tonic_water',
      item: worldLiquor + 'tonic_water',
      fluid: 'createdelightcore:tonic_water',
      ingredients: [
        'farmersdelight:tree_bark',
        'collectorsreap:lime_slice',
        'minecraft:glow_lichen',
      ],
    },
  ];
  softDrinks.forEach((drink) => {
    if (!cdFluidExists(drink.fluid) || !cdItemExists(drink.item)) return;
    const recipePath = 'world_liquor_' + drink.id;
    try {
      if (cdFluidExists('createdelightcore:spring_soda') && allItemsOk(drink.ingredients)) {
        event.recipes.create
          .mixing(
            Fluid.of(drink.fluid, 1000),
            [Fluid.of('createdelightcore:spring_soda', 1000)].concat(drink.ingredients)
          )
          .id(`createdelightcore:mixing/${recipePath}`);
      }
    } catch (e) {
      console.warn(`[CDPRCA 3C] skip soft mixing ${drink.id}: ${e}`);
    }
    try {
      event.recipes.create
        .filling(drink.item, [Fluid.of(drink.fluid, 250), 'minecraft:glass_bottle'])
        .id(`createdelightcore:filling/${recipePath}`);
    } catch (e) {
      console.warn(`[CDPRCA 3C] skip soft filling ${drink.id}: ${e}`);
    }
    try {
      event.recipes.create
        .emptying([Fluid.of(drink.fluid, 250), 'minecraft:glass_bottle'], drink.item)
        .id(`createdelightcore:emptying/${recipePath}`);
    } catch (e) {
      console.warn(`[CDPRCA 3C] skip soft emptying ${drink.id}: ${e}`);
    }
  });

  const tavern = 'kaleidoscope_tavern:';
  const gin = worldLiquor + 'bombay_sapphire_gin';
  const cola = worldLiquor + 'cola';
  const dragonBreathSoda = 'ends_delight:dragon_breath_soda';
  const pixieDust = 'iceandfire:pixie_dust';
  const hotPepper = 'mynethersdelight:bullet_pepper';
  const lime = 'collectorsreap:lime_slice';
  const shrimp = 'crabbersdelight:shrimp';
  const shakers = [
    [
      worldLiquor + 'around_the_world',
      [worldLiquor + 'maotai', worldLiquor + 'skyy_vodka', 'ends_delight:chorus_fruit_grain'],
      worldLiquor + 'shaker/around_the_world',
    ],
    [
      worldLiquor + 'gin_tonic',
      [gin, worldLiquor + 'tonic_water', lime],
      worldLiquor + 'shaker/gin_tonic',
    ],
    [
      worldLiquor + 'highball',
      [worldLiquor + 'jack_daniel', dragonBreathSoda, pixieDust],
      worldLiquor + 'shaker/highball',
    ],
    [
      worldLiquor + 'highball',
      [worldLiquor + 'johnnie_walker', dragonBreathSoda, pixieDust],
      worldLiquor + 'shaker/highball1',
    ],
    [
      worldLiquor + 'jerk',
      [worldLiquor + 'bamboo_leaf_green_liquor', hotPepper, 'irons_spellbooks:arcane_essence'],
      worldLiquor + 'shaker/jerk',
    ],
    [
      worldLiquor + 'long_island_iced_tea',
      [cola, gin, worldLiquor + 'spiryt_vodka'],
      worldLiquor + 'shaker/long_island_iced_tea',
    ],
    [
      worldLiquor + 'long_island_iced_tea',
      [
        worldLiquor + 'bacardi_carta_blanca',
        'kaleidoscope_fruit_brew:tequila',
        worldLiquor + 'absolut_vodka',
      ],
      worldLiquor + 'shaker/long_island_iced_tea1',
    ],
    [
      worldLiquor + 'shrimp_cocktail',
      [worldLiquor + 'smirnoff_red_vodka', shrimp, lime],
      worldLiquor + 'shaker/shrimp_cocktail',
    ],
    [
      worldLiquor + 'shrimp_cocktail',
      [worldLiquor + 'dassai', shrimp, hotPepper],
      worldLiquor + 'shaker/shrimp_cocktail1',
    ],
  ];
  shakers.forEach(([result, ings, id]) => {
    if (!cdItemExists(result) || !allItemsOk(ings)) return;
    cdAlcoholShaker(event, result, ings, id);
  });

  const color = (name) => '#' + tavern + 'cocktail_ingredient_' + name;
  const tavernAlternatives = {
    allium_garden: [color('dark_purple'), 'minecraft:allium', 'fruitsdelight:lemon_slice'],
    brass_heart: [color('orange'), 'minecraft:honeycomb', 'fruitsdelight:orange'],
    depth_charge: [color('dark_blue'), color('light_blue'), 'minecraft:prismarine_shard'],
    godfather: [color('brown'), 'neapolitan:vanilla_pods', 'minecraft:sugar'],
    grasshopper: [color('aqua'), 'neapolitan:mint_candies', 'minecraft:milk_bucket'],
    screwdriver: [color('white'), 'fruitsdelight:orange', 'minecraft:ice'],
    sculk_special: [color('dark_blue'), 'minecraft:echo_shard', 'minecraft:sculk'],
    white_lady: [color('aqua'), 'fruitsdelight:lemon_slice', 'minecraft:honeycomb'],
  };
  Object.keys(tavernAlternatives).forEach((path) => {
    cdAlcoholShaker(
      event,
      tavern + path,
      tavernAlternatives[path],
      worldLiquor + 'shaker/' + path + '1'
    );
  });
});
