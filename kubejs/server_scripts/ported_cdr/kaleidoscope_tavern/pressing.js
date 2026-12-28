// priority: -900
ServerEvents.recipes((event) => {
  if (!Platform.isLoaded('kaleidoscope_tavern')) return;

  const cgtLoaded = Platform.isLoaded('creategearsandtavern');
  const fruitBrewCompacting =
    cgtLoaded && Platform.isLoaded('fruitsdelight') && Platform.isLoaded('farmersdelight');

  // 按果汁名称、原料、每桶用量和可选的 CGT 原料后缀排列。
  function registerJuices(namespace, juices, registerCompacting) {
    juices.forEach((juice) => {
      const [name, ingredient, count, compactingSource] = juice;
      const fluid = `${namespace}:${name}_juice`;

      cdAlcoholPressingRecipe(
        event,
        fluid,
        ingredient,
        1000 / count,
        `kaleidoscope_tavern:pressing_tub/${name}_bucket`
      );

      if (!registerCompacting) return;

      try {
        if (!cdFluidExists(fluid) || !cd_ing_ok(ingredient)) return;
        const ingredients = [];
        for (let i = 0; i < count; i++) ingredients.push(ingredient);
        event.recipes.create
          .compacting(Fluid.of(fluid, 1000), ingredients)
          .id(`creategearsandtavern:compacting/${name}_juice_from_${compactingSource || name}`);
      } catch (e) {
        console.warn('[CDPRCA 3B] compacting failed ' + name + ': ' + e);
      }
    });
  }

  registerJuices(
    'kaleidoscope_tavern',
    [
      ['glow_berries', 'minecraft:glow_berries', 20],
      ['gold_grape', 'kaleidoscope_tavern:gold_grape', 10],
      ['grape', '#c:fruits/grapes', 10, 'grapes'],
      ['green_grape', 'kaleidoscope_tavern:green_grape', 5],
      ['ice_grape', 'kaleidoscope_tavern:ice_grape', 10],
      ['sweet_berries', 'minecraft:sweet_berries', 25],
    ],
    cgtLoaded
  );

  if (Platform.isLoaded('kaleidoscope_fruit_brew')) {
    registerJuices(
      'kaleidoscope_fruit_brew',
      [
        ['apple', 'minecraft:apple', 4],
        ['bayberry', '#c:fruits/bayberry', 10],
        ['blueberry', '#c:fruits/blueberry', 20],
        ['cactus', 'minecraft:cactus', 5],
        ['cranberry', '#c:fruits/cranberry', 20],
        ['hamimelon', '#c:fruits/cantaloupe', 5, 'cantaloupe'],
        ['hawberry', '#c:fruits/hawberry', 20],
        ['lychee', '#c:fruits/lychee', 10],
        ['mango', '#c:fruits/mango', 4],
        ['mangosteen', '#c:fruits/mangosteen', 10],
        ['orange', '#c:fruits/orange', 5],
        ['peach', '#c:fruits/peach', 5],
        ['pear', '#c:fruits/pear', 5],
        ['persimmon', '#c:fruits/persimmon', 5],
      ],
      fruitBrewCompacting
    );
  }
});
