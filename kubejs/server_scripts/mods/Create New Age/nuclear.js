// priority: 800
// CDR 的 Create New Age 反应堆 / 钍配方（1.21.1 适配版）
ServerEvents.recipes((e) => {
  remove_recipes_id(e, [
    // create_new_age:thorium_multiplication 在 1.21.1 jar 里不存在（钍配方叫 mixing/thorium），该行按拍板删掉
    'create_new_age:sequenced_assembly/reactor_casing',
    'create_new_age:shaped/reactor_glass',
    'create_new_age:sequenced_assembly/nuclear_fuel',
  ]);
  //核反应堆材料（_cdr_delta.js 里的同名条目引用了未定义变量会跳过，这条保留）
  let iner_1 = 'create_new_age:incomplete_reactor_casing';
  e.recipes.create
    .sequenced_assembly('create_new_age:reactor_casing', 'northstar:titanium_sheetmetal', [
      cd_step_deploying(iner_1, iner_1, 'createmetallurgy:graphite'),
      cd_step_deploying(iner_1, iner_1, 'alexscaves:polymer_plate'),
      cd_step_pressing(iner_1, iner_1),
    ])
    .loops(1)
    .transitionalItem(iner_1)
    .id('createdelightcore:reactor/reactor_casing');

  // 反应堆玻璃（item_application）与钍增殖（mixing 2x thorium）：_cdr_delta.js 已提供，这里不再重复

  //钍再生减少水的消耗 -> 放射性钍 / 未精炼废料
  e.recipes.vintageimprovements
    .pressurizing('create_new_age:radioactive_thorium', [
      Fluid.of('createdelightcore:nuclear_waste', 1000),
      'create_new_age:thorium',
    ])
    .superheated()
    .id('createdelightcore:pressurizing/radioactive_thorium');
  e.recipes.vintageimprovements
    .vacuumizing('alexscaves:unrefined_waste', Fluid.of('createdelightcore:nuclear_waste', 500))
    .superheated()
    .id('createdelightcore:vacuumizing/unrefined_waste');
});

ServerEvents.tags('minecraft:block', (e) => {
  e.add('create_new_age:stops_radiation', 'mbd2:reactor', 'mbd2:reactor_vent');
});
