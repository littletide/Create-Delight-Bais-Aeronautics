// priority: -1000
// [CDPRCA 3B] 在各模组处理原生配方之后补充酒类装排液。
ServerEvents.recipes((event) => {
  if (!global.CDAlcoholDrinks) return;
  global.CDAlcoholDrinks.forEach((drink) => {
    if (!drink.fluid || !cdFluidExists(drink.fluid) || !cdItemExists(drink.item)) return;
    alcohol_bottling(event, drink);
  });
});

function alcohol_bottling(event, drink) {
  const item = drink.item;
  const itemPath = item.replace(':', '/');
  if (!drink.cgt) {
    let hasFilling = false;
    let hasEmptying = false;
    event.forEachRecipe({ type: 'create:filling', output: item }, () => {
      hasFilling = true;
    });
    event.forEachRecipe({ type: 'create:emptying', input: item }, () => {
      hasEmptying = true;
    });
    try {
      if (!hasFilling) {
        event.recipes.create
          .filling(item, [drink.container, Fluid.of(drink.fluid, drink.amount)])
          .id(
            String(drink.fillingId || 'createdelightcore:alcohol/filling/' + itemPath).replace(
              /^createdelight:/,
              'createdelightcore:'
            )
          );
      }
      if (!hasEmptying) {
        event.recipes.create
          .emptying([drink.container, Fluid.of(drink.fluid, drink.amount)], item)
          .id(
            String(drink.emptyingId || 'createdelightcore:alcohol/emptying/' + itemPath).replace(
              /^createdelight:/,
              'createdelightcore:'
            )
          );
      }
    } catch (e) {
      console.warn('[CDPRCA 3B] create bottling failed ' + item + ': ' + e);
    }
  }
  cdAlcoholPouring(event, item, drink.fluid, drink.container, drink.amount, 'alcohol/' + itemPath);
}
