ServerEvents.recipes((e) => {
  const { create } = e.recipes;
  remove_recipes_id(e, [
    'createdelightcore:cutting/vegetable_pizza',
    'createdelightcore:deploying/vegetable_pizza',
    'createdelightcore:cutting/meatlovers_pizza',
    'createdelightcore:deploying/meatlovers_pizza',
    'createdelightcore:cutting/nether_pizza',
    'createdelightcore:deploying/nether_pizza',
    'createdelightcore:cutting/pizza',
    'createdelightcore:deploying/pizza',
  ]);
  // 序列装配第一步须唯一：四种披萨曾都以番茄酱起步，Create 会锁进其中一条导致只能做出蔬菜披萨。
  // 芝士披萨仍以番茄酱开头；其余先上各自特色配料，番茄酱后置。
  // 1.21.1 适配：bakeries 1.21.1 已无 pizza_flatbread / raw_pizza / pizza，饼底改用 create:dough；
  // 芝士披萨（bakeries:pizza）改用 vintagedelight:cheese_pizza（raw_cheese_pizza 烘焙产物）。
  combination(
    e,
    [
      'create:dough',
      '#createdelightcore:order/vegetable',
      'create_bic_bit:ketchup_bottle',
      'minecraft:beetroot',
      'trailandtales_delight:cheese_slice',
    ],
    'createdelightcore:raw_vegetable_pizza',
    1
  );
  combination(
    e,
    [
      'create:dough',
      '#c:meat/processed/raw',
      'create_bic_bit:ketchup_bottle',
      '#createdelightcore:order/vegetable',
      'trailandtales_delight:cheese_slice',
    ],
    'createdelightcore:raw_meatlovers_pizza',
    1
  );
  combination(
    e,
    [
      'create:dough',
      'mynethersdelight:hoglin_loin',
      'create_bic_bit:ketchup_bottle',
      'minecraft:nether_wart',
      'trailandtales_delight:cheese_slice',
    ],
    'createdelightcore:raw_nether_pizza',
    1
  );
  combination(
    e,
    [
      'bakeries:pizza_flatbread',
      'create_bic_bit:ketchup_bottle',
      'trailandtales_delight:cheese_slice',
    ],
    'bakeries:raw_pizza',
    1
  );
  // 烘焙：生披萨 → 熟披萨（refurbished_furniture:oven_baking + ratatouille:baking）
  baking(
    e,
    'createdelightcore:raw_vegetable_pizza',
    'createdelightcore:vegetable_pizza',
    1,
    'food',
    100
  );
  baking(
    e,
    'createdelightcore:raw_meatlovers_pizza',
    'createdelightcore:meatlovers_pizza',
    1,
    'food',
    100
  );
  baking(e, 'createdelightcore:raw_nether_pizza', 'createdelightcore:nether_pizza', 1, 'food', 100);
  // 切披萨：熟披萨 → 4 切片
  cutting(e, 'createdelightcore:meatlovers_pizza', '4x createdelightcore:meatlovers_pizza_slice');
  cutting(e, 'createdelightcore:vegetable_pizza', '4x createdelightcore:vegetable_pizza_slice');
  cutting(e, 'vintagedelight:cheese_pizza', '4x createdelightcore:pizza_slice');
  cutting(e, 'createdelightcore:nether_pizza', '4x createdelightcore:nether_pizza_slice');
  // 4 切片合成回整披萨（旧 CDC 数据包 *_from_slices.json 的 1.21.1 版）
  e.shaped('createdelightcore:vegetable_pizza', ['##', '##'], {
    '#': 'createdelightcore:vegetable_pizza_slice',
  }).id('createdelightcore:vegetable_pizza_from_slices');
  e.shaped('createdelightcore:meatlovers_pizza', ['##', '##'], {
    '#': 'createdelightcore:meatlovers_pizza_slice',
  }).id('createdelightcore:meatlovers_pizza_from_slices');
  e.shaped('createdelightcore:nether_pizza', ['##', '##'], {
    '#': 'createdelightcore:nether_pizza_slice',
  }).id('createdelightcore:nether_pizza_from_slices');
  e.shaped('vintagedelight:cheese_pizza', ['##', '##'], {
    '#': 'createdelightcore:pizza_slice',
  }).id('createdelightcore:pizza_from_slices');
});
