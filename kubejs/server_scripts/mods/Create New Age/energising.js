// priority: 800
// CDR 的 Create New Age 充能器 / 电线 / 发电配方（1.21.1 适配版）
ServerEvents.recipes((e) => {
  remove_recipes_output(e, [
    // 只删会被 CDR 版重做的 6 个输出；其余 21 个（电线 / 电路板 / 加热器 / 太阳能板 / 热管等）
    // CDR 原脚本删了却没补，这里保留 mod 默认配方，避免出现没配方的物品
    'create_new_age:basic_energiser',
    'create_new_age:advanced_energiser',
    'create_new_age:reinforced_energiser',
    'create_new_age:redstone_magnet',
    'create_new_age:layered_magnet',
    'create_new_age:carbon_brushes',
  ]);
  e.replaceInput(
    { id: 'create_new_age:shaped/street_light' },
    'create_new_age:electrical_connector',
    'createaddition:small_light_connector'
  );

  // 1.21.1 的 createaddition:charging 配方格式：energy / max_charge_rate / ingredients / results
  // 统一转成 create_new_age:energising：energy_needed / ingredients / results
  const seenEnergisingIds = {};
  e.forEachRecipe({ type: 'createaddition:charging' }, (r) => {
    try {
      const json = r.json;
      const energy = json.get('energy').asDouble();
      const ing = json.get('ingredients').asJsonArray().get(0).getAsJsonObject();
      const res = json.get('results').asJsonArray().get(0).getAsJsonObject();
      const outId = res.get('id').asString();
      const outCount = res.has('count') ? res.get('count').asInt() : 1;
      let ingObj = null;
      if (ing.has('item')) {
        ingObj = { item: ing.get('item').asString() };
        const c = ing.has('count') ? ing.get('count').asInt() : 1;
        if (c > 1) ingObj.count = c;
      } else if (ing.has('tag')) {
        ingObj = { tag: ing.get('tag').asString() };
      }
      if (!ingObj) return;
      const base = 'createdelightcore:energising/' + outId.split(':')[1];
      const n = (seenEnergisingIds[base] || 0) + 1;
      seenEnergisingIds[base] = n;
      const id = n === 1 ? base : base + '_' + n;
      e.custom({
        type: 'create_new_age:energising',
        energy_needed: energy,
        ingredients: [ingObj],
        results: [{ id: outId, count: outCount }],
      }).id(id);
    } catch (err) {
      console.warn('[CDR CNA energising] 转换 createaddition:charging 失败: ' + err);
    }
  });
  e.remove({ type: 'createaddition:charging' });

  // 充能器：普通 / 高级两条由 _cdr_delta.js 提供（同 id，已从这里移除避免重复）
  let iner = 'create_new_age:advanced_energiser';
  e.recipes.create
    .sequenced_assembly(
      'create_new_age:reinforced_energiser',
      'create_new_age:advanced_energiser',
      [
        cd_step_deploying(iner, iner, 'create_new_age:overcharged_diamond'),
        cd_step_deploying(iner, iner, 'createdelightcore:bleak_electron_tube'),
        cd_step_deploying(iner, iner, 'alexscaves:tesla_bulb'),
      ]
    )
    .loops(1)
    .id('createdelightcore:shaped/reinforced_energiser')
    .transitionalItem(iner);
});
