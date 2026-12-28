if (global.hasMod('brewinandchewin')) {
  ServerEvents.tags('block', (event) => {
    const freezeSources = ['#c:ice_cream_blocks'];

    ['ratatouille:frozen_block', 'cmr:snowman_cooler'].forEach((block) => {
      if (global.blockExists(block)) {
        freezeSources.push(block);
      }
    });

    event.add('brewinandchewin:freeze_sources', freezeSources);
  });
}

// 酿酒酒杯在传送带上直立（CDR b18172b3）
ServerEvents.tags('item', (event) => {
  if (global.cdrHasItem('brewinandchewin:tankard')) {
    event.add('create:upright_on_belt', ['brewinandchewin:tankard']);
  }
});
