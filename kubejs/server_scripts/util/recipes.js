// priority: 1000

/** 已注册的独立 filling 步骤 id，避免同一 (result, fluid) 重复注册产生同 ID 配方。 */
const cdFillingSeenIds = {};

/**
 * 按配方 id 批量移除配方。
 * Removes recipes by exact recipe id.
 *
 * @param {unknown} event
 * @param {string[]} ids
 */
function remove_recipes_id(event, ids) {
  ids.forEach((id) => {
    if (!event.findRecipeIds(id).isEmpty()) {
      event.remove({ id: id });
    }
  });
}

/**
 * 按输出批量移除配方。
 * Removes recipes by output item or output item list.
 *
 * @param {unknown} event
 * @param {string|string[]} outputs
 */
function remove_recipes_output(event, outputs) {
  const list = Array.isArray(outputs) ? outputs : [outputs];
  const valid = list.filter(
    (x) => typeof x !== 'string' || x.charAt(0) === '#' || cd_item_ok(x) || cd_fluid_ok(x)
  );
  if (valid.length === 0) return;
  event.remove({ output: valid.length === 1 ? valid[0] : valid });
}

/**
 * 按输入批量移除配方。
 * Removes recipes by input item or input item list.
 *
 * @param {unknown} event
 * @param {string|string[]} inputs
 */
function remove_recipes_input(event, inputs) {
  const list = Array.isArray(inputs) ? inputs : [inputs];
  const valid = list.filter(
    (x) => typeof x !== 'string' || x.charAt(0) === '#' || cd_item_ok(x) || cd_fluid_ok(x)
  );
  if (valid.length === 0) return;
  event.remove({ input: valid.length === 1 ? valid[0] : valid });
}

/**
 * 按配方类型批量移除配方。
 * Removes recipes by recipe type.
 *
 * @param {unknown} event
 * @param {string[]} types
 */
function remove_recipes_type(event, types) {
  types.forEach((type) => {
    event.remove({ type: type });
  });
}

/**
 * 构造当前 KubeJS 可写入的流体 tag ingredient。
 * Creates a fluid tag ingredient JSON object for recipe schemas that accept it.
 *
 * @param {string} tag
 * @param {number} amount
 * @param {object=} nbt
 * @returns {object}
 */
