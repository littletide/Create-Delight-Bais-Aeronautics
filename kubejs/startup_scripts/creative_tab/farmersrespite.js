StartupEvents.modifyCreativeTab('farmersrespite:main', (e) => {
  try {
    e.remove(['farmersrespite:strong_apple_cider', 'farmersrespite:long_apple_cider']);
  } catch (err) {
    console.warn('[creative_tab] farmersrespite remove failed: ' + err);
  }
});
