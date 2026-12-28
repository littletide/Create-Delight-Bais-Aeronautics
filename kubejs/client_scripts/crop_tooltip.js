// 1.21.1 / KubeJS 2101：需要读取物品标签与数据组件的 tooltip 必须用 dynamicTooltips，
// modifyTooltips 的 TooltipActionBuilder 不提供 item。
ItemEvents.dynamicTooltips('createdelightcore:crop_tooltip', (e) => {
  const item = e.item;
  if (item == null) return;

  let hasQualityFood = false;
  try {
    // 1.21.1：品质在 quality_food:quality 数据组件里，不再写进 NBT 的 quality_food 键
    let qualityUtils = global.CDClientJavaClasses.$QualityUtils;
    hasQualityFood = qualityUtils != null && qualityUtils.hasQuality(item);
  } catch (err) {
    hasQualityFood = false;
  }
  if (!hasQualityFood) return;

  try {
    let tags = item.getTags();
    if (tags != null) {
      let it = tags.iterator();
      while (it.hasNext()) {
        if (String(it.next()).indexOf('eclipticseasons') >= 0) {
          e.add(Text.translate('tooltip.createdelight.quality_crop_grow'));
          break;
        }
      }
    }
  } catch (err) {
    console.warn('[crop_tooltip] 季节标签判断失败: ' + err);
  }
  try {
    if (item.edible) e.add(Text.translate('tooltip.createdelight.quality_food_eaten'));
  } catch (err) {
    console.warn('[crop_tooltip] edible 判断失败: ' + err);
  }
  e.add(Text.translate('tooltip.createdelight.quality_sell'));
});
