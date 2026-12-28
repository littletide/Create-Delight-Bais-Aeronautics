StartupEvents.modifyCreativeTab('brewinandchewin:brewinandchewin', (e) => {
  try {
    e.remove([
      'brewinandchewin:mead',
      'brewinandchewin:vodka',
      'brewinandchewin:bloody_mary',
      'brewinandchewin:rice_wine',
    ]);
  } catch (err) {
    console.warn('[creative_tab] brewinandchewin remove failed: ' + err);
  }
});
