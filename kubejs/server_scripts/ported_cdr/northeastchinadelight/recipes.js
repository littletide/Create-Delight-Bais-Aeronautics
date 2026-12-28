// priority: 800
// [四期 A6] 东北乐事：旧版 CDR（1.20.1）Northeast China Delight/recipes.js 的 1.21.1 可适用条目移植。
// - 大缸酿醋覆写走同路径数据包 kubejs/data/northeast_china_delight/recipe/vat/vinegar.json（120s / 3 层水 / 6 粮 + 6 干酵母 → 1500 mB createdelightcore:vinegar）
// - 旧 CDR 引用 createdelight:/forge: 命名空间与 1.20.1 配方 ID 的条目按 1.21.1 替换或跳过（见文件末注释）
// - 每条配方都有存在性守卫，缺物品/流体时只跳过不报错。
ServerEvents.recipes((event) => {
  const create = event.recipes.create;
  const yh = event.recipes.youkaishomecoming;
  const vinegar = global.CDVinegar || {
    item: 'northeast_china_delight:vinegar',
    fluid: 'createdelightcore:vinegar',
    amount: 250,
    container: 'minecraft:glass_bottle',
  };
  const itemOk = (id) => {
    try {
      return typeof cdItemExists === 'function' ? cdItemExists(id) : Item.exists(id);
    } catch (e) {
      return false;
    }
  };
  const fluidOk = (id) => {
    try {
      return typeof cdFluidExists === 'function' ? cdFluidExists(id) : true;
    } catch (e) {
      return false;
    }
  };
  const tagOk = (t) => {
    try {
      return typeof cd_tag_ok === 'function' ? cd_tag_ok(t) : true;
    } catch (e) {
      return false;
    }
  };
  const run = (name, fn) => {
    try {
      fn();
    } catch (e) {
      console.warn('[CDPRCA A6] ' + name + ' 跳过: ' + e);
    }
  };

  // ---------- 1. 大缸酿醋：删除原生 2500 mB 装瓶/倒空，改为 250 mB createdelightcore:vinegar 闭环 ----------
  run('vinegar-bottle', () => {
    remove_recipes_id(event, [
      'northeast_china_delight:filling/vinegar_bottle',
      'northeast_china_delight:emptying/vinegar_bottle',
    ]);
    if (itemOk(vinegar.item) && fluidOk(vinegar.fluid)) {
      create
        .filling(vinegar.item, [vinegar.container, Fluid.of(vinegar.fluid, vinegar.amount)])
        .id('createdelightcore:filling/northeast_china_delight/vinegar_bottle');
      create
        .emptying([vinegar.container, Fluid.of(vinegar.fluid, vinegar.amount)], vinegar.item)
        .id('createdelightcore:emptying/northeast_china_delight/vinegar_bottle');
      console.info(
        '[CDPRCA A6] 已注册 250 mB ' + vinegar.fluid + ' ↔ ' + vinegar.item + ' 装瓶/倒空闭环'
      );
    }
  });

  // ---------- 2. 猪血（Butchercraft blood_fluid + pork_scraps + salt_dust） ----------
  if (
    fluidOk('butchercraft:blood_fluid') &&
    itemOk('butchercraft:pork_scraps') &&
    itemOk('vintagedelight:salt_dust') &&
    itemOk('northeast_china_delight:pig_blood')
  ) {
    run('mixing/pig_blood', () => {
      create
        .mixing('2x northeast_china_delight:pig_blood', [
          Fluid.of('butchercraft:blood_fluid', 500),
          'butchercraft:pork_scraps',
          'vintagedelight:salt_dust',
        ])
        .id('createdelightcore:mixing/pig_blood');
    });
  }

  // ---------- 3. 动物油（2x butchercraft:fat → 250 mB） ----------
  if (itemOk('butchercraft:fat') && fluidOk('northeast_china_delight:animal_oil')) {
    run('mixing/animal_oil_from_fat', () => {
      create
        .mixing(Fluid.of('northeast_china_delight:animal_oil', 250), ['2x butchercraft:fat'])
        .id('createdelightcore:mixing/animal_oil_from_fat');
    });
  }

  // ---------- 4. 辣白菜切丝（旧 CDR 的 cutting helper 在 1.21.1 用 create.cutting(outputs, input)） ----------
  if (itemOk('northeast_china_delight:spicy_cabbage') && itemOk('vintagedelight:kimchi')) {
    run('cutting/spicy_cabbage', () => {
      create
        .cutting(
          ['2x vintagedelight:kimchi', Item.of('vintagedelight:kimchi').withChance(0.3)],
          'northeast_china_delight:spicy_cabbage'
        )
        .id('createdelightcore:cutting/spicy_cabbage_to_kimchi');
    });
  }

  // ---------- 5. 熟花生米 → 烤花生（无序合成 2 合 1） ----------
  if (
    itemOk('vintagedelight:roasted_peanut') &&
    itemOk('northeast_china_delight:roasted_peanuts')
  ) {
    run('shapeless/roasted_peanuts', () => {
      event
        .shapeless('northeast_china_delight:roasted_peanuts', [
          'vintagedelight:roasted_peanut',
          'vintagedelight:roasted_peanut',
        ])
        .id('createdelightcore:crafting/roasted_peanuts_from_roasted_peanut');
    });
  }

  // ---------- 6. 花生酱罐装/倒空（750 mB） ----------
  if (
    itemOk('vintagedelight:mason_jar') &&
    itemOk('vintagedelight:nut_mash_mason_jar') &&
    fluidOk('northeast_china_delight:peanut_butter')
  ) {
    run('filling_emptying/nut_mash_jar', () => {
      create
        .filling('vintagedelight:nut_mash_mason_jar', [
          'vintagedelight:mason_jar',
          Fluid.of('northeast_china_delight:peanut_butter', 750),
        ])
        .id('createdelightcore:filling/vintagedelight/peanut_butter_jar');
      create
        .emptying(
          ['vintagedelight:mason_jar', Fluid.of('northeast_china_delight:peanut_butter', 750)],
          'vintagedelight:nut_mash_mason_jar'
        )
        .id('createdelightcore:emptying/vintagedelight/peanut_butter_jar');
    });
  }

  // ---------- 7. 豆浆碗统一使用 createdelightcore:soya_milk ----------
  if (fluidOk('createdelightcore:soya_milk')) {
    run('soy_milk_bowl/filling', () => {
      event.forEachRecipe({ id: 'northeast_china_delight:filling/soy_milk_bowl' }, (recipe) => {
        try {
          recipe.json
            .getAsJsonArray('ingredients')
            .get(1)
            .getAsJsonObject()
            .addProperty('fluid', 'createdelightcore:soya_milk');
          recipe.save();
        } catch (e) {
          console.warn('[CDPRCA A6] filling/soy_milk_bowl 改写失败: ' + e);
        }
      });
    });
    run('soy_milk_bowl/emptying', () => {
      event.forEachRecipe({ id: 'northeast_china_delight:emptying/soy_milk_bowl' }, (recipe) => {
        try {
          recipe.json
            .getAsJsonArray('results')
            .get(1)
            .getAsJsonObject()
            .addProperty('fluid', 'createdelightcore:soya_milk');
          recipe.save();
        } catch (e) {
          console.warn('[CDPRCA A6] emptying/soy_milk_bowl 改写失败: ' + e);
        }
      });
    });
  }

  // ---------- 8. 花生酥（compacting 重建） ----------
  if (
    itemOk('northeast_china_delight:roasted_peanuts') &&
    itemOk('northeast_china_delight:peanut_cake') &&
    itemOk('bakeries:flour') &&
    itemOk('vintagedelight:salt_dust') &&
    fluidOk('create:honey')
  ) {
    run('compacting/peanut_cake', () => {
      create
        .compacting('4x northeast_china_delight:peanut_cake', [
          '2x northeast_china_delight:roasted_peanuts',
          Fluid.of('create:honey', 250),
          'bakeries:flour',
          'vintagedelight:salt_dust',
        ])
        .id('createdelightcore:compacting/peanut_cake');
    });
  }

  // ---------- 9. 熟花生米榨植物油 500 mB ----------
  if (
    itemOk('northeast_china_delight:roasted_peanuts') &&
    fluidOk('createdieselgenerators:plant_oil')
  ) {
    run('compacting/plant_oil_from_roasted_peanuts', () => {
      create
        .compacting(
          Fluid.of('createdieselgenerators:plant_oil', 500),
          'northeast_china_delight:roasted_peanuts'
        )
        .id('createdelightcore:compacting/plant_oil_from_roasted_peanuts');
    });
  }

  // ---------- 10. 食用油瓶装（250 mB） ----------
  if (
    itemOk('northeast_china_delight:cooking_oil') &&
    fluidOk('createdieselgenerators:plant_oil')
  ) {
    run('filling/vegetable_oil_bottle', () => {
      create
        .filling('northeast_china_delight:cooking_oil', [
          'minecraft:glass_bottle',
          Fluid.of('createdieselgenerators:plant_oil', 250),
        ])
        .id('createdelightcore:filling/northeast_china_delight/vegetable_oil_bottle');
    });
  }

  // ---------- 11. 辣椒油（植物油 250 mB + 2 辣椒） ----------
  if (
    fluidOk('createdieselgenerators:plant_oil') &&
    fluidOk('northeast_china_delight:chili_oil') &&
    tagOk('c:crops/chile_pepper')
  ) {
    run('mixing/chili_oil', () => {
      remove_recipes_id(event, ['northeast_china_delight:mixing/chili_oil']);
      create
        .mixing(Fluid.of('northeast_china_delight:chili_oil', 250), [
          Fluid.of('createdieselgenerators:plant_oil', 250),
          '#c:crops/chile_pepper',
          '#c:crops/chile_pepper',
        ])
        .id('createdelightcore:mixing/chili_oil');
    });
  }

  // ---------- 12. 酱油简单发酵（幽幽子） ----------
  if (tagOk('c:crops/soybean') && fluidOk('northeast_china_delight:soy_sauce')) {
    run('simple_fermentation/soy_sauce', () => {
      yh.simple_fermentation(
        ['#c:crops/soybean', '#c:crops/soybean', '#c:crops/soybean', '#c:crops/soybean'],
        Fluid.of('minecraft:water', 1000),
        Fluid.of('northeast_china_delight:soy_sauce', 1000),
        [],
        1800
      ).id('createdelightcore:simple_fermentation/soy_sauce');
    });
  }

  // ---------- 13. 酱油壶装/倒（1000 mB，幽幽子清酒瓶） ----------
  if (
    itemOk('youkaishomecoming:soy_sauce_flask') &&
    itemOk('youkaishomecoming:sake_bottle') &&
    fluidOk('northeast_china_delight:soy_sauce')
  ) {
    run('filling_emptying/soy_sauce_flask', () => {
      create
        .filling('youkaishomecoming:soy_sauce_flask', [
          'youkaishomecoming:sake_bottle',
          Fluid.of('northeast_china_delight:soy_sauce', 1000),
        ])
        .id('createdelightcore:filling/youkaishomecoming/soy_sauce_flask');
      create
        .emptying(
          ['youkaishomecoming:sake_bottle', Fluid.of('northeast_china_delight:soy_sauce', 1000)],
          'youkaishomecoming:soy_sauce_flask'
        )
        .id('createdelightcore:emptying/youkaishomecoming/soy_sauce_flask');
    });
  }

  // ---------- 14. 以酱油为原料的幽幽子锅物料理（immediate_soup / unordered_cooking） ----------
  const soySauce = 'northeast_china_delight:soy_sauce';
  if (fluidOk('northeast_china_delight:soy_sauce') && tagOk('c:crops/soybean')) {
    run('immediate_soup/soy_sauce', () => {
      yh.immediate_soup('youkaishomecoming:soy_sauce', [soySauce], 0, 2147483647).id(
        'createdelightcore:immediate_soup/soy_sauce'
      );
    });
    if (itemOk('youkaishomecoming:miso') && itemOk('youkaishomecoming:tofu')) {
      run('immediate_soup/miso', () => {
        yh.immediate_soup('youkaishomecoming:miso', [soySauce, '#c:crops/soybean'], 100, -1).id(
          'createdelightcore:immediate_soup/miso'
        );
      });
    }
  }
  if (fluidOk('northeast_china_delight:soy_sauce') && itemOk('youkaishomecoming:tofu')) {
    if (
      tagOk('c:crops/soybean') &&
      itemOk('minecraft:kelp') &&
      itemOk('minecraft:carrot') &&
      itemOk('minecraft:potato') &&
      itemOk('minecraft:brown_mushroom') &&
      tagOk('c:salad_ingredients/cabbage') &&
      tagOk('c:vegetables/onion') &&
      tagOk('c:raw_fishes/salmon')
    ) {
      run('unordered_cooking/hokkaido_salmon_hotpot', () => {
        yh.unordered_cooking(
          'youkaishomecoming:hokkaido_salmon_hotpot',
          [
            soySauce,
            '#c:crops/soybean',
            'youkaishomecoming:tofu',
            'minecraft:kelp',
            'minecraft:carrot',
            'minecraft:potato',
            'minecraft:brown_mushroom',
            '#c:salad_ingredients/cabbage',
            '#c:vegetables/onion',
            '#c:foods/raw_salmon',
          ],
          200
        ).id('createdelightcore:unordered_cooking/hokkaido_salmon_hotpot');
      });
    }
    if (
      tagOk('c:crops/soybean') &&
      itemOk('minecraft:dried_kelp') &&
      itemOk('minecraft:brown_mushroom')
    ) {
      run('unordered_cooking/pot_of_miso_soup', () => {
        yh.unordered_cooking(
          'youkaishomecoming:pot_of_miso_soup',
          [
            soySauce,
            '#c:crops/soybean',
            'youkaishomecoming:tofu',
            'youkaishomecoming:tofu',
            'youkaishomecoming:tofu',
            'minecraft:dried_kelp',
            'minecraft:dried_kelp',
            'minecraft:brown_mushroom',
          ],
          400
        ).id('createdelightcore:unordered_cooking/pot_of_miso_soup');
      });
    }
    if (
      tagOk('c:crops/soybean') &&
      tagOk('c:raw_boar') &&
      tagOk('c:raw_venison') &&
      itemOk('minecraft:kelp') &&
      itemOk('minecraft:carrot') &&
      tagOk('c:vegetables/tomato') &&
      tagOk('c:salad_ingredients/cabbage') &&
      tagOk('c:vegetables/onion')
    ) {
      run('unordered_cooking/pot_of_power_soup', () => {
        yh.unordered_cooking(
          'youkaishomecoming:pot_of_power_soup',
          [
            soySauce,
            '#c:crops/soybean',
            '#c:raw_boar',
            '#c:raw_venison',
            'minecraft:kelp',
            'minecraft:carrot',
            '#c:vegetables/tomato',
            '#c:salad_ingredients/cabbage',
            '#c:vegetables/onion',
          ],
          400
        ).id('createdelightcore:unordered_cooking/pot_of_power_soup');
      });
    }
    if (
      tagOk('c:crops/soybean') &&
      itemOk('minecraft:dried_kelp') &&
      itemOk('minecraft:brown_mushroom') &&
      tagOk('c:vegetables/onion') &&
      tagOk('c:raw_fishes/salmon')
    ) {
      run('unordered_cooking/pot_of_seafood_miso_soup', () => {
        yh.unordered_cooking(
          'youkaishomecoming:pot_of_seafood_miso_soup',
          [
            soySauce,
            '#c:crops/soybean',
            'youkaishomecoming:tofu',
            'youkaishomecoming:tofu',
            'minecraft:dried_kelp',
            'minecraft:dried_kelp',
            'minecraft:brown_mushroom',
            '#c:vegetables/onion',
            '#c:foods/raw_salmon',
            '#c:foods/raw_salmon',
          ],
          400
        ).id('createdelightcore:unordered_cooking/pot_of_seafood_miso_soup');
      });
    }
    if (
      itemOk('minecraft:red_mushroom') &&
      itemOk('minecraft:brown_mushroom') &&
      tagOk('c:mushrooms')
    ) {
      run('unordered_cooking/signature_mushroom_stew', () => {
        yh.unordered_cooking(
          'youkaishomecoming:signature_mushroom_stew',
          [soySauce, 'minecraft:red_mushroom', 'minecraft:brown_mushroom', '#c:mushrooms'],
          200
        ).id('createdelightcore:unordered_cooking/signature_mushroom_stew');
      });
    }
  }

  // ---------- 旧 recipes.js 中按 1.21.1 现状跳过的条目 ----------
  // - 虾仁饺子（two/three_delicacy_dumpling、shrimp_pork_dumpling 的 oceanic_delight:shrimp_slices 替换）：oceanic_delight 未装，跳过，保留原生配方。
  // - 九合一 装箱/装袋 remove 清单（corn/cucumber/eggplant/ghost_pepper/soybean/red_bean/peanut/pickled_cucumber）：1.21.1 无同名旧 ID，且删掉后无重建，跳过。
  // - 调料瓶按剩余量排液（peanut_butter_bottle / chili_oil_bottle / soy_sauce_bottle / soy_sauce_flask）：1.21.1 已有统一装排液脚本，跳过。
  // - pounding/compacting peanut_cake 的 remove：原生 compacting/peanut_cake 由上面第 8 条以 createdelightcore:compacting/peanut_cake 重建，保留原生 pounding。
});
