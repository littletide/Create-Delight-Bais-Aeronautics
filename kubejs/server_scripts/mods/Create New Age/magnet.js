// priority: 800
// CDR 的 Create New Age 磁铁 / 碳刷 / 发电机线圈配方（1.21.1 适配版）
ServerEvents.recipes((e) => {
  remove_recipes_id(e, [
    // 只删会被 CDR 版重做的 3 条；mod 默认的接线柱 / 加热器 / 热泵 / 热管 / 太阳能板 / 斯特林引擎
    // 在 1.21.1 里是正常可用的配方，保留不让它们变成无配方物品
    'create_new_age:shaped/netherite_magnet',
    'create_new_age:shaped/fluxuated_magnetite',
    'create_new_age:shaped/generator_coil',
  ]);

  // 磁铁块（_cdr_delta.js 里的同名条目引用了未定义变量会跳过，这条保留）
  let ingr_1 = ['minecraft:iron_block'];
  for (let i = 0; i < 8; i++) {
    ingr_1.push('alexscaves:energized_galena_neutral');
  }
  e.recipes.vintageimprovements
    .pressurizing('create_new_age:magnetite_block', ingr_1)
    .heated()
    .id('createdelightcore:pressurizing/magnetite_block');

  // 红石磁铁 / 下界合金磁铁 ×2 / 发电机线圈：_cdr_delta.js 已提供同 id 配方，这里不再重复
  // 铁金介质磁铁
  let iner_3 = 'createdelightcore:incomplete_layered_magnet';
  e.recipes.create
    .sequenced_assembly('create_new_age:layered_magnet', 'create_new_age:redstone_magnet', [
      cd_step_deploying(iner_3, iner_3, 'create_new_age:overcharged_golden_sheet'),
      cd_step_deploying(iner_3, iner_3, 'create_new_age:overcharged_iron_sheet'),
    ])
    .loops(3)
    .transitionalItem(iner_3)
    .id('createdelightcore:shaped/layered_magnet');
  // 钻石磁铁（通量磁铁）
  e.recipes.vintageimprovements
    .pressurizing('create_new_age:fluxuated_magnetite', [
      FluidIngredients('c:acid', 250),
      'create_new_age:overcharged_diamond',
      'create_new_age:overcharged_diamond',
      'create_new_age:layered_magnet',
      'minecraft:blaze_powder',
      'minecraft:blaze_powder',
    ])
    .secondaryFluidInput(0)
    .heated()
    .id('createdelightcore:fluxuated_magnetite');
  // 碳刷
  let iner_4 = 'createdelightcore:incomplete_carbon_brushes';
  e.recipes.create
    .sequenced_assembly('create_new_age:carbon_brushes', 'create:shaft', [
      cd_step_deploying(iner_4, iner_4, 'createaddition:copper_spool'),
      cd_step_deploying(iner_4, iner_4, 'createdelightcore:carbon_plate'),
      e.recipes.create.filling(iner_4, [
        iner_4,
        Fluid.of('createdelightcore:molten_andesite', 810),
      ]),
    ])
    .loops(1)
    .transitionalItem(iner_4)
    .id('createdelightcore:shaped/carbon_brushes');
});
