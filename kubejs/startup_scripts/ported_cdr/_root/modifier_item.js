// priority: 1100
// NeoForge 1.21：FoodBuilder.removeEffect 只接受 MobEffect 实例，这里统一做 id→实例解析。
// 注意：Rhino 会把函数体内的 const 提升到共享作用域，同一函数被多次调用就会
// 报 "redeclaration of var RL"，所以下面这几个类只在这里解析一次。
const cdprKjsRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
const cdprKjsItemReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ITEM;
const cdprKjsEffectReg = Java.loadClass(
  'net.minecraft.core.registries.BuiltInRegistries'
).MOB_EFFECT;
const cdprKjsHolder = Java.loadClass('net.minecraft.core.Holder');
const cdprKjsMobEffect = Java.loadClass('net.minecraft.world.effect.MobEffect');
const cdprKjsMobEffectInstance = Java.loadClass('net.minecraft.world.effect.MobEffectInstance');

// [K1] FoodBuilder / EffectSupplier 不再按次反射 Class.forName（每次调用都会新建 class filter，
// 累积 "Rejected N target classes" 告警）；启动时解析一次并缓存，失败时回退 Java.loadClass。
function cdprResolveFoodClasses() {
  var fb = null;
  try {
    fb = global.CDStartupJavaClasses ? global.CDStartupJavaClasses.$FoodBuilder : null;
  } catch (e) {
    console.warn('[CD] read CDStartupJavaClasses.$FoodBuilder failed: ' + e);
  }
  if (fb == null) {
    try {
      fb = Java.loadClass('dev.latvian.mods.kubejs.item.FoodBuilder');
    } catch (e) {
      console.warn('[CD] resolve FoodBuilder failed: ' + e);
    }
  }
  var sup = null;
  try {
    sup = Java.loadClass('dev.latvian.mods.kubejs.item.FoodBuilder$EffectSupplier');
  } catch (e) {
    console.warn('[CD] resolve FoodBuilder$EffectSupplier failed: ' + e);
  }
  var fu = null;
  try {
    // [K1] Rhino 的受限 MethodHandles 会拦截 Class.getDeclaredField / Field.get（caller-sensitive），
    // 改用 Java 侧的 commons-lang3 FieldUtils 读取私有字段。
    fu = Java.loadClass('org.apache.commons.lang3.reflect.FieldUtils');
  } catch (e) {
    console.warn('[CD] resolve FieldUtils failed: ' + e);
  }
  return { foodBuilder: fb, effectSupplier: sup, fieldUtils: fu };
}
const cdprKjsFoodClasses = cdprResolveFoodClasses();
const cdprKjsFoodBuilder = cdprKjsFoodClasses.foodBuilder;
const cdprKjsEffectSupplier = cdprKjsFoodClasses.effectSupplier;
const cdprKjsFieldUtils = cdprKjsFoodClasses.fieldUtils;
if (cdprKjsFoodBuilder != null) {
  console.info(
    '[CD] FoodBuilder class ready' +
      (cdprKjsEffectSupplier != null ? '' : ' (EffectSupplier missing)') +
      (cdprKjsFieldUtils != null ? '' : ' (FieldUtils missing)')
  );
} else {
  console.warn('[CD] FoodBuilder class missing, removeEffect fallback disabled');
}

// 1.21.1 FoodBuilder.removeEffect 会对 PossibleEffect 调 effectSupplier().get()，
// 若供应商内部读取了“尚未加载的配置”(IllegalStateException: Cannot get config value before config is loaded) 会中断整个移除。
// 兜底方案：用 FieldUtils 读取 FoodBuilder.effects 私有列表并原地改写；KubeJS 的 EffectSupplier 直接比对 id/cachedEffect，完全不触发 get()。
var cdprKjsFoodWarned = {};
function cdprKjsWarnOnce(key, message) {
  if (cdprKjsFoodWarned[key]) return;
  cdprKjsFoodWarned[key] = true;
  console.warn(message);
}
function cdprKjsInfoOnce(key, message) {
  if (cdprKjsFoodWarned[key]) return;
  cdprKjsFoodWarned[key] = true;
  console.info(message);
}

function cdprKjsReadField(obj, fieldName) {
  try {
    if (cdprKjsFieldUtils == null || obj == null) return null;
    return cdprKjsFieldUtils.readField(obj, fieldName, true);
  } catch (e) {
    return null;
  }
}

function cdHolderIsEffect(holder, target) {
  if (holder == null) return false;
  try {
    var val = holder.value();
    if (val != null && target.equals(val)) return true;
  } catch (e) {
    cdprKjsWarnOnce('holder:' + e, '[CD] holder.value() failed: ' + e);
  }
  return false;
}

// 返回值：1=匹配，0=不匹配，-1=无法判定（Supplier.get() 读取了未加载的配置）
function cdPossibleEffectMatchState(pe, target, targetId) {
  try {
    var sup = pe.effectSupplier();
    var supText = '';
    try {
      supText = String(sup);
    } catch (e) {
      supText = '<unprintable>';
    }
    if (supText.indexOf('dev.latvian.mods.kubejs.item.FoodBuilder$EffectSupplier') >= 0) {
      var sid = cdprKjsReadField(sup, 'id');
      if (sid != null && targetId != null && sid.equals(targetId)) return 1;
      var cached = cdprKjsReadField(sup, 'cachedEffect');
      if (cdHolderIsEffect(cached, target)) return 1;
      // KubeJS EffectSupplier 的 get() 在配置未加载时会报错，命中不了就直接跳过，不要调用它
      return 0;
    }
  } catch (e) {
    cdprKjsWarnOnce('supplier-check:' + e, '[CD] effectSupplier check failed: ' + e);
  }
  try {
    var inst = pe.effect();
    if (inst != null && cdHolderIsEffect(inst.getEffect(), target)) return 1;
    return 0;
  } catch (e) {
    var errText = String(e);
    if (errText.indexOf('Cannot get config value before config is loaded') >= 0) {
      return -1;
    }
    cdprKjsWarnOnce('effect-check:' + errText, '[CD] effect() check failed: ' + errText);
    return -1;
  }
}

