OEVEvents.addItemValue((event) => {
  // 清空OEV自带的基础价值表
  event.getValueManager().baseValueMap.clear();
  // 单条失败只计数，循环结束后汇总 warn 一次，避免刷屏
  let failedCount = 0;
  let firstFailure = null;
  global.FoodIngredientValueDict.forEach((value, Ingredient) => {
    try {
      if (!cd_stack_ok(Ingredient)) return;
      event.addBaseItemValue(Ingredient, value);
    } catch (err) {
      failedCount += 1;
      if (firstFailure == null) firstFailure = String(Ingredient) + ' (' + value + '): ' + err;
    }
  });
  if (failedCount > 0) {
    console.warn(
      '[OneEnoughValue] baseValue 添加失败 ' + failedCount + ' 项，首个: ' + firstFailure
    );
  }

  // 通过匹配nbt增加额外价值，如tacz的枪械。
  // event.addExtraItemValue('{GunId:"tacz:m700"}', 500000);
});
