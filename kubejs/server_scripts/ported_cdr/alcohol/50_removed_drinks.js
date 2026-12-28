// priority: -1100
// [CDPRCA 3B] 旧酒退役：统一清单不生成旧物流配方，这里清理上游数据中的输入/输出并做迁移。
const retiredDrinkItems = global.CDRetiredDrinkItems || [];
const removedWineCups = global.CDRemovedWineCups || [];

const retiredDrinkFluidSources = [
  'farmersrespite:apple_cider',
  'farmersrespite:strong_apple_cider',
  'farmersrespite:long_apple_cider',
  'create_central_kitchen:apple_cider',
  'youkaishomecoming:dassai',
  'youkaishomecoming:mead',
  'brewinandchewin:mead',
  'brewinandchewin:vodka',
  'brewinandchewin:bloody_mary',
  'brewinandchewin:rice_wine',
  'northeast_china_delight:kvass',
].concat(removedWineCups);
const retiredDrinkFluidLookup = (() => {
  try {
    return {
      registry: global.CDServerJavaClasses.$ForgeRegistries.FLUID,
      rl: global.CDServerJavaClasses.$ResourceLocation,
      flow: global.CDServerJavaClasses.$FlowingFluid,
    };
  } catch (e) {
    console.warn('[removed_drinks] fluid registry resolve failed: ' + e);
    return null;
  }
})();

// [K3 同类] 函数体内不再写 const（Rhino 提升后重复调用会报 redeclaration of var registry）
function retiredDrinkFluidIds() {
  var fluids = retiredDrinkFluidSources.slice();
  if (retiredDrinkFluidLookup == null) return fluids;
  try {
    var registry = retiredDrinkFluidLookup.registry;
    var rl = retiredDrinkFluidLookup.rl;
    var flow = retiredDrinkFluidLookup.flow;
    retiredDrinkFluidSources.forEach((id) => {
      // 1.21 Registry 没有 getValue，按 id 取用 get(ResourceLocation)
      var fluid = registry.get(rl.tryParse(id));
      if (flow && fluid instanceof flow) {
        var flowingId = registry.getKey(fluid.getFlowing());
        if (flowingId) fluids.push(flowingId.toString());
      }
    });
  } catch (e) {
    console.warn('[removed_drinks] flowing fluid id lookup failed: ' + e);
  }
  return fluids;
}

ServerEvents.recipes((event) => {
  const removed = retiredDrinkItems.concat(retiredDrinkFluidIds()).map((id) => '"' + id + '"');
  const ids = [];
  event.forEachRecipe({}, (recipe) => {
    const json = recipe.json.toString();
    if (removed.some((id) => json.indexOf(id) !== -1)) ids.push(recipe.getId().toString());
  });
  remove_recipes_id(event, ids);
});

ServerEvents.tags('item', (event) => {
  const existingDrinkItems = [];
  const missingDrinkItems = [];
  retiredDrinkItems.forEach((id) => {
    if (Item.exists(id)) existingDrinkItems.push(id);
    else missingDrinkItems.push(id);
  });
  if (missingDrinkItems.length) {
    console.warn('[removed_drinks] 标签清理跳过不存在的旧饮品: ' + missingDrinkItems.join(', '));
  }
  if (existingDrinkItems.length) event.removeAllTagsFrom(existingDrinkItems);
});

ServerEvents.tags('fluid', (event) => {
  const fluids = retiredDrinkFluidIds().filter((id) => cdFluidExists(id));
  if (fluids.length) {
    event.removeAllTagsFrom(fluids);
    event.add('c:hidden_from_recipe_viewers', fluids);
  }
});

ServerEvents.tags('block', (event) => {
  const cups = removedWineCups.map((id) => id + '_bottle').filter((id) => cdItemExists(id));
  if (cups.length) event.removeAllTagsFrom(cups);
});

