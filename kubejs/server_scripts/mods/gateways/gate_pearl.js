// Gateway 5 / Create 6: use native recipe serializers and data components.
// Core conditionally provides the original Dreadsteel ingot ID until Dreadsteel is installed.
ServerEvents.recipes((event) => {
  const pearl = 'gateways:gate_pearl';
  const gateway = (name) => `createdelightcore:${name}`;
  const result = (name) => ({
    id: pearl,
    count: 1,
    components: { 'gateways:gateway': gateway(name) },
  });

  const shaped = (name, pattern, key) => {
    event
      .custom({
        type: 'gateways:gate_recipe',
        pattern: pattern,
        key: key,
        result: { id: pearl },
        gateway: gateway(name),
      })
      .id(`createdelightcore:crafting/gateways/${name}`);
  };

  [
    ['ice', 'ice_dragon'],
    ['fire', 'fire_dragon_eyes'],
    ['lightning', 'lightning_dragon'],
  ].forEach(([element, name]) => {
    shaped(name, ['ABA', 'CDC', 'ABA'], {
      A: { item: `iceandfire:${element}_dragon_blood` },
      B: { item: `iceandfire:dragon_skull_${element}` },
      C: { tag: `iceandfire:scales/dragon/${element}` },
      D: { item: 'minecraft:nether_star' },
    });
  });
  shaped('ghast_trial', ['AAA', 'ABA', 'AAA'], {
    A: { item: 'minecraft:ghast_tear' },
    B: { item: 'minecraft:ender_pearl' },
  });

  const step = (type, ingredient, keepHeld) => {
    const recipe = {
      type: type,
      ingredients: [{ item: pearl }],
      results: [{ id: pearl }],
    };
    if (ingredient) recipe.ingredients.push({ item: ingredient });
    if (keepHeld) recipe.keep_held_item = true;
    return recipe;
  };
  const deploy = (item, keepHeld) => step('create:deploying', item, keepHeld);
  const cut = () => step('create:cutting');
  const press = () => step('create:pressing');
  const vibrate = () => step('vintageimprovements:vibrating');
  const fill = (fluid) => ({
    type: 'create:filling',
    ingredients: [{ item: pearl }, { type: 'fluid_stack', fluid: fluid, amount: 250 }],
    results: [{ id: pearl }],
  });
  const assembly = (name, loops, sequence) => {
    event
      .custom({
        type: 'create:sequenced_assembly',
        ingredient: { item: 'minecraft:ender_pearl' },
        transitional_item: { id: pearl },
        sequence: sequence,
        results: [result(name)],
        loops: loops,
      })
      .id(`createdelightcore:sequenced_assembly/${name}`);
  };

  assembly('the_gate_of_eternal_cold', 4, [
    deploy('iceandfire:dragonsteel_ice_ingot'),
    cut(),
    vibrate(),
    fill('createdelightcore:ice_dragon_blood'),
    deploy('createdelightcore:dread_heart'),
  ]);

  // Latest 1.20.1 pack supplies the replacement materials for these two trials.
  assembly('dream_no_more', 6, [
    deploy('alexscaves:sweet_tooth'),
    press(),
    deploy('alexscaves:enigmatic_engine'),
    vibrate(),
    deploy('alexsmobs:void_worm_eye'),
    deploy('dungeonsdelight:monster_cake', true),
  ]);

  assembly('piercing_withering_trial', 4, [
    deploy('minecraft:wither_skeleton_skull'),
    cut(),
    vibrate(),
    deploy('minecraft:nether_star'),
    deploy('iceandfire:witherbone'),
    deploy('alexscaves:immortal_embryo', true),
    deploy('createdelightcore:otherworld_note'),
  ]);

  assembly('sweettide_brokenpoint', 4, [
    deploy('alexscaves:radiant_essence'),
    cut(),
    vibrate(),
    fill('alexscaves:purple_soda'),
    deploy('alexscaves:conversion_crucible'),
    deploy('alexscaves:biome_treat'),
  ]);
  assembly('infinite_and_dark_trials', 2, [
    deploy('alexscaves:pure_darkness'),
    cut(),
    vibrate(),
    deploy('createdelightcore:devil_eye'),
    deploy('alexscaves:desolate_dagger', true),
    deploy('alexscaves:dreadbow', true),
  ]);
  assembly('magnetic_storm_field', 4, [
    deploy('alexscaves:telecore'),
    cut(),
    press(),
    deploy('alexscaves:scarlet_neodymium_ingot'),
    deploy('alexscaves:azure_neodymium_ingot'),
    deploy('alexscaves:heart_of_iron'),
  ]);
  assembly('a_place_of_melting', 4, [
    deploy('alexscaves:uranium'),
    cut(),
    press(),
    deploy('alexscaves:fissile_core'),
    deploy('alexscaves:nuclear_bomb', true),
    deploy('alexscaves:tremorzilla_egg', true),
  ]);
  assembly('the_ancient_end', 4, [
    deploy('alexscaves:heavy_bone'),
    press(),
    cut(),
    deploy('alexscaves:amber_curiosity'),
    deploy('alexscaves:tectonic_shard'),
    deploy('alexscaves:extinction_spear', true),
  ]);
  assembly('the_legacy_of_the_abyss', 4, [
    deploy('alexscaves:gazing_pearl'),
    press(),
    deploy('alexscaves:enigmatic_engine'),
    vibrate(),
    deploy('alexscaves:immortal_embryo'),
    deploy('alexscaves:magic_conch', true),
  ]);
});
