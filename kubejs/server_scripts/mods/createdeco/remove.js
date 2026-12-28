if (global.hasAllMods(['createdeco', 'create', 'createaddition', 'vintageimprovements'])) {
  ServerEvents.recipes((event) => {
    remove_recipes_id(event, ['create:industrial_iron_block_from_ingots_iron_stonecutting']);

    [
      'createdeco:industrial_iron_ingot',
      // 呃呃啊啊: createdeco:industrial_iron_block is missing for now.
      // 'createdeco:industrial_iron_block',
      // 呃呃啊啊: createdeco:netherite_ingot is missing for now.
      // 'createdeco:netherite_ingot',
      'createdeco:netherite_nugget',
      'createdeco:copper_coin',
      'createdeco:iron_coin',
      'createdeco:gold_coin',
      'createdeco:netherite_coin',
      'createdeco:gold_coinstack',
      'createdeco:netherite_coinstack',
      'createdeco:brass_coin',
      'createdeco:brass_coinstack',
      'createdeco:iron_coinstack',
      'createdeco:copper_coinstack',
      'createdeco:industrial_iron_coin',
      'createdeco:industrial_iron_coinstack',
      'createdeco:zinc_coin',
      'createdeco:zinc_coinstack',
    ].forEach((output) => {
      event.remove({ output: output });
    });

    // 1.21.1 createdeco 2.1.3 已无 #createdeco:internal/plates/* 标签（对应 c:plates/*，OEI 标签丢弃/镜像已处理），
    // 原三条 replaceInput 为空转，删除。
    // 冗余压片配方对齐 CDR（Create Deco\remove.js 删 createdeco:pressing/andesite_sheet、zinc_sheet）：
    // 安山板压片保留 vintageimprovements 那条（输出经 OEI 变为 createdeco:andesite_sheet），锌板保留 createaddition/vintage 压片。
    ['createdeco:pressing/andesite_sheet', 'createdeco:pressing/zinc_sheet'].forEach((id) => {
      event.remove({ id: id });
    });

    event.recipes.create
      .compacting('createdeco:industrial_iron_ingot', 'minecraft:iron_ingot')
      .heated()
      .id('createdelightcore:createdeco/compacting/industrial_iron_ingot');
  });
}
