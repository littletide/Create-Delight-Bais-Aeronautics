// priority: 1075
global.CDVinegar = {
  item: 'northeast_china_delight:vinegar',
  fluid: 'createdelightcore:vinegar',
  amount: 250,
  container: 'minecraft:glass_bottle',
  barrels: [
    {
      id: 'createdelightcore:tavern_barrel/vinegar',
      base: 'minecraft:water',
      ingredients: ['#createdelightcore:vinegar_grains', 'createdelightcore:dry_yeast'],
      servings: 16,
      unitTime: 2400,
    },
    {
      id: 'createdelightcore:tavern_barrel/vinegar_from_mio',
      base: 'youkaishomecoming:mio',
      ingredients: ['createdelightcore:dry_yeast'],
      servings: 16,
      unitTime: 1200,
    },
  ],
  // 东北乐事大缸最多容纳 12 份原料，粮食和干酵母各占 6 份。
  vat: {
    id: 'northeast_china_delight:vat/vinegar',
    waterLayers: 3,
    seconds: 120,
    grainCount: 6,
    yeastCount: 6,
    productMb: 1500,
  },
};

if (global.CDStartupJavaClasses.$TavernBarrelRecipes) {
  global.CDVinegar.barrels.forEach((brew) => {
    global.CDStartupJavaClasses.$TavernBarrelRecipes.registerFixedBatch(
      brew.id,
      brew.ingredients.map(() => brew.servings)
    );
  });
}

ItemEvents.modification((event) => {
  cdModify(event, global.CDVinegar.item, (item) => {
    item.modifyFood((food) => {
      food.nutrition(0);
      food.saturation(0);
      food.alwaysEdible();
      food.effect('minecraft:blindness', 200, 0, 0.25);
      food.effect('minecraft:slowness', 200, 0, 0.25);
      food.effect('minecraft:mining_fatigue', 200, 0, 0.25);
      food.effect('minecraft:speed', 200, 0, 0.15);
      food.effect('minecraft:jump_boost', 200, 0, 0.15);
    });
  });
});
