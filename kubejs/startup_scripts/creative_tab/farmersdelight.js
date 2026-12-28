StartupEvents.modifyCreativeTab('farmersdelight:farmersdelight', (e) => {
  try {
    e.remove(['farmersdelight:apple_cider']);
  } catch (err) {
    console.warn('[creative_tab] farmersdelight remove failed: ' + err);
  }
});
