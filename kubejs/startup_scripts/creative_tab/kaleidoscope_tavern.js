StartupEvents.modifyCreativeTab('kaleidoscope_tavern:tavern_main', (e) => {
  try {
    if (Item.exists('kaleidoscope_tavern:vinegar')) e.remove('kaleidoscope_tavern:vinegar');
  } catch (err) {
    console.warn('[creative_tab] kaleidoscope_tavern remove failed: ' + err);
  }
});
