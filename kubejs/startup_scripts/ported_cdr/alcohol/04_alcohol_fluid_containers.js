// priority: 1050
function cdprRegisterContainers(drink) {
  if (!global.CDStartupJavaClasses.$ItemFluidContainers) return;
  if (drink.cgt || !drink.fluid || !drink.item) return;
  // 1.21.1 / KubeJS 2101：startup 加载期 BuiltInRegistries.FLUID 尚未冻结，
  // 这里不再预检流体是否存在；ItemFluidContainers.registerIfPresent 自身会在
  // FMLLoadCompleteEvent 时检查并跳过缺失流体的条目。
  try {
    global.CDStartupJavaClasses.$ItemFluidContainers.registerIfPresent(
      drink.item,
      drink.fluid,
      drink.amount,
      drink.container
    );
  } catch (e) {
    console.warn('[CDPRCA 3B] container failed ' + drink.item + ': ' + e);
  }
}
if (global.CDAlcoholDrinks)
  global.CDAlcoholDrinks.concat([global.CDVinegar]).forEach(cdprRegisterContainers);
cdprRegisterContainers({
  item: 'kaleidoscope_world_liquor:cola',
  fluid: 'createdelightcore:cola',
  amount: 250,
  container: 'minecraft:glass_bottle',
});
cdprRegisterContainers({
  item: 'kaleidoscope_world_liquor:tonic_water',
  fluid: 'createdelightcore:tonic_water',
  amount: 250,
  container: 'minecraft:glass_bottle',
});

// [K3 同类] Rhino 会把函数体内的 const 提升到共享作用域，函数被多次调用就会报 redeclaration of var ...
// 这里把 Java 类缓存到文件顶层，函数体内只用 var。
var cdprCgtDrinkCatalog = null;
var cdprCgtFluids = null;
try {
  cdprCgtDrinkCatalog = Java.loadClass(
    'com.yision.creategearsandtavern.content.fluids.drink.CGTDrinkCatalog'
  );
  cdprCgtFluids = Java.loadClass('com.yision.creategearsandtavern.registry.CGTFluids');
} catch (e) {
  console.warn('[CDPRCA 3B] CGT drink catalog class load failed: ' + e);
}

global.CDAlcoholFluidId = (drink) => {
  if (!drink.cgt || drink.fluid) return drink.fluid;
  if (cdprCgtDrinkCatalog == null || cdprCgtFluids == null) return null;
  try {
    var definition = cdprCgtDrinkCatalog.byItem(Item.of(drink.item).getItem());
    var entry = definition == null ? null : cdprCgtFluids.getEntry(definition.drinkId());
    if (entry == null) return null;
    var id = global.CDStartupJavaClasses.ForgeRegistries.FLUID.getKey(entry.source());
    return id == null ? null : id.toString();
  } catch (e) {
    console.warn('[CDPRCA 3B] fluid id lookup failed for ' + drink.item + ': ' + e);
    return null;
  }
};

StartupEvents.postInit(() => {
  if (!global.CDAlcoholDrinks) return;
  global.CDAlcoholDrinks.filter((drink) => drink.cgt).forEach((drink) => {
    drink.fluid = global.CDAlcoholFluidId(drink);
    if (!drink.fluid) return;
    if (drink.drunk !== false && global.CDStartupJavaClasses.$AlcoholDrinks) {
      try {
        global.CDStartupJavaClasses.$AlcoholDrinks.registerFluid(drink.fluid);
      } catch (e) {
        console.warn('[CDPRCA 3B] registerFluid failed for ' + drink.fluid + ': ' + e);
      }
    }
  });
});