function fluid_tag_ingredient(tag, amount, nbt) {
  const ingredient = {
    type: 'fluid_tag',
    fluid_tag: String(tag).replace(/^#/, ''),
    amount: Number(amount || 1000) | 0,
  };

  if (nbt) {
    ingredient.components = nbt;
  }

  return ingredient;
}

/* ==== CDPR 1.21 配方 JSON 助手（本地补充，不动 CDR 原始生成逻辑） ==== */
function cd_fluid_in(fluid, amount) {
  return { type: 'neoforge:single', fluid: String(fluid), amount: amount };
}
function cd_fluid_out(fluid, amount) {
  return { id: String(fluid), amount: amount };
}
function cd_item_out(id, count) {
  const sOutId = String(id);
  const mOutId = sOutId.match(/^(\d+)x\s+(.+)$/);
  if (mOutId) return { id: mOutId[2], count: parseInt(mOutId[1], 10) };
  return { id: sOutId, count: count || 1 };
}
function cd_item_in(x) {
  if (x && typeof x === 'object') return x;
  const sInId = String(x);
  if (sInId.charAt(0) === '#') return { tag: sInId.slice(1) };
  return { item: sInId.replace(/^\d+x\s+/, '') };
}
// 1.21 里很多 CDR 时代的标签在整合包内已经不存在（模组改名/换分类），
// 空标签会让 Create 的 ingredient 解析出空列表并整条配方报错，所以先用它做守卫。
// 静态/运行时已知物品标签白名单（配方事件阶段标签表尚未绑定，避免 cd_tag_ok 假阴性）
const cdKnownTags = new Set([
  'ae2:covered_cable',
  'ae2:covered_dense_cable',
  'ae2:glass_cable',
  'ae2:inscriber_presses',
  'ae2:knife',
  'ae2:p2p_attunements/me_p2p_tunnel',
  'ae2:quartz_wrench',
  'ae2:smart_cable',
  'ae2:smart_dense_cable',
  'alexscaves:sweet_berries',
  'alexsdelight:cooked_bunfungus',
  'alexsdelight:cooked_kangaroo',
  'alexsmobs:shoebill_foodstuffs',
  'brewinandchewin:raw_meats',
  'butchercraft:big_carcass',
  'c:ash',
  'c:beef/cooked',
  'c:cheese',
  'c:chests',
  'c:coal_coke',
  'c:cobblestones',
  'c:cobblestones/normal',
  'c:crops/beetroot',
  'c:crops/buckwheat',
  'c:crops/cabbage',
  'c:crops/carrot',
  'c:crops/chile_pepper',
  'c:crops/eggplant',
  'c:crops/fennel',
  'c:crops/garlic_chive',
  'c:crops/greenonion',
  'c:crops/onion',
  'c:crops/potato',
  'c:crops/rice',
  'c:crops/soybean',
  'c:crops/tomato',
  'c:crops/wheat',
  'c:doughs',
  'c:drinks/milk',
  'c:dusts/ash',
  'c:dusts/certus_quartz',
  'c:dusts/copper',
  'c:dusts/ender_pearl',
  'c:dusts/fluix',
  'c:dusts/glowstone',
  'c:dusts/gold',
  'c:dusts/iron',
  'c:dusts/redstone',
  'c:dusts/salt',
  'c:dusts/silver',
  'c:dusts/sulfur',
  'c:dusts/tin',
  'c:dusts/titanium',
  'c:dusts/tungsten',
  'c:dusts/zinc',
  'c:dyes',
  'c:dyes/green',
  'c:eggs',
  'c:ender_pearls',
  'c:flour',
  'c:foods/bat_wing',
  'c:foods/berry',
  'c:foods/bread',
  'c:foods/cabbage',
  'c:foods/chocolate',
  'c:foods/cooked_bacon',
  'c:foods/cooked_beef',
  'c:foods/cooked_chicken',
  'c:foods/cooked_egg',
  'c:foods/cooked_eggs',
  'c:foods/cooked_fish',
  'c:foods/cooked_hoglin',
  'c:foods/cooked_mutton',
  'c:foods/cooked_pork',
  'c:foods/cooked_sausage',
  'c:foods/dough',
  'c:foods/fruits/mangosteen',
  'c:foods/milk',
  'c:foods/pasta',
  'c:foods/raw_beef',
  'c:foods/raw_clam',
  'c:foods/raw_cod',
  'c:foods/raw_fish',
  'c:foods/raw_meat',
  'c:foods/raw_pork',
  'c:foods/raw_salmon',
  'c:foods/raw_strider',
  'c:foods/safe_raw_fish',
  'c:foods/sausage',
  'c:foods/shulker_meat',
  'c:foods/strawberry',
  'c:foods/vegetable',
  'c:fruits/apple',
  'c:fruits/banana',
  'c:fruits/grape',
  'c:fruits/grapes',
  'c:gelatin',
  'c:gems/certus_quartz',
  'c:gems/diamond',
  'c:gems/fluix',
  'c:gems/quartz',
  'c:glass_blocks',
  'c:glass_blocks/colorless',
  'c:glass_panes',
  'c:graphite',
  'c:gravels',
  'c:ground_meat/raw',
  'c:ice_cubes',
  'c:ingots/brass',
  'c:ingots/bronze',
  'c:ingots/copper',
  'c:ingots/electrum',
  'c:ingots/gold',
  'c:ingots/iron',
  'c:ingots/netherite',
  'c:ingots/obdurium',
  'c:ingots/silver',
  'c:ingots/sky_steel',
  'c:ingots/steel',
  'c:ingots/tin',
  'c:ingots/titanium',
  'c:ingots/tungsten',
  'c:ingots/zinc',
  'c:meat/raw',
  'c:milk',
  'c:mushrooms',
  'c:nuggets/copper',
  'c:nuggets/gold',
  'c:nuggets/iron',
  'c:nuggets/tungsten',
  'c:nuggets/zinc',
  'c:obsidian',
  'c:obsidians',
  'c:ores/coal',
  'c:plates/bronze',
  'c:plates/copper',
  'c:plates/iron',
  'c:plates/obdurium',
  'c:plates/steel',
  'c:plates/tungsten',
  'c:plates/zinc',
  'c:quartz_glass',
  'c:quartz_vibrant_glass',
  'c:raw_fishes',
  'c:raw_materials/martian_iron_ore',
  'c:raw_materials/titanium',
  'c:rods/iron',
  'c:roe',
  'c:salt',
  'c:salts',
  'c:sands',
  'c:sausage',
  'c:sausage/cooked',
  'c:sausage/raw',
  'c:seeds',
  'c:seeds/corn',
  'c:slime_balls',
  'c:slimeballs',
  'c:stones',
  'c:storage_blocks/brass',
  'c:storage_blocks/bronze',
  'c:storage_blocks/certus_quartz',
  'c:storage_blocks/copper',
  'c:storage_blocks/diamond',
  'c:storage_blocks/electrum',
  'c:storage_blocks/emerald',
  'c:storage_blocks/gold',
  'c:storage_blocks/iron',
  'c:storage_blocks/netherite',
  'c:storage_blocks/silver',
  'c:storage_blocks/sky_steel',
  'c:storage_blocks/steel',
  'c:storage_blocks/tin',
  'c:storage_blocks/tungsten',
  'c:storage_blocks/zinc',
  'c:stripped_logs',
  'c:tea_leaves/black',
  'c:tea_leaves/green',
  'c:tools/knife',
  'c:tools/knives',
  'c:tropical',
  'c:vegetables',
  'c:vegetables/tomato',
  'collectorsreap:gummies',
  'crabbersdelight:raw_seafood',
  'create:sandpaper',
  'create:table_cloths',
  'createdelightcore:life_matter',
  'createdelightcore:order/wine',
  'createdelightcore:raw_radgill',
  'culturaldelights:avocados',
  'culturaldelights:smoked_regular_eggplants',
  'dungeonsdelight:raw_ghast',
  'farmersdelight:wild_crops',
  'fruitsdelight:jello',
  'functionalstorage:drawer',
  'iceandfire:dragon_food_meat',
  'iceandfire:scales/dragon/fire',
  'iceandfire:scales/dragon/ice',
  'iceandfire:scales/dragon/lightning',
  'minecraft:axes',
  'minecraft:coals',
  'minecraft:compasses',
  'minecraft:dirt',
  'minecraft:fishes',
  'minecraft:flowers',
  'minecraft:ice',
  'minecraft:leaves',
  'minecraft:logs',
  'minecraft:planks',
  'minecraft:slabs',
  'minecraft:small_flowers',
  'minecraft:stairs',
  'minecraft:wooden_slabs',
  'minecraft:wooden_trapdoors',
  'minecraft:wool',
  'minecraft:wool_carpets',
  'mynethersdelight:hot_spice',
  'neapolitan:mint_leaves',
  'netherexp:cooked_hogham',
  'netherexp:glowspores',
  'seasonals:pumpkin_puree',
  'the_bumblezone:carvable_wax',
  'vintageimprovements:small_springs',
  'vintageimprovements:springs/iron',
  'youkaishomecoming:raw_tuna',
]);
const cdTagOkCache = {};
function cd_tag_ok(tag) {
  const sTagId = String(tag).replace(/^#/, '');
  if (Object.prototype.hasOwnProperty.call(cdTagOkCache, sTagId)) return cdTagOkCache[sTagId];
  if (cdKnownTags.has(sTagId)) {
    cdTagOkCache[sTagId] = true;
    return true;
  }
  let ok = false;
  try {
    // 配方事件阶段直接用 Ingredient.of('#tag').stacks 会假阴性；
    // 改为查询已绑定物品的标签表（tags 在配方加载前已绑定）。
    const reg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ITEM;
    const tags = reg.getTagNames().toList();
    for (let i = 0; i < tags.size(); i++) {
      if (String(tags.get(i).location()) === sTagId) {
        ok = true;
        break;
      }
    }
  } catch (e) {
    try {
      ok = Ingredient.of('#' + sTagId).stacks.length > 0;
    } catch (e2) {
      ok = false;
    }
  }
  cdTagOkCache[sTagId] = ok;
  return ok;
}
// 过滤掉缺失物品/空标签，避免 1.21 的 ingredient 解析整条报错。
function cd_ings(list) {
  return list.filter(function (x) {
    return cd_ing_ok(x);
  });
}
function cd_ing_ok(x) {
  if (x == null) return false;
  if (typeof x === 'object') return true;
  const sIngId = String(x);
  // 「2x item」只适用于产出，作为 ingredient 会被当成 id=2x。
  if (/^\d+x\s/.test(sIngId)) return false;
  if (sIngId.charAt(0) === '#') return cd_tag_ok(sIngId);
  return cd_stack_ok(sIngId);
}
// Item.of('#tag') / Item.of('缺的id') 在 1.21 里会直接抛异常，守卫必须包 try。
// 语义化别名：配方守卫里更直观（cd_item_ok / cd_fluid_ok）
function cd_item_ok(x) {
  return cd_stack_ok(x);
}

function cd_fluid_ok(x) {
  return cdFluidExists(String(x));
}
function cd_stack_ok(x) {
  try {
    if (x == null) return false;
    // Ingredient/ItemStack 等对象形态直接视为有效（符号化对象），不要转成字符串查注册表。
    if (typeof x !== 'string') return true;
    var sStackId = String(x)
      .replace(/^\d+x?\s+/, '')
      .trim();
    if (!sStackId) return false;
    if (sStackId.charAt(0) === '#') return cd_tag_ok(sStackId);
    // 直接查注册表（类在本脚本上下文加载）；避免依赖 startup 闭包里的 global.itemExists。
    var rlClass = Java.loadClass('net.minecraft.resources.ResourceLocation');
    var rl = rlClass.tryParse(sStackId);
    if (rl == null) return false;
    return Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ITEM.containsKey(rl);
  } catch (e) {
    try {
      return (
        Item.of(
          String(x)
            .replace(/^\d+x?\s+/, '')
            .trim()
        ).isEmpty() === false
      );
    } catch (e2) {
      return false;
    }
  }
}
// create:sequenced_assembly 的每一步必须是「真 recipe 对象」或能被 KubeJS 正确反序列化的 json。
// 1.21.1 的坑：直接把 Rhino 的 NativeArray 塞进 ingredients/results，KubeJS 会当成一个
// ingredient 去解析，报 "Unable to set 'sequence: nested_recipe[]' ... Can't parse recipe from {...}"。
// 实测 `Java.to(list, 'java.lang.Object[]')` 在本环境不生效（返回值仍是 NativeArray），
// 所以改成两级：先走真 recipe 构建器（必然被 nested_recipe[] 接受），失败再退回 Java List。
let cdCreateRecipes = null;
ServerEvents.recipes((event) => {
  cdCreateRecipes = event.recipes.create;
});

function cd_jlist(values) {
  try {
    const ArrayList = Java.loadClass('java.util.ArrayList');
    const out = new ArrayList();
    for (let i = 0; i < values.length; i++) out.add(values[i]);
    return out;
  } catch (e) {
    return values;
  }
}
function cd_step_arr(list) {
  try {
    return Java.to(list, 'java.lang.Object[]');
  } catch (e) {
    return cd_jlist(list);
  }
}
function cd_step_ing(x) {
  if (x == null) return null;
  if (typeof x !== 'string') return x;
  if (x.charAt(0) === '#') {
    // 直接给字符串 '#tag' 时，Create 的步骤构建器会把它当成「流体标签」，
    // 序列化出 {"type":"neoforge:tag",...,"amount":1000}，nested recipe 校验会报
    // "Recipe has more fluid inputs (1) than supported (0)"。
    // Ingredient.of 也有同样的问题，这里改成直接给 item tag 的 json 形态。
    if (!cd_tag_ok(x)) return null;
    // 用真正的 Ingredient 对象，别再喂裸 {tag:..}：Create 的 deploying/nested_recipe
    // 参数类型是 either<sized_fluid_ingredient, ingredient>，Rhino 的普通对象会被判成非法。
    return Ingredient.of(x);
  }
  return x;
}
function cd_deploy(result, items) {
  // create.deploying(out, [a, b]) 的统一入口。
  // 1.21 里直接把 '#tag' 字符串喂给 Create 的 deploying 会被解析成「流体标签」
  // （{"type":"neoforge:tag",...,"amount":1000}），嵌套在 sequenced_assembly 里就会
  // 报 "Recipe has more fluid inputs (1) than supported (0)"。这里统一转成 item tag 形态。
  const list = items instanceof Array ? items : [items];
  // Create 1.21 的 deploying ingredients 是 either<sized_fluid_ingredient, ingredient>，
  // 纯字符串会被当成别的分支解析失败，这里全部转成真正的 Ingredient。
  const conv = list.map(function (x) {
    if (x == null) return null;
    if (typeof x !== 'string') return x;
    if (x.charAt(0) === '#') return cd_tag_ok(x) ? Ingredient.of(x) : null;
    return cd_stack_ok(x) ? Ingredient.of(x) : null;
  });
  if (conv.some((x) => x == null)) {
    // 有空标签/缺失物品：退化成一条无操作压制步，保证整条序列还能被解析
    // F15：退化必须留痕，避免配方静默消失难以定位
    try {
      console.warn(
        '[cd_deploy] 参数缺失，退化为占位压制步: ' +
          list.join(' | ') +
          ' | 缺失: ' +
          list.filter((x, i) => conv[i] == null).join(', ')
      );
    } catch (e) {
      /* 仅日志格式化失败，不影响后续退化逻辑，属预期忽略 */
    }
    let anchor = cd_step_ing(list[0]);
    if (anchor == null) anchor = result;
    if (cdCreateRecipes && cdCreateRecipes.pressing) {
      try {
        return cdCreateRecipes.pressing(anchor, anchor);
      } catch (e) {
        /* 生成器失败时回退到等价的手写 JSON 压制配方，属预期回退 */
      }
    }
    return {
      type: 'create:pressing',
      ingredients: cd_step_arr([cd_item_in(anchor)]),
      results: cd_step_arr([cd_item_out(anchor)]),
    };
  }
  if (cdCreateRecipes && cdCreateRecipes.deploying) {
    try {
      return cdCreateRecipes.deploying(result, conv);
    } catch (err) {
      console.warn('[cd_deploy] 构建器失败，退回 json: ' + err);
    }
  }
  return {
    type: 'create:deploying',
    ingredients: cd_step_arr(conv.map((x) => (x && x.tag ? { tag: x.tag } : cd_item_in(x)))),
    results: cd_step_arr([cd_item_out(result)]),
  };
}
function cd_step_deploying(result, a, b) {
  const A = cd_step_ing(a);
  const B = cd_step_ing(b);
  if (A == null || B == null) return cd_step_pressing(result, a != null ? a : result);
  if (cdCreateRecipes && cdCreateRecipes.deploying) {
    try {
      return cdCreateRecipes.deploying(result, [A, B]);
    } catch (err) {
      console.warn('[cd_step_deploying] 构建器失败，退回 json: ' + err);
    }
  }
  return {
    type: 'create:deploying',
    ingredients: cd_step_arr([cd_item_in(a), cd_item_in(b)]),
    results: cd_step_arr([cd_item_out(result)]),
  };
}
function cd_step_filling(result, item, fluid, amount) {
  // 1.21.1 的 create:sequenced_assembly 会校验 nested_recipe 的流体输入数，上限是 0，
  // 所以序列里不能再放带流体的 filling 步骤。这里拆成两段：
  //   1) 单独注册一条 create:filling（item + fluid -> result），内容不丢；
  //   2) 序列里用一条「压制自身」的无操作步占位，保证机器流程还能跑。
  const fluidId = String(fluid);
  const fillId = `createdelightcore:filling/step_${fluidId.split(':')[1]}_${String(result).split(':')[1]}`;
  // 同一组 (result, fluid) 在多个序列里复用时只注册一次，否则 KubeJS 会报「两条配方同 ID」
  try {
    if (cdCreateRecipes && cdCreateRecipes.filling && !cdFillingSeenIds[fillId]) {
      cdFillingSeenIds[fillId] = true;
      cdCreateRecipes
        .filling(result, [item, Fluid.of(fluidId, Number(amount || 250) | 0)])
        .id(fillId);
    }
  } catch (err) {
    console.warn('[cd_step_filling] 独立 filling 注册失败: ' + err);
  }
  if (cdCreateRecipes && cdCreateRecipes.pressing) {
    try {
      return cdCreateRecipes.pressing(result, item);
    } catch (err) {
      console.warn('[cd_step_filling] 占位压制步构建失败: ' + err);
    }
  }
  return {
    type: 'create:pressing',
    ingredients: cd_step_arr([cd_item_in(item)]),
    results: cd_step_arr([cd_item_out(result)]),
  };
}
function cd_step_pressing(result, item) {
  if (cdCreateRecipes && cdCreateRecipes.pressing) {
    try {
      return cdCreateRecipes.pressing(result, item);
    } catch (err) {
      console.warn('[cd_step_pressing] 构建器失败，退回 json: ' + err);
    }
  }
  return {
    type: 'create:pressing',
    ingredients: cd_step_arr([cd_item_in(item)]),
    results: cd_step_arr([cd_item_out(result)]),
  };
}
function cd_step_cutting(result, item) {
  if (cdCreateRecipes && cdCreateRecipes.cutting) {
    try {
      return cdCreateRecipes.cutting(result, item);
    } catch (err) {
      console.warn('[cd_step_cutting] 构建器失败，退回 json: ' + err);
    }
  }
  return {
    type: 'create:cutting',
    ingredients: cd_step_arr([cd_item_in(item)]),
    results: cd_step_arr([cd_item_out(result)]),
  };
}
let cdFermentIds = {};
function cd_recipe_key(results) {
  let first = results instanceof Array ? results[0] : results;
  return String(first)
    .replace(/^\d+x\s+/, '')
    .replace(/:\s*\d+$/, '')
    .split(':')
    .pop()
    .replace(/[^a-zA-Z0-9_]/g, '_');
}
// CDR 的切板封装：1.21 的 farmersdelight:cutting 用 c:tools/knife 标签当工具，
// 不再需要 1.20 时代的 tool_action 自定义结构。
// Rhino 对箭头函数里的 const 有重复声明怪癖，这里用顶层函数 + var 实现
function cd_cutting_result(o) {
  var id = null;
  var cnt = 1;
  var ch = 1;
  try {
    var st = null;
    if (o && typeof o.getStack === 'function') {
      // Create 的 ProcessingOutput：1.21 只有 getStack()/getChance()，
      // 直接 String(o) 会得到 com.simibubi...ProcessingOutput@hash
      st = o.getStack();
    } else if (o && typeof o.getId === 'function' && typeof o.getCount === 'function') {
      st = o; // ItemStack
    } else if (o && typeof o.getItem === 'function') {
      var inner = o.getItem();
      if (inner && inner.id) st = inner;
    }
    if (st) {
      id = String(st.id);
      cnt = st.count || 1;
    } else if (typeof o === 'string') {
      var mS = String(o).match(/^(\d+)x\s+(.+)$/);
      id = mS ? mS[2] : String(o);
      cnt = mS ? parseInt(mS[1], 10) : 1;
    } else if (o && o.id) {
      id = String(o.id);
      cnt = o.count || 1;
    }
    if (o && typeof o.getChance === 'function') ch = o.getChance();
    else if (o && typeof o.chance === 'number') ch = o.chance;
  } catch (e) {
    /* 非对象/无 id 字段：属预期回退到下方 String(o) 解析 */
  }
  if (id == null) {
    var strO = String(o);
    var mO = strO.match(/^(\d+)x\s+(.+)$/);
    id = mO ? mO[2] : strO;
    cnt = mO ? parseInt(mO[1], 10) : 1;
  }
  // farmersdelight 1.21 的 chance_result 里 item 必须是 ItemStack JSON 对象，
  // 写字符串会报 Not a JSON object: "xxx"。
  return { item: { id: id, count: cnt }, chance: ch };
}
function cutting(event, input, outputs) {
  // 输入/输出缺失时静默跳过：1.21 的 ingredient 解析会把缺物品的配方整条判错。
  if (!cd_ing_ok(input)) return;
  event.remove({ type: 'farmersdelight:cutting', input: input });
  if (!(outputs instanceof Array)) outputs = [outputs];
  var key = String(input).replace(/[^a-zA-Z0-9_]/g, '_');
  // 直接写 JSON：1.21 的 farmersdelight:cutting 的 result 是 chance_result[]，
  // 用构建器传 NativeArray/字符串会被判成非法类型。
  var results = [];
  for (var i = 0; i < outputs.length; i++) {
    var one = cd_cutting_result(outputs[i]);
    if (!one || !one.item || !global.itemExists(String(one.item.id))) continue;
    results.push(one);
  }
  if (!results.length) return;
  try {
    event
      .custom({
        type: 'farmersdelight:cutting',
        ingredients: [cd_item_in(input)],
        tool: { tag: 'c:tools/knife' },
        result: results,
      })
      .id(`createdelight:knives_cutting/${key}`);
  } catch (err) {
    console.warn('[cutting] 跳过 ' + input + ': ' + err);
  }
}
// CDR 的发酵封装：Create Diesel Generators 的盆式/散装发酵，1.21 接口未变。
function fermenting(e, results, inputs, processingTime, heatRequirement) {
  processingTime = processingTime || 100;
  let key = cd_recipe_key(results);
  cdFermentIds[key] = (cdFermentIds[key] || 0) + 1;
  if (cdFermentIds[key] > 1) key = `${key}_${cdFermentIds[key]}`;
  try {
    let basin = e.recipes.createdieselgenerators
      .basin_fermenting(results, inputs)
      .processingTime(processingTime)
      .id(`createdelight:basin_fermenting/${key}`);
    let bulk = e.recipes.createdieselgenerators
      .bulk_fermenting(results, inputs)
      .processingTime(processingTime * 0.5)
      .id(`createdelight:bulk_fermenting/${key}`);
    if (heatRequirement) {
      basin.heatRequirement(heatRequirement);
      bulk.heatRequirement(heatRequirement);
    }
  } catch (err) {
    console.warn('[fermenting] 跳过 ' + key + ': ' + err);
  }
}