function cdRemoveFoodEffectFallback(food, eff) {
  try {
    if (cdprKjsFieldUtils == null) {
      cdprKjsWarnOnce(
        'fieldutils-missing',
        '[CD] removeEffect fallback disabled: FieldUtils missing'
      );
      return;
    }
    var effectList = cdprKjsReadField(food, 'effects');
    if (effectList == null) {
      cdprKjsWarnOnce(
        'effects-missing',
        '[CD] removeEffect fallback failed: cannot read FoodBuilder.effects'
      );
      return;
    }
    var targetId = null;
    try {
      targetId = cdprKjsEffectReg.getKey(eff);
    } catch (e) {
      cdprKjsWarnOnce('getkey:' + e, '[CD] effect registry getKey failed: ' + e);
    }
    var targetIdStr = targetId == null ? '' : String(targetId);
    var removedCreateCafeCaffeinated = false;
    var unknownKept = 0;
    var it = effectList.iterator();
    while (it.hasNext()) {
      var pe = it.next();
      var state = cdPossibleEffectMatchState(pe, eff, targetId);
      if (state === 1) {
        it.remove();
        continue;
      }
      if (state === -1) {
        // createcafe 的食物效果 Supplier 在配置加载前会读 CafeConfig，取不到 effect id；
        // 该模组 iced coffee 的效果顺序固定为 [caffeinated, 风味]，目标是 createcafe:caffeinated 时移除第一个未知项。
        var supText = '';
        try {
          supText = String(pe.effectSupplier());
        } catch (e) {
          supText = '<unprintable>';
        }
        if (
          targetIdStr === 'createcafe:caffeinated' &&
          !removedCreateCafeCaffeinated &&
          supText.indexOf('createcafe') >= 0
        ) {
          it.remove();
          removedCreateCafeCaffeinated = true;
          cdprKjsInfoOnce(
            'createcafe-caffeinated',
            '[CD] removeEffect fallback: 已按 createcafe 效果顺序移除 createcafe:caffeinated（配置未加载无法读 id）'
          );
          continue;
        }
        unknownKept++;
      }
    }
    if (unknownKept > 0) {
      cdprKjsInfoOnce(
        'unknown-kept:' + targetIdStr,
        '[CD] removeEffect fallback: 目标 ' +
          targetIdStr +
          ' 保留了配置依赖 Supplier 的条目（配置加载前无法解析 effect id）'
      );
    }
  } catch (e2) {
    cdprKjsWarnOnce('fallback:' + e2, '[CD] removeEffect fallback failed: ' + e2);
  }
}

function cdRemoveFoodEffect(food, idOrEffect) {
  try {
    var eff2 = null;
    if (idOrEffect != null && typeof idOrEffect === 'object') {
      eff2 = idOrEffect;
    } else {
      var effId = cdprKjsRL.tryParse(String(idOrEffect));
      eff2 = effId ? cdprKjsEffectReg.get(effId) : null;
    }
    if (eff2 == null) return;
    try {
      food.removeEffect(eff2);
    } catch (err) {
      cdRemoveFoodEffectFallback(food, eff2);
    }
  } catch (err) {
    console.warn('[CD] removeEffect failed for ' + idOrEffect + ': ' + err);
  }
}

// 1.21 里物品不存在时 e.modify 会直接抛 "Failed to read ingredient"，这里统一兜住
function cdModify(e, id, fn) {
  // 数组形态（Rhino NativeArray）必须逐个拆开，否则整组解析失败
  if (id != null && typeof id !== 'string' && typeof id.length === 'number') {
    for (var i = 0; i < id.length; i++) {
      cdModify(e, id[i], fn);
    }
    return;
  }
  // e.modify 的物品解析延迟到事件结算才做，try/catch 兜不住，必须先自己判存在
  try {
    if (typeof id === 'string' && id.indexOf('#') !== 0) {
      var itemId = cdprKjsRL.tryParse(id);
      if (itemId == null || !cdprKjsItemReg.containsKey(itemId)) {
        console.warn('[CD] skip missing item ' + id);
        return;
      }
    }
  } catch (err) {
    console.warn('[CD] existence check failed for ' + id + ': ' + err);
    return;
  }
  try {
    e['modify'](id, fn);
  } catch (err) {
    console.warn('[CD] modify failed for ' + id + ': ' + err);
  }
}

