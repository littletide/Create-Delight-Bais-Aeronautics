//糖果洞穴
StartupEvents.modifyCreativeTab('alexscaves:candy_cavity', (e) => {
  global.cdTabRemove(e, ['alexscaves:hot_chocolate_bottle']);
});
StartupEvents.modifyCreativeTab('alexscaves:toxic_caves', (e) => {
  global.cdTabRemove(e, ['alexscaves:nuclear_furnace_component']);
});