const retiredDrinkReplacements = {
  'northeast_china_delight:kvass': 'kaleidoscope_world_liquor:kwas_chlebowy',
  'farmersdelight:apple_cider': 'kaleidoscope_fruit_brew:apple_cider',
  'farmersrespite:strong_apple_cider': 'kaleidoscope_fruit_brew:apple_cider',
  'farmersrespite:long_apple_cider': 'kaleidoscope_fruit_brew:apple_cider',
  'youkaishomecoming:dassai': 'kaleidoscope_world_liquor:dassai',
  'youkaishomecoming:mead': 'kaleidoscope_tavern:honey_wine',
  'brewinandchewin:mead': 'kaleidoscope_tavern:honey_wine',
  'brewinandchewin:vodka': 'kaleidoscope_tavern:vodka',
  'brewinandchewin:bloody_mary': 'kaleidoscope_tavern:bloody_mary',
  'brewinandchewin:rice_wine': 'youkaishomecoming:hakutsuru',
  'dungeonsdelight:liveroot_beer': 'cosmopolitan:root_beer',
  'youkaishomecoming:red_wine': 'kaleidoscope_tavern:wine',
  'youkaishomecoming:red_wine_bottle': 'kaleidoscope_tavern:wine',
  'youkaishomecoming:white_wine': 'kaleidoscope_tavern:riesling_dry_white',
  'youkaishomecoming:white_wine_bottle': 'kaleidoscope_tavern:riesling_dry_white',
  'youkaishomecoming:burgundy': 'kaleidoscope_tavern:carignan',
  'youkaishomecoming:burgundy_bottle': 'kaleidoscope_tavern:carignan',
  'youkaishomecoming:champagne': 'kaleidoscope_tavern:champagne',
  'youkaishomecoming:champagne_bottle': 'kaleidoscope_tavern:champagne',
  'youkaishomecoming:van_allen': 'kaleidoscope_tavern:luminous_bride',
  'youkaishomecoming:van_allen_bottle': 'kaleidoscope_tavern:luminous_bride',
};

LootJS.modifiers((event) => {
  var modifier = event.addTableModifier(/.*/);
  Object.keys(retiredDrinkReplacements).forEach((oldItem) => {
    var replacement = retiredDrinkReplacements[oldItem];
    if (!Item.exists(oldItem)) {
      console.warn('[removed_drinks] skip old missing: ' + oldItem);
      return;
    }
    if (!Item.exists(replacement)) {
      console.warn('[removed_drinks] skip replacement missing: ' + oldItem + ' -> ' + replacement);
      return;
    }
    modifier.replaceLoot(oldItem, replacement, true);
  });
});

if (typeof MoreJS !== 'undefined' && MoreJS.villagerTrades) {
  MoreJS.villagerTrades((event) => {
    try {
      if (typeof TradeUtil !== 'undefined' && TradeUtil.removeVillagerTradesByItems)
        TradeUtil.removeVillagerTradesByItems(event, retiredDrinkItems);
      var BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
      var ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');
      var addTradeIfReady = function (profession, level, price, item) {
        try {
          var rl = ResourceLocation.tryParse(profession);
          if (!rl || !BuiltInRegistries.VILLAGER_PROFESSION.containsKey(rl)) {
            console.info('[CDPRCA 3B] villager profession not registered, skipped: ' + profession);
            return;
          }
          if (Item.exists(item)) {
            event.addTrade(profession, level, [price], item).maxUses(12).villagerExperience(30);
          } else {
            console.warn('[CDPRCA 3B] villager trade item missing, skipped: ' + item);
          }
        } catch (e) {
          console.warn('[CDPRCA 3B] villager trade skipped for ' + profession + ': ' + e);
        }
      };
      addTradeIfReady(
        'northeast_china_delight:side_dish_merchant',
        5,
        '8x createdelightcore:copper_coin',
        'kaleidoscope_world_liquor:kwas_chlebowy'
      );
      addTradeIfReady(
        'chefsdelight:delightcook',
        3,
        '2x createdelightcore:copper_coin',
        'kaleidoscope_fruit_brew:apple_cider'
      );
    } catch (e) {
      console.warn('[CDPRCA 3B] villager trades skipped: ' + e);
    }
  });
} else {
  console.warn('[CDPRCA 3B] MoreJS villagerTrades 不可用，跳过退役饮品村民交易处理');
}
