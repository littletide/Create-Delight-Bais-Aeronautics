// priority: -100
// 森罗瓶酒在酒效入口结算，其他酒由 CDC 通用饮用钩子处理。
const cdprAlcoholEffectsToStrip = [
  'youkaishomecoming:drunk',
  'brewinandchewin:tipsy',
  'brewinandchewin:intoxication',
];

ItemEvents.modification((event) => {
  global.CDRetiredDrinkItems.filter((id) => Item.exists(id)).forEach((id) => {
    cdModify(event, id, (item) => {
      item.modifyFood((food) => {
        cdprAlcoholEffectsToStrip.forEach((eff) => cdRemoveFoodEffect(food, eff));
      });
    });
  });

  if (!Platform.isLoaded('youkaishomecoming')) return;
  global.CDAlcoholDrinks.forEach((drink) => {
    if (!Item.exists(drink.item) || drink.cgt) return;
    if (drink.fluid) global.CDStartupJavaClasses.$AlcoholDrinks.registerFluid(drink.fluid);
    if (drink.tavernEffects) return;
    cdModify(event, drink.item, (item) => {
      global.CDStartupJavaClasses.$AlcoholDrinks.registerDrink(
        drink.item,
        global.CDStartupJavaClasses.$AlcoholDrinks.STANDARD_DURATION
      );
      if (drink.qualityBonuses)
        drink.qualityBonuses.forEach((effect) => {
          global.CDStartupJavaClasses.$AlcoholDrinks.registerQualityBonus(
            drink.item,
            effect.effect,
            effect.duration,
            effect.amplifier,
            effect.durationOnly
          );
        });
      if (drink.tooltipEffects)
        drink.tooltipEffects.forEach((effect) => {
          global.CDStartupJavaClasses.$AlcoholDrinks.registerTooltipEffect(
            drink.item,
            effect.effect,
            effect.duration,
            effect.amplifier
          );
        });
      item.modifyFood((food) => {
        cdprAlcoholEffectsToStrip.forEach((eff) => cdRemoveFoodEffect(food, eff));
        if (drink.removeNausea) cdRemoveFoodEffect(food, 'minecraft:nausea');
      });
    });
  });
});