ItemEvents.modification((e) => {
  // 抗火
  /**
   *
   * @param {Internal.Item} id
   */
  let fire_resistance = function (id) {
    cdModify(e, id, (item) => {});
  };
  // 食物修改为快速食用
  /**
   *
   * @param {Internal.Item} food
   */
  let food_fastToEat = function (food) {
    cdModify(e, food, (item) => {
      item.modifyFood((food) => {
        food.fastToEat();
      });
    });
  };
  // 食物修改,参数分别为食物id，饥饿值，饱和度
  /**
   *
   * @param {Internal.Item} food
   * @param {number} [hunger] 饥饿值,默认为3
   * @param {number} [saturation] 饱和度,默认为0.5,固定递进为0.5
   */
  let food_hungers = function (food, hunger, saturation) {
    hunger = hunger || 3;
    saturation = saturation || 0.5;
    cdModify(e, food, (item) => {
      item.modifyFood((food) => {
        food.nutrition(hunger);
        food.saturation(saturation / hunger);
      });
    });
  };
  // 食物效果修改,参数分别为食物id，效果id，持续时间（s），强度，获得效果的概率
  /**
   *
   * @param {Internal.Ingredient_} food
   * @param {Special.MobEffect} effect
   * @param {number} [duration] 以s为单位,若不填则默认为10s
   * @param {number} [strength] 实际值为strength+1,若不填则默认为0
   * @param {number} [probability] 概率,若不填则默认为1
   * @param {number} [overwrite] 是否覆盖原有效果，默认1；传入0时保留原有效果并追加
   */
  let food_effects = function (food, effect, duration, strength, probability, overwrite) {
    duration = duration || 10;
    strength = strength || 0;
    probability = probability || 1;
    overwrite = overwrite === undefined ? 1 : overwrite;
    cdModify(e, food, (item) => {
      if (overwrite === 0) {
        item.modifyFood((f) => f.effect(effect, 20 * duration, strength, probability));
        return;
      }
      item.modifyFood((food) => {
        food.effect(effect, 20 * duration, strength, probability);
      });
    });
  };
  // 食物效果移除
  /**
   *
   * @param {Internal.Ingredient_} food
   * @param {Special.MobEffect} effect
   */
  let remove_effects = function (food, effect) {
    cdModify(e, food, (item) => {
      item.modifyFood((food) => {
        cdRemoveFoodEffect(food, effect);
      });
    });
  };
  // 最大耐久度修改,物品id,最大耐久度
  /**
   *
   * @param {Internal.Item} item
   * @param {number} maxDamage
   */
  let maxDamage_change = function (item, maxDamage) {
    cdModify(e, item, (item) => {
      item.maxDamage = maxDamage;
    });
  };
  // 最大堆叠修改,物品id,最大堆叠数
  /**
   *
   * @param {Internal.Ingredient_} item
   * @param {number} maxStackSize 最大堆叠数,默认为64
   */
  let maxStackSize_change = function (item, maxStackSize) {
    cdModify(e, item, (item) => {
      item.maxStackSize = maxStackSize;
    });
  };

  // 红茶效果修改,食物id,持续时间（s）,强度
  /**
   *
   * @param {Internal.Ingredient_} food
   * @param {number} polyphenols_duration 时间以s为单位
   * @param {number} polyphenols_strength
   * @param {number} [sober_duration] 以s为单位,若不填则不添加
   * @param {number} [thick_duration] 以s为单位,若不填则不添加
   */
  let red_tea_effect = function (
    food,
    polyphenols_duration,
    polyphenols_strength,
    sober_duration,
    thick_duration
  ) {
    cdModify(e, food, (item) => {
      item.modifyFood((food) => {
        cdRemoveFoodEffect(food, 'farmersrespite:caffeinated');
        food.effect(
          'youkaishomecoming:tea_polyphenols',
          20 * polyphenols_duration,
          polyphenols_strength,
          1
        );
        if (sober_duration !== undefined) {
          food.effect('youkaishomecoming:sober', 20 * sober_duration, 0, 1);
        }
        if (thick_duration !== undefined) {
          food.effect('youkaishomecoming:thick', 20 * thick_duration, 0, 1);
        }
      });
    });
  };
  // 黄茶效果修改,食物id,持续时间（s）,强度
  /**
   *
   * @param {Internal.Ingredient_} food
   * @param {number} polyphenols_duration 时间以s为单位
   * @param {number} polyphenols_strength
   * @param {number} [sober_duration] 以s为单位,若不填则不添加
   * @param {number} [smoothing_duration] 以s为单位,若不填则不添加
   */
  let yellow_tea_effect = function (
    food,
    polyphenols_duration,
    polyphenols_strength,
    sober_duration,
    smoothing_duration
  ) {
    cdModify(e, food, (item) => {
      item.modifyFood((food) => {
        cdRemoveFoodEffect(food, 'minecraft:resistance');
        food.effect(
          'youkaishomecoming:tea_polyphenols',
          20 * polyphenols_duration,
          polyphenols_strength,
          1
        );
        if (sober_duration !== undefined) {
          food.effect('youkaishomecoming:sober', 20 * sober_duration, 0, 1);
        }
        if (smoothing_duration !== undefined) {
          food.effect('youkaishomecoming:smoothing', 20 * smoothing_duration, 0, 1);
        }
      });
    });
  };
  // 绿茶效果修改,食物id,持续时间（s）,强度
  /**
   *
   * @param {Internal.Ingredient_} food
   * @param {number} polyphenols_duration 时间以s为单位
   * @param {number} polyphenols_strength
   * @param {number} [sober_duration] 以s为单位,若不填则不添加
   * @param {number} [haste_duration] 以s为单位,若不填则不添加
   */
  let green_tea_effect = function (
    food,
    polyphenols_duration,
    polyphenols_strength,
    sober_duration,
    haste_duration
  ) {
    cdModify(e, food, (item) => {
      item.modifyFood((food) => {
        cdRemoveFoodEffect(food, 'minecraft:haste');
        food.effect(
          'youkaishomecoming:tea_polyphenols',
          20 * polyphenols_duration,
          polyphenols_strength,
          1
        );
        if (sober_duration !== undefined) {
          food.effect('youkaishomecoming:sober', 20 * sober_duration, 0, 1);
        }
        if (haste_duration !== undefined) {
          food.effect('minecraft:haste', 20 * haste_duration, 0, 1);
        }
      });
    });
  };

  // 咖啡效果修改,食物id,持续时间（s）,强度
  /**
   *
   * @param {Internal.Ingredient_} food
   * @param {number} caffeinated_duration 以s为单位
   * @param {number} caffeinated_strength
   * @param {number} [sober_duration] 以s为单位,若不填则不添加
   */
  let coffee_effect = function (food, caffeinated_duration, caffeinated_strength, sober_duration) {
    cdModify(e, food, (item) => {
      item.modifyFood((food) => {
        cdRemoveFoodEffect(food, 'createcafe:caffeinated');
        cdRemoveFoodEffect(food, 'youkaishomecoming:caffeinated');
        cdRemoveFoodEffect(food, 'youkaishomecoming:sober');
        food.effect(
          'farmersrespite:caffeinated',
          20 * caffeinated_duration,
          caffeinated_strength,
          1
        );
        if (sober_duration !== undefined) {
          food.effect('youkaishomecoming:sober', 20 * sober_duration, 0, 1);
        }
      });
    });
  };

  // 耐久修改
  maxDamage_change('butchercraft:apron', 240);
  maxDamage_change('butchercraft:gloves', 225);
  maxDamage_change('butchercraft:mask', 165);
  maxDamage_change('butchercraft:boots', 195);
  maxDamage_change('bakeries:bread_knife', 100);

  // 最大堆叠修改
  maxStackSize_change('ends_delight:chorus_fruit_popsicle', 64);
  maxStackSize_change('youkaishomecoming:milk_popsicle', 64);
  maxStackSize_change('youkaishomecoming:big_popsicle', 64);
  maxStackSize_change('createaddition:biomass', 64);
  const iceCreamItems = [
    'cosmopolitan:tricolored_ice_cream_sandwich',
    'cosmopolitan:enchanted_fruit_ice_cream',
    'cosmopolitan:classic_ice_cream',
    'cosmopolitan:peculiar_ice_cream',
    'neapolitan:mint_ice_cream',
    'cosmopolitan:carrot_ice_cream',
    'neapolitan:neapolitan_ice_cream',
    'collectorsreap:lime_ice_cream',
    'neapolitan:adzuki_ice_cream',
    'seasonals:pumpkin_ice_cream',
    'neapolitan:chocolate_ice_cream',
    'seasonals:beetroot_ice_cream',
    'neapolitan:strawberry_ice_cream',
    'seasonals:sweet_berry_ice_cream',
    'cosmopolitan:apple_ice_cream',
    'cosmopolitan:kabloom_ice_cream',
    'cosmopolitan:source_berry_ice_cream',
    'cosmopolitan:seasonal_ice_cream',
    'cosmopolitan:glow_berry_ice_cream',
    'neapolitan:banana_ice_cream',
    'neapolitan:vanilla_ice_cream',
    'collectorsreap:pomegranate_ice_cream',
  ].forEach((item) => {
    maxStackSize_change(item, 16);
  });

  //抗火
  fire_resistance('createmetallurgy:raw_wolframite_block');
  fire_resistance('createmetallurgy:wolframite_ore');
  fire_resistance('createmetallurgy:raw_tungsten');
  fire_resistance('createmetallurgy:crushed_raw_tungsten');
  fire_resistance('createmetallurgy:dirty_tungsten_dust');
  fire_resistance('createmetallurgy:tungsten_dust');

  // 食物修改为快速食用
  food_fastToEat('ends_delight:chorus_fruit_popsicle');
  food_fastToEat('fruitsdelight:blueberry_muffin');
  food_fastToEat('fruitsdelight:cranberry_muffin');
  food_fastToEat('bakeries:cup_cake');
  food_fastToEat('collectorsreap:portobello_quiche_slice');
  food_fastToEat('farmersdelight:chocolate_pie_slice');
  food_fastToEat('casualnessdelight:stargazy_pie_slice');
  food_fastToEat('casualnessdelight:quiche_lorraine_slice');
  food_fastToEat('farmersdelight:apple_pie_slice');
  food_fastToEat('farmersdelight:sweet_berry_cheesecake_slice');
  food_fastToEat('farmersrespite:rose_hip_pie_slice');
  food_fastToEat('collectorsreap:lime_pie_slice');
  food_fastToEat('cosmopolitan:water_pie_slice');
  food_fastToEat('dungeonsdelight:sculk_tart_slice');
  food_fastToEat('dungeonsdelight:spider_pie_slice');
  food_fastToEat('youkaishomecoming:tarte_lune_slice');
  food_fastToEat('trailandtales_delight:cherry_cheese_pie_slice');
  food_fastToEat('bakeries:egg_tart');
  food_fastToEat('fruitsdelight:fig_tart');
  food_fastToEat('fruitsdelight:lemon_tart');

  // 食物饱食度修改
  food_hungers('ratatouille:cake_base', 7, 4.5);
  food_hungers('casualnessdelight:cooked_donkey_meat', 6, 4.5);
  food_hungers('casualnessdelight:donkey_burger', 10, 6);
  food_hungers('casualnessdelight:roast_gluten', 5, 3);
  food_hungers('casualnessdelight:phantom_dumplings', 6, 2.5);
  food_hungers('casualnessdelight:bowl_of_paper_wrapped_fish', 6, 2.5);
  food_hungers('vintagedelight:oatmeal', 5, 2.5);
  food_hungers('casualnessdelight:fish_and_chips', 12, 6);
  food_hungers('casualnessdelight:fried_chicken_chip', 6, 4.5);
  food_hungers('create_confectionery:gingerbread_man', 6, 3.5);
  food_hungers('create_confectionery:gingerbread', 6, 3.5);
  food_hungers('vintagedelight:chocolate_nut_granola_bar', 5, 4);
  food_hungers('vintagedelight:fruity_granola_bar', 3, 2);
  food_hungers('vintagedelight:deluxe_granola_bar', 6, 6);
  food_hungers('create:blaze_cake', 10, 7);
  food_hungers('create:sweet_roll', 8, 6);
  food_hungers('alexscaves:fiddlehead', 1, 0.5);
  food_hungers('createcafe:oreo_half', 5, 5);
  food_hungers('createcafe:oreo_crushed', 5, 2.5);
  food_hungers('createcafe:oreo', 12, 18);
  food_hungers('createdelightcore:fugu_roll', 10, 10);
  food_hungers('silentsdelight:sculk_sensor_tendril_roll', 12, 9.8);
  food_hungers('farmersdelight:kelp_roll', 12, 9.8);
  food_hungers('silentsdelight:sculk_sensor_tendril_roll_slice', 6, 4.8);
  food_hungers('farmersdelight:kelp_roll_slice', 6, 4.8);
  food_hungers('culturaldelights:chicken_roll', 12, 23);
  food_hungers('culturaldelights:chicken_roll_slice', 4, 8);
  food_hungers('culturaldelights:midori_roll', 7, 10);
  food_hungers('culturaldelights:midori_roll_slice', 2.5, 3);
  food_hungers('alexscaves:deep_sea_sushi_roll', 14, 26);
  food_hungers('youkaishomecoming:california_roll_slice', 7, 7);
  food_hungers('youkaishomecoming:rainbow_roll_slice', 10, 13);
  food_hungers('minecraft:pumpkin_pie', 10, 12);
  food_hungers('collectorsreap:portobello_quiche_slice', 4, 3);
  food_hungers('farmersdelight:chocolate_pie_slice', 5, 3);
  food_hungers('casualnessdelight:stargazy_pie_slice', 5, 4);
  food_hungers('casualnessdelight:quiche_lorraine_slice', 6, 5);
  food_hungers('farmersdelight:apple_pie_slice', 2.5, 3);
  food_hungers('farmersdelight:sweet_berry_cheesecake_slice', 3, 4);
  food_hungers('farmersrespite:rose_hip_pie_slice', 2.5, 3);
  food_hungers('collectorsreap:lime_pie_slice', 2.5, 3);
  food_hungers('cosmopolitan:water_pie_slice', 2, 1);
  food_hungers('dungeonsdelight:sculk_tart_slice', 4, 3);
  food_hungers('dungeonsdelight:spider_pie_slice', 2, 1);
  food_hungers('youkaishomecoming:tarte_lune_slice', 2.5, 3);
  food_hungers('trailandtales_delight:cherry_cheese_pie_slice', 3, 4);
  food_hungers('bakeries:egg_tart', 8, 4);
  food_hungers('fruitsdelight:fig_tart', 8.5, 4.5);
  food_hungers('fruitsdelight:lemon_tart', 8, 4);
  food_hungers('brewinandchewin:pizza_slice', 4, 3);
  food_hungers('collectorsreap:tropical_shaved_ice', 3, 1);
  food_hungers('fruitsdelight:hamimelon_shaved_ice', 3, 1);
  food_hungers('neapolitan:strawberry_banana_smoothie', 3, 1);

  // 食物效果修改
  food_effects('culturaldelights:pufferfish_roll', 'minecraft:poison', 10);
  food_effects('culturaldelights:chicken_roll', 'farmersdelight:nourishment', 30);
  food_effects('culturaldelights:midori_roll', 'farmersdelight:nourishment', 30);
  food_effects('alexscaves:deep_sea_sushi_roll', 'farmersdelight:nourishment', 30);
  food_effects('alexscaves:deep_sea_sushi_roll', 'alexscaves:deepsight', 60);
  food_effects('silentsdelight:sculk_sensor_tendril_roll', 'farmersdelight:nourishment', 30);
  food_effects('silentsdelight:sculk_sensor_tendril_roll', 'silentsdelight:warden_sense', 10);
  food_effects('silentsdelight:sculk_sensor_tendril_roll_slice', 'silentsdelight:warden_sense', 10);
  food_effects('farmersdelight:kelp_roll', 'farmersdelight:nourishment', 30);
  food_effects('createdelightcore:fugu_roll', 'farmersdelight:nourishment', 60);
  food_effects('corn_delight:classic_corn_dog', 'minecraft:resistance', 10);
  food_effects('corn_delight:classic_corn_dog', 'minecraft:fire_resistance', 10);
  food_effects('vintagedelight:surstromming', 'minecraft:nausea', 60, 2);
  food_effects('culturaldelights:squid', 'minecraft:darkness', 6, 1);
  food_effects('mynethersdelight:ghast_dough', 'minecraft:levitation', 6, 1);
  food_effects('culturaldelights:pickle', 'farmersdelight:nourishment', 10, 1);
  food_effects('culturaldelights:cut_pickle', 'farmersdelight:nourishment', 15, 1);
  food_effects('create:blaze_cake', 'supplementaries:flammable', 60, 2);
  food_effects('create:blaze_cake', 'minecraft:strength', 30, 2);
  food_effects('abnormals_delight:chocolate_cake_slice', 'neapolitan:sugar_rush', 2, 1);
  food_effects('corn_delight:classic_corn_dog', 'minecraft:resistance', 10, 1);
  food_effects('corn_delight:classic_corn_dog', 'minecraft:fire_resistance', 10, 1);
  food_effects('create_confectionery:bar_of_caramel', 'alexscaves:sugar_rush', 10, 0, 0.04);
  food_effects('alexscaves:frostmint', 'neapolitan:berserking', 60);
  food_effects('alexscaves:peppermint_powder', 'neapolitan:berserking', 60);
  food_effects('alexscaves:candy_cane', 'neapolitan:berserking', 45);
  food_effects('createcafe:mint_iced_coffee', 'neapolitan:berserking', 60);
  food_effects('abnormals_delight:mint_cake_slice', 'neapolitan:berserking');
  food_effects('alexscaves:small_peppermint', 'neapolitan:berserking', 45);
  food_effects('alexscaves:large_peppermint', 'neapolitan:berserking', 120);
  food_effects('alexscaves:fiddlehead', 'minecraft:poison', 5, 0, 0.2);
  food_effects('farmersrespite:rose_hip_pie_slice', 'minecraft:regeneration', 5);
  food_effects('trailandtales_delight:cherry_cheese_pie_slice', 'minecraft:regeneration', 10);
  food_effects('cosmopolitan:sunny_ice_cream_sandwich', 'collectorsreap:rebound', 80, 1);
  food_effects('cosmopolitan:sunny_ice_cream_sandwich', 'neapolitan:vanilla_scent');
  //紫颂果食物传送效果
  food_effects('ends_delight:chorus_fruit_milk_tea', 'fruitsdelight:chorus', 0.05);
  food_effects('ends_delight:bubble_tea', 'fruitsdelight:chorus', 0.05);
  food_effects('ends_delight:chorus_cookie', 'fruitsdelight:chorus', 0.05);
  food_effects('createdelightcore:chorus_cookie_dough', 'fruitsdelight:chorus', 0.05);
  food_effects('ends_delight:chorus_fruit_grain', 'fruitsdelight:chorus', 0.05);
  food_effects('ends_delight:chorus_flower_pie', 'fruitsdelight:chorus', 0.05);
  food_effects('ends_delight:chorus_flower_tea', 'fruitsdelight:chorus', 0.05);
  food_effects('ends_delight:chorus_fruit_pie_slice', 'fruitsdelight:chorus', 0.05);
  food_effects('cosmopolitan:chorus_fruit_popsicle_double', 'fruitsdelight:chorus', 0.05);
  //冰棍抗火效果
  food_effects('youkaishomecoming:milk_popsicle', 'minecraft:fire_resistance', 10);
  food_effects('fruitsdelight:hamimelon_popsicle', 'minecraft:fire_resistance', 10);
  food_effects('fruitsdelight:kiwi_popsicle', 'minecraft:fire_resistance', 10);
  food_effects('youkaishomecoming:big_popsicle', 'minecraft:fire_resistance', 10);
  food_effects('mynethersdelight:tear_popsicle', 'minecraft:fire_resistance', 10);
  food_effects('farmersdelight:melon_popsicle', 'minecraft:fire_resistance', 10);
  food_effects('ends_delight:chorus_fruit_popsicle', 'minecraft:fire_resistance', 10);
  food_effects('casualnessdelight:green_tongue', 'minecraft:fire_resistance', 10);
  food_effects('collectorsreap:lime_popsicle', 'minecraft:fire_resistance', 10);
  food_effects('cosmopolitan:berry_popsicle', 'minecraft:fire_resistance', 10);
  food_effects('createdelightcore:empty_popsicle', 'minecraft:fire_resistance', 10);
  food_effects('cosmopolitan:gamblers_popsicle', 'minecraft:fire_resistance', 10);
  food_effects('corn_delight:corn_popsicle', 'minecraft:fire_resistance', 10);
  food_effects('cosmopolitan:berry_popsicle_double', 'minecraft:fire_resistance', 20);
  food_effects('cosmopolitan:chorus_fruit_popsicle_double', 'minecraft:fire_resistance', 20);
  food_effects('cosmopolitan:lime_popsicle_double', 'minecraft:fire_resistance', 20);
  // 发光鱿鱼效果修改
  remove_effects('culturaldelights:glow_squid', 'minecraft:glowing');
  food_effects('culturaldelights:glow_squid', 'minecraft:glowing', 6, 1, 1);
  //软糖效果
  remove_effects('collectorsreap:lime_gummy', 'collectorsreap:corrosion');
  food_effects('collectorsreap:lime_gummy', 'collectorsreap:corrosion', 10, 2, 1);
  remove_effects('collectorsreap:pomegranate_gummy', 'collectorsreap:volatility');
  food_effects('collectorsreap:pomegranate_gummy', 'collectorsreap:volatility', 10, 2, 1);
  remove_effects('collectorsreap:apple_gummy', 'farmersdelight:comfort');
  food_effects('collectorsreap:apple_gummy', 'cosmopolitan:exuberant', 10, 2, 1);
  remove_effects('collectorsreap:glow_berry_gummy', 'minecraft:glowing');
  food_effects('collectorsreap:glow_berry_gummy', 'cosmopolitan:tracer', 10, 2, 1);
  remove_effects('collectorsreap:melon_gummy', 'minecraft:absorption');
  food_effects('collectorsreap:melon_gummy', 'minecraft:regeneration', 10, 2, 1);
  remove_effects('collectorsreap:vanilla_gummy', 'neapolitan:vanilla_scent');
  food_effects('collectorsreap:vanilla_gummy', 'neapolitan:vanilla_scent', 10, 2, 1);
  remove_effects('collectorsreap:adzuki_gummy', 'neapolitan:harmony');
  food_effects('collectorsreap:adzuki_gummy', 'neapolitan:harmony', 10, 2, 1);
  remove_effects('collectorsreap:pumpkin_gummy', 'minecraft:saturation');
  //奥利奥效果
  food_effects('createcafe:oreo', 'minecraft:speed', 20, 1, 1);
  food_effects('createcafe:oreo', 'minecraft:regeneration', 20, 1, 1);
  food_effects('createcafe:oreo', 'minecraft:resistance', 20, 1, 1);
  food_effects('createcafe:oreo', 'minecraft:fire_resistance', 20, 1, 1);
  food_effects('createcafe:oreo', 'minecraft:absorption', 20, 1, 1);
  //逆天饱和效果修改
  remove_effects('bakeries:whole_wheat_bagel', 'minecraft:saturation');
  remove_effects('cosmopolitan:mashed_potato', 'minecraft:saturation');
  food_effects('cosmopolitan:mashed_potato', 'farmersdelight:nourishment', 30, 0, 1);
  remove_effects('cosmopolitan:mashed_potato_cone', 'minecraft:saturation');
  food_effects('cosmopolitan:mashed_potato_cone', 'farmersdelight:nourishment', 30, 0, 1);
  remove_effects('youkaishomecoming:shinnko_maki', 'minecraft:saturation');
  food_effects('youkaishomecoming:shinnko_maki', 'farmersdelight:nourishment', 30, 0, 1);
  remove_effects('youkaishomecoming:kappa_maki', 'minecraft:saturation');
  food_effects('youkaishomecoming:kappa_maki', 'farmersdelight:nourishment', 30, 0, 1);
  remove_effects('youkaishomecoming:tekka_maki', 'minecraft:saturation');
  food_effects('youkaishomecoming:tekka_maki', 'farmersdelight:nourishment', 30, 0, 1);
  remove_effects('youkaishomecoming:egg_futomaki', 'minecraft:saturation');
  food_effects('youkaishomecoming:egg_futomaki', 'farmersdelight:nourishment', 30, 0, 1);
  remove_effects('youkaishomecoming:salmon_futomaki', 'minecraft:saturation');
  food_effects('youkaishomecoming:salmon_futomaki', 'farmersdelight:nourishment', 30, 0, 1);
  remove_effects('youkaishomecoming:rainbow_futomaki', 'minecraft:saturation');
  food_effects('youkaishomecoming:rainbow_futomaki', 'farmersdelight:nourishment', 30, 0, 1);
  (remove_effects('createcafe:banana_iced_coffee', 'minecraft:saturation'),
    food_effects('createcafe:banana_iced_coffee', 'neapolitan:agility', 30));
  (remove_effects('createcafe:caramel_iced_coffee', 'minecraft:saturation'),
    food_effects('createcafe:caramel_iced_coffee', 'farmersdelight:nourishment', 30, 0, 1));
  (remove_effects('createcafe:coconut_iced_coffee', 'minecraft:water_breathing'),
    food_effects('createcafe:coconut_iced_coffee', 'minecraft:water_breathing', 60, 0, 1));

  // 螃蟹料理：横行霸道
  food_effects('crabbersdelight:crab_legs', 'youkaishomecoming:craby', 30, 0, 0.05, 0);
  food_effects('crabbersdelight:crab_cakes', 'youkaishomecoming:craby', 300, 0, 1, 0);
  food_effects('collectorsreap:chieftain_claw', 'youkaishomecoming:craby', 45, 1, 0.5, 0);
  food_effects('collectorsreap:chieftain_leg', 'youkaishomecoming:craby', 45, 1, 0.125, 0);
  food_effects('collectorsreap:chieftain_crab_meat', 'youkaishomecoming:craby', 45, 1, 0.1666, 0);
  food_effects('collectorsreap:crab_miso', 'youkaishomecoming:craby', 45, 1, 0.5, 0);
  food_effects('collectorsreap:crab_noodles', 'youkaishomecoming:craby', 300, 0, 1, 0);
  food_effects('collectorsreap:crab_lasagna', 'youkaishomecoming:craby', 300, 0, 1, 0);
  food_effects('collectorsreap:buttered_legs', 'youkaishomecoming:craby', 300, 0, 1, 0);
  food_effects('collectorsreap:sea_wrap', 'youkaishomecoming:craby', 450, 1, 1, 0);
  food_effects('collectorsreap:land_and_sea_burger', 'youkaishomecoming:craby', 450, 1, 1, 0);

  //咖啡效果
  coffee_effect('createcafe:strawberry_iced_coffee', 600, 0, 600);
  coffee_effect('createcafe:vanilla_iced_coffee', 600, 0, 600);
  coffee_effect('createcafe:mint_iced_coffee', 600, 0, 600);
  coffee_effect('createcafe:caramel_iced_coffee', 600, 0, 600);
  coffee_effect('createcafe:banana_iced_coffee', 600, 0, 600);
  coffee_effect('createcafe:coconut_iced_coffee', 600, 0, 600);
  coffee_effect('createcafe:iced_coffee', 150, 2, 150);
  coffee_effect('createcafe:iced_coffee_milk', 300, 1, 300);
  coffee_effect('youkaishomecoming:coffee_mochi', 150, 0, 150);
  coffee_effect('trailandtales_delight:ancient_coffee', 300, 1, 300);
  coffee_effect('youkaishomecoming:americano', 150, 0, 150);
  coffee_effect('youkaishomecoming:espresso', 300, 2, 300);
  coffee_effect('youkaishomecoming:ristretto', 300, 3, 300);
  coffee_effect('youkaishomecoming:affogato', 300, 2, 300);
  coffee_effect('youkaishomecoming:con_panna', 300, 3, 300);
  coffee_effect('youkaishomecoming:macchiato', 300, 2, 300);
  coffee_effect('youkaishomecoming:cappuccino', 300, 2, 300);
  coffee_effect('youkaishomecoming:latte', 300, 2, 300);
  coffee_effect('youkaishomecoming:mocha', 300, 2, 300);
  coffee_effect('createcafe:coffee_fruit', 10, 0);
  coffee_effect('createcafe:coffee_beans', 10, 0);
  coffee_effect('createcafe:roasted_coffee_beans', 20, 0, 20);
  coffee_effect('createcafe:coffee_grounds', 30, 0, 30);
  coffee_effect('farmersrespite:coffee_cake_slice', 150, 0, 150);
  coffee_effect('collectorsreap:limbo_brew', 150, 0, 150);
  coffee_effect('collectorsreap:long_limbo_brew', 200, 0, 200);
  coffee_effect('collectorsreap:strong_limbo_brew', 100, 1, 100);

  // 红茶效果
  red_tea_effect('farmersrespite:black_tea', 60, 0, 60, 30);
  red_tea_effect('collectorsreap:pomegranate_black_tea', 60, 0, 60, 30);
  red_tea_effect('collectorsreap:black_tea_gummy', 20, 2, 20, 10);
  red_tea_effect('ends_delight:chorus_fruit_milk_tea', 45, 0, 45, 20);
  red_tea_effect('ends_delight:bubble_tea', 45, 0, 45, 20);
  red_tea_effect('fruitsdelight:mango_tea', 45, 0, 45, 20);
  red_tea_effect('createcafe:banana_milk_tea', 45, 0, 45, 20);
  red_tea_effect('createcafe:cherry_milk_tea', 45, 0, 45, 20);
  red_tea_effect('createcafe:strawberry_milk_tea', 45, 0, 45, 20);
  red_tea_effect('createcafe:mango_milk_tea', 45, 0, 45, 20);
  red_tea_effect('createcafe:peach_milk_tea', 45, 0, 45, 20);
  red_tea_effect('createcafe:blueberry_milk_tea', 45, 0, 45, 20);
  red_tea_effect('createcafe:sweetberry_milk_tea', 45, 0, 45, 20);
  red_tea_effect('createcafe:avocado_milk_tea', 45, 0, 45, 20);
  red_tea_effect('createcafe:vanilla_milk_tea', 45, 0, 45, 20);
  red_tea_effect('createcafe:oreo_milk_tea', 45, 0, 45, 20);
  red_tea_effect('createcafe:pomegranate_milk_tea', 45, 0, 45, 20);
  red_tea_effect('createcafe:coconut_milk_tea', 45, 0, 45, 20);
  red_tea_effect('collectorsreap:vernal_purge', 45, 0, 45, 20);
  red_tea_effect('collectorsreap:strong_vernal_purge', 30, 1, 30, 30);
  cdModify(e, 'farmersrespite:black_cod', (item) => {
    item.modifyFood((food) => {
      cdRemoveFoodEffect(food, 'farmersrespite:caffeinated');
      food.effect('youkaishomecoming:thick', 600, 0, 1);
    });
  });

  // 乌龙茶效果
  yellow_tea_effect('farmersrespite:yellow_tea', 60, 0, 60, 30);
  yellow_tea_effect('trailandtales_delight:torchflower_tea', 45, 0, 45, 20);
  yellow_tea_effect('trailandtales_delight:cherry_petal_tea', 45, 0, 45, 20);
  yellow_tea_effect('fruitsdelight:hawberry_tea', 45, 0, 45, 20);
  yellow_tea_effect('fruitsdelight:peach_tea', 45, 0, 45, 20);
  yellow_tea_effect('createcafe:lychee_milk_tea', 45, 0, 45, 20);
  yellow_tea_effect('createcafe:pumpkin_milk_tea', 45, 0, 45, 20);
  yellow_tea_effect('createcafe:kiwi_milk_tea', 45, 0, 45, 20);
  yellow_tea_effect('createcafe:orange_milk_tea', 45, 0, 45, 20);
  yellow_tea_effect('createcafe:persimmon_milk_tea', 45, 0, 45, 20);
  yellow_tea_effect('createcafe:durian_milk_tea', 45, 0, 45, 20);
  yellow_tea_effect('collectorsreap:yellow_tea_gummy', 20, 2, 20, 10);
  yellow_tea_effect('collectorsreap:sweet_recovery', 60, 0, 60, 30);
  yellow_tea_effect('collectorsreap:long_sweet_recovery', 90, 0, 90, 45);
  yellow_tea_effect('collectorsreap:strong_sweet_recovery', 30, 1, 30, 30);
  // 绿茶效果
  green_tea_effect('farmersrespite:green_tea', 60, 1, 60, 30);
  green_tea_effect('collectorsreap:lime_green_tea', 45, 0, 45, 20);
  green_tea_effect('fruitsdelight:mangosteen_tea', 45, 0, 45, 20);
  green_tea_effect('trailandtales_delight:pitcher_plant_tea', 45, 0, 45, 20);
  green_tea_effect('fruitsdelight:lychee_cherry_tea', 45, 0, 45, 20);
  green_tea_effect('createcafe:lemon_milk_tea', 45, 0, 45, 20);
  green_tea_effect('createcafe:fig_milk_tea', 45, 0, 45, 20);
  green_tea_effect('createcafe:grape_milk_tea', 45, 0, 45, 20);
  green_tea_effect('createcafe:pineapple_milk_tea', 45, 0, 45, 20);
  green_tea_effect('createcafe:apple_milk_tea', 45, 0, 45, 20);
  green_tea_effect('createcafe:blood_orange_milk_tea', 45, 0, 45, 20);
  green_tea_effect('createcafe:watermelon_milk_tea', 45, 0, 45, 20);
  green_tea_effect('createcafe:lime_milk_tea', 45, 0, 45, 20);
  green_tea_effect('farmersrespite:green_tea_cookie', 20, 0, 20, 10);
  green_tea_effect('createdelightcore:green_tea_cookie_dough', 10, 0);
  cdModify(e, 'collectorsreap:green_tea_gummy', (item) => {
    item.modifyFood((food) => {
      cdRemoveFoodEffect(food, 'minecraft:haste');
      food.effect('youkaishomecoming:tea_polyphenols', 400, 2, 1);
      food.effect('youkaishomecoming:sober', 400, 0, 1);
      food.effect('minecraft:haste', 200, 2, 1);
    });
  });

  //合成后返还酒瓶
  cdModify(
    e,
    [
      'vinery:apple_juice',
      'vinery:mead',
      'vinery:apple_cider',
      'vinery:apple_wine',
      'vinery:mellohi_wine',
      'vinery:glowing_wine',
      'vinery:solaris_wine',
      'vinery:noir_wine',
      'vinery:red_wine',
      'vinery:strad_wine',
      'vinery:cherry_wine',
      'vinery:cristel_wine',
      'vinery:creepers_crush',
      'vinery:kelp_cider',
      'vinery:lilitu_wine',
      'vinery:jo_special_mixture',
      'vinery:eiswein',
      'vinery:aegis_wine',
      'vinery:bolvar_wine',
      'vinery:chorus_wine',
      'vinery:villagers_fright',
      'vinery:clark_wine',
      'vinery:magnetic_wine',
      'vinery:stal_wine',
      'vinery:chenet_wine',
      'vinery:bottle_mojang_noir',
      'vinery:jellie_wine',
    ],
    (item) => {
      item.setCraftingRemainder(Item.of('vinery:wine_bottle').item);
    }
  );
});
