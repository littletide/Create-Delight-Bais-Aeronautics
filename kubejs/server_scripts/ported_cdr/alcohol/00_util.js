// priority: 950
// [CDPRCA 3B] 1.21.1 酒类配方助手：全部走 event.custom + 严格存在性校验，缺物品/流体只跳过不刷 ERROR。
// 注意：Rhino 下函数体内不要使用 const/let（重复调用会被判为 redeclaration），统一用 var。

function cdAlcoholBarrelBatch(event, item, container, brew) {
  try {
    if (!brew) return;
    var itemId = String(item);
    var containerId = String(container);
    if (!cdItemExists(itemId) || !cdItemExists(containerId)) return;
    var base = String(brew.base);
    if (!cdFluidExists(base)) {
      cdSkipRecipe('barrel', 'missing fluid ' + base);
      return;
    }
    var ings = [];
    var rawList = brew.ingredients || [];
    for (var i = 0; i < rawList.length; i++) {
      var s = String(rawList[i]);
      if (s.charAt(0) === '#') {
        if (!cd_tag_ok(s)) {
          cdSkipRecipe('barrel', 'empty tag ' + s);
          return;
        }
        ings.push({ tag: s.slice(1) });
      } else {
        if (!cdItemExists(s)) {
          cdSkipRecipe('barrel', 'missing item ' + s);
          return;
        }
        ings.push({ item: s });
      }
    }
    event
      .custom({
        type: 'kaleidoscope_tavern:barrel',
        carrier: { item: containerId },
        fluid: base,
        ingredients: ings,
        result: { id: itemId, count: brew.servings || 1 },
        unit_time: brew.unitTime || 2400,
      })
      .id(String(brew.id).replace(/^createdelight:/, 'createdelightcore:'));
  } catch (e) {
    console.warn('[CDPRCA 3B] barrel failed ' + (brew && brew.id) + ': ' + e);
  }
}

function cdAlcoholPressing(event, fluid, ingredient, amount) {
  try {
    if (!cdFluidExists(fluid) || !cd_ing_ok(ingredient)) return false;
    var body = {
      type: 'kaleidoscope_tavern:pressing_tub',
      fluid: String(fluid),
      ingredient: cdIngredientJson(ingredient),
    };
    if (amount && Number(amount) !== 125) body.fluid_amount = Number(amount);
    return body;
  } catch (e) {
    return null;
  }
}

function cdAlcoholPressingRecipe(event, fluid, ingredient, amount, id) {
  try {
    var body = cdAlcoholPressing(event, fluid, ingredient, amount);
    if (!body) return;
    event.custom(body).id(String(id));
  } catch (e) {
    console.warn('[CDPRCA 3B] pressing failed ' + id + ': ' + e);
  }
}

function cdAlcoholShaker(event, result, ingredients, id) {
  try {
    if (!cdItemExists(result)) return;
    var ings = [];
    for (var i = 0; i < ingredients.length; i++) {
      var raw = ingredients[i];
      if (!cd_ing_ok(raw)) {
        cdSkipRecipe('shaker', 'missing ' + raw);
        return;
      }
      ings.push(cdIngredientJson(raw));
    }
    event
      .custom({
        type: 'kaleidoscope_tavern:shaker',
        ingredients: ings,
        result: { id: String(result), count: 1 },
      })
      .id(String(id));
  } catch (e) {
    console.warn('[CDPRCA 3B] shaker failed ' + id + ': ' + e);
  }
}

function cdAlcoholPouring(event, item, fluid, container, amount, path) {
  try {
    var itemId = String(item),
      fluidId = String(fluid),
      cid = String(container || 'minecraft:glass_bottle');
    var amt = Number(amount || 250);
    if (!cdItemExists(itemId) || !cdItemExists(cid) || !cdFluidExists(fluidId)) return;
    event
      .custom({
        type: 'brewinandchewin:keg_pouring',
        fluid: { id: fluidId, amount: amt },
        container: { id: cid, count: 1 },
        output: { id: itemId, count: 1 },
        unit: 'millibuckets',
        strict: false,
        filling: true,
      })
      .id('createdelightcore:pouring/' + path);
  } catch (e) {
    console.warn('[CDPRCA 3B] pouring failed ' + path + ': ' + e);
  }
}

function cdJeedEffectProvider(event, effect, sources) {
  if (!Platform.isLoaded('jeed')) return null;
  sources = sources || {};
  var providers = (sources.providers || []).map(function (p) {
    return cdIngredientJson(p);
  });
  var body = {
    type: 'jeed:effect_provider',
    effect: String(effect),
    providers: providers,
    effect_providers: sources.effect_providers || [],
    fluid_providers: sources.fluid_providers || [],
  };
  try {
    return event.custom(body);
  } catch (e) {
    console.warn('[CDPRCA 3B] jeed recipe failed ' + effect + ': ' + e);
    return null;
  }
}
