if (global.hasMod('alexscaves')) {
  ServerEvents.recipes((event) => {
    const id = (path) => `createdelightcore:alexscaves/general/${path}`;

    remove_recipes_id(event, [
      'alexscaves:azure_neodymium_ingot',
      'alexscaves:scarlet_neodymium_ingot',
      'alexscaves:deep_sea_sushi_roll',
      'alexscaves:cave_map',
    ]);

    // [K6] create_oppenheimered 未安装：原「删除其配方」分支已清理

    if (global.hasMod('cavedelight')) {
      remove_recipes_id(event, ['cavesdelight:trilocaris_roll']);
    }

    // [K6] create_oppenheimered 未安装：原 licoroot 冰淇淋配方替换分支已清理

    if (global.hasMod('create')) {
      event.recipes.create
        .crushing(
          [
            '3x alexscaves:sea_glass_shards',
            CreateItem.of(Item.of('3x alexscaves:sea_glass_shards'), 0.5),
          ],
          'alexscaves:pearl'
        )
        .id(id('crushing/pearl'));
    }

    if (global.hasMod('vintageimprovements')) {
      event.recipes.vintageimprovements
        .centrifugation(['minecraft:mud', 'alexscaves:sea_glass_shards'], 'alexscaves:muck')
        .id(id('centrifugation/muck'));
    }
  });
}
