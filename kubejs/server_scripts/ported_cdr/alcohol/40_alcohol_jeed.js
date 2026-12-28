ServerEvents.recipes((event) => {
  if (!Platform.isLoaded('jeed')) return;
  var provider = cdJeedEffectProvider(event, 'youkaishomecoming:drunk', {
    providers: ['#createdelightcore:order/wine'],
    fluid_providers: (global.CDAlcoholDrinks || [])
      .filter(
        (drink) => drink.drunk !== false && Item.exists(drink.item) && cdFluidExists(drink.fluid)
      )
      .map((drink) => drink.fluid),
  });
  if (provider) provider.id('createdelightcore:jeed/alcohol/drunk');
  try {
    var alcoholDrinksClass =
      (global.CDStartupJavaClasses && global.CDStartupJavaClasses.$AlcoholDrinks) ||
      (global.CDServerJavaClasses && global.CDServerJavaClasses.$AlcoholDrinks);
    if (!alcoholDrinksClass) {
      console.warn('[CDPRCA 3B] jeed tooltip sources failed: $AlcoholDrinks is null');
      return;
    }
    alcoholDrinksClass
      .tooltipEffectSources()
      .entrySet()
      .forEach((entry) => {
        var effect = String(entry.getKey());
        var providers = [];
        entry.getValue().forEach((item) => providers.push(String(item)));
        var r = cdJeedEffectProvider(event, effect, { providers: providers });
        if (r) r.id('createdelightcore:jeed/alcohol/native/' + effect.replace(':', '/'));
      });
  } catch (e) {
    console.warn('[CDPRCA 3B] jeed tooltip sources failed: ' + e);
  }
});
