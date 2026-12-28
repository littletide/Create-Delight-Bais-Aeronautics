StartupEvents.modifyCreativeTab('northeast_china_delight:ingredients', (e) => {
  try {
    e.remove(['northeast_china_delight:sea_water_bucket', 'northeast_china_delight:kvass']);
  } catch (err) {
    console.warn('[creative_tab] northeast_china_delight ingredients remove failed: ' + err);
  }
});
StartupEvents.modifyCreativeTab('northeast_china_delight:dishes', (e) => {
  try {
    e.remove('northeast_china_delight:kvass');
  } catch (err) {
    console.warn('[creative_tab] northeast_china_delight dishes remove failed: ' + err);
  }
});
