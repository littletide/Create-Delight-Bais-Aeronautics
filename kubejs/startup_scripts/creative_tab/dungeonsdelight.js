StartupEvents.modifyCreativeTab('dungeonsdelight:zdungeonsdelight_compat_tab', (e) => {
  try {
    if (Item.exists('dungeonsdelight:liveroot_beer')) e.remove('dungeonsdelight:liveroot_beer');
  } catch (err) {
    console.warn('[creative_tab] dungeonsdelight remove failed: ' + err);
  }
});
