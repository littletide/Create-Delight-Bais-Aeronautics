// priority: 900
// 由 CDR main 自动提取的增量（Alex's Cave）。每条配方都做存在性守卫，缺物品时静默跳过。
ServerEvents.recipes((event) => {
  const e = event;
  const run = (ids, fn) => {
    if (!ids.every((id) => !id.includes(':') || global.cdrHasItem(id))) return;
    try {
      fn();
    } catch (err) {
      console.warn('[CDR增量跳过] ' + err);
    }
  };
  run(
    ['alexscaves:caramel_apple', 'create_confectionery:bar_of_caramel', 'minecraft:apple'],
    () => {
      e.recipes.kubejs
        .shapeless('alexscaves:caramel_apple', [
          'create_confectionery:bar_of_caramel',
          'minecraft:apple',
        ])
        .id('createdelightcore:caramel_apple');
    }
  );
  run(['alexscaves:caramel_apple', 'minecraft:apple', 'create_confectionery:caramel'], () => {
    e.recipes.create
      .filling('alexscaves:caramel_apple', [
        'minecraft:apple',
        Fluid.of('create_confectionery:caramel', 250),
      ])
      .id('createdelightcore:filling/caramel_apple');
  });
  run(['alexscaves:purple_soda', 'alexscaves:sprinkles', 'alexscaves:peppermint_powder'], () => {
    e.recipes.create
      .mixing(Fluid.of('alexscaves:purple_soda', 500), [
        Fluid.water(500),
        'alexscaves:sprinkles',
        'alexscaves:peppermint_powder',
      ])
      .id('createdelightcore:mixing/purple_honey_soda');
  });
  run(['alexscaves:purple_soda_bottle', 'minecraft:glass_bottle', 'alexscaves:purple_soda'], () => {
    e.recipes.create
      .filling('alexscaves:purple_soda_bottle', [
        'minecraft:glass_bottle',
        Fluid.of('alexscaves:purple_soda', 250),
      ])
      .id('createdelightcore:filling/purple_soda_bottle');
  });
  run(['minecraft:glass_bottle', 'alexscaves:purple_soda', 'alexscaves:purple_soda_bottle'], () => {
    e.recipes.create
      .emptying(
        ['minecraft:glass_bottle', Fluid.of('alexscaves:purple_soda', 250)],
        'alexscaves:purple_soda_bottle'
      )
      .id('createdelightcore:emptying/purple_soda_bottle');
  });
  run(['alexscaves:purple_soda_bottle_rocket', 'alexscaves:purple_soda_bottle'], () => {
    cd_deploy('alexscaves:purple_soda_bottle_rocket', [
      'alexscaves:purple_soda_bottle',
      '#createdelightcore:mint_candy',
    ]).id('createdelightcore:purple_soda_bottle_rocket');
  });
  run(['neapolitan:mint_candies', 'alexscaves:peppermint_powder', 'create:honey'], () => {
    e.recipes.create
      .mixing('neapolitan:mint_candies', [
        'alexscaves:peppermint_powder',
        '#minecraft:ice',
        Fluid.of('create:honey', 50),
      ])
      .id('createdelightcore:mint/mint_candies');
  });
  run(['neapolitan:mint_candies', 'alexscaves:peppermint_powder', 'minecraft:honey_bottle'], () => {
    e.recipes.kubejs
      .shapeless('neapolitan:mint_candies', [
        'alexscaves:peppermint_powder',
        'minecraft:honey_bottle',
        '#minecraft:ice',
      ])
      .id('createdelightcore:mint/mint_candies_2');
  });
  run(['alexscaves:frostmint', 'neapolitan:mint_candies'], () => {
    e.recipes.kubejs
      .shaped('alexscaves:frostmint', ['AAA'], {
        A: 'neapolitan:mint_candies',
      })
      .id('createdelightcore:frostmint');
  });
  run(['alexscaves:sweet_puff', 'cosmopolitan:cream', 'create_deepfried:berliner'], () => {
    e.recipes.create
      .filling('alexscaves:sweet_puff', [
        Fluid.of('cosmopolitan:cream', 250),
        'create_deepfried:berliner',
      ])
      .id('createdelightcore:filling/sweet_puff_spinning');
  });
  run(
    [
      'alexscaves:block_of_frosted_chocolate',
      'alexscaves:block_of_chocolate',
      'alexscaves:block_of_frosting',
    ],
    () => {
      cd_deploy('alexscaves:block_of_frosted_chocolate', [
        'alexscaves:block_of_chocolate',
        'alexscaves:block_of_frosting',
      ])
        .id('createdelightcore:block_of_frosted_chocolate')
        .keepIngredient('alexscaves:block_of_frosting');
    }
  );
  run(['create_confectionery:black_chocolate', 'alexscaves:block_of_chocolate'], () => {
    e.recipes.create
      .mixing(
        Fluid.of('create_confectionery:black_chocolate', 100),
        'alexscaves:block_of_chocolate'
      )
      .heated()
      .id('createdelightcore:mixing/block_of_chocolate');
  });
  run(['alexscaves:block_of_frosting'], () => {
    e.recipes.kubejs
      .shapeless('alexscaves:block_of_frosting', '4x minecraft:sugar')
      .id('createdelightcore:block_of_frosting');
  });
  run(['alexscaves:block_of_frosting'], () => {
    e.recipes.kubejs
      .shapeless('4x minecraft:sugar', 'alexscaves:block_of_frosting')
      .id('createdelightcore:sugar');
  });
  run(
    [
      'alexscaves:block_of_vanilla_frosting',
      'alexscaves:block_of_frosting',
      'neapolitan:dried_vanilla_pods',
    ],
    () => {
      e.recipes.kubejs
        .shapeless('alexscaves:block_of_vanilla_frosting', [
          'alexscaves:block_of_frosting',
          'neapolitan:dried_vanilla_pods',
        ])
        .id('createdelightcore:block_of_vanilla_frosting');
    }
  );
  run(['alexscaves:block_of_chocolate_frosting', 'alexscaves:block_of_frosting'], () => {
    e.recipes.kubejs
      .shapeless('alexscaves:block_of_chocolate_frosting', [
        'alexscaves:block_of_frosting',
        '#c:bars/chocolate',
      ])
      .id('createdelightcore:block_of_chocolate_frosting');
  });
  run(['ratatouille:cake_base'], () => {
    e.recipes.create
      .compacting('ratatouille:cake_base', '3x alexscaves:cake_layer')
      .heated()
      .id('createdelightcore:compacting/cake_base');
  });
  run(['ratatouille:cake_base'], () => {
    e.recipes.create
      .cutting('3x alexscaves:cake_layer', 'ratatouille:cake_base')
      .id('createdelightcore:cutting/cake_layer');
  });
  run(['minecraft:cake', 'alexscaves:block_of_frosting', 'alexscaves:cake_layer'], () => {
    e.recipes.kubejs
      .shaped('minecraft:cake', ['AAA', 'BBB'], {
        A: 'alexscaves:block_of_frosting',
        B: 'alexscaves:cake_layer',
      })
      .id('createdelightcore:cake_from_cake_layer');
  });
  run(
    ['neapolitan:vanilla_cake', 'alexscaves:block_of_vanilla_frosting', 'alexscaves:cake_layer'],
    () => {
      e.recipes.kubejs
        .shaped('neapolitan:vanilla_cake', ['AAA', 'BBB'], {
          A: 'alexscaves:block_of_vanilla_frosting',
          B: 'alexscaves:cake_layer',
        })
        .id('createdelightcore:vanilla_cake_from_cake_layer');
    }
  );
  run(
    [
      'neapolitan:chocolate_cake',
      'alexscaves:block_of_chocolate_frosting',
      'alexscaves:cake_layer',
    ],
    () => {
      e.recipes.kubejs
        .shaped('neapolitan:chocolate_cake', ['AAA', 'BBB'], {
          A: 'alexscaves:block_of_chocolate_frosting',
          B: 'alexscaves:cake_layer',
        })
        .id('createdelightcore:chocolate_cake_from_cake_layer');
    }
  );
  run(['alexscaves:cookie_block'], () => {
    e.recipes.create
      .cutting('2x minecraft:cookie', 'alexscaves:cookie_block')
      .id('createdelightcore:cutting/cookie_block');
  });
  run(['alexscaves:candy_cane', 'neapolitan:mint_leaves'], () => {
    e.recipes.create.mixing('alexscaves:candy_cane', [
      Fluid.water(250),
      '4x minecraft:sugar',
      'neapolitan:mint_leaves',
    ]);
  });
  run(['alexscaves:sharpened_candy_cane'], () => {
    e.recipes.createmetallurgy
      .grinding('alexscaves:sharpened_candy_cane', '#createdelightcore:candy_cane')
      .id('createdelightcore:grinding/sharpened_candy_cane');
  });
  run(['alexscaves:sharpened_candy_cane'], () => {
    e.recipes.create.crushing(
      [
        Item.of('3x alexscaves:peppermint_powder'),
        CreateItem.of('2x alexscaves:peppermint_powder', 0.5),
      ],
      [['alexscaves:sharpened_candy_cane', '#createdelightcore:candy_cane']]
    );
  });
  run(['create_confectionery:gingerbread_block'], () => {
    e.recipes.minecraft.stonecutting(
      Item.of('6x alexscaves:gingerbread_block'),
      'create_confectionery:gingerbread_block'
    );
  });
  run(['alexscaves:dough_block', 'farmersdelight:wheat_dough'], () => {
    e.recipes.create
      .compacting('alexscaves:dough_block', 'farmersdelight:wheat_dough')
      .id('createdelightcore:compacting/dough_block');
  });
  run(['alexscaves:licoroot_vine', 'alexscaves:licoroot'], () => {
    e.recipes.create.crushing(
      [Item.of('alexscaves:licoroot_vine'), CreateItem.of('alexscaves:licoroot_vine', 0.25)],
      'alexscaves:licoroot'
    );
  });
  run(['alexscaves:licoroot_sprout', 'alexscaves:licoroot_vine', 'minecraft:sugar'], () => {
    e.recipes.create.item_application('alexscaves:licoroot_sprout', [
      'alexscaves:licoroot_vine',
      'minecraft:sugar',
    ]);
  });
  run(['alexscaves:gingerbread_crumbs', 'alexscaves:gingerbread_block'], () => {
    e.recipes.create.milling('alexscaves:gingerbread_crumbs', 'alexscaves:gingerbread_block');
  });
  run(['minecraft:iron_nugget', 'vintageimprovements:vanadium_nugget', 'alexscaves:galena'], () => {
    e.recipes.create
      .crushing(
        [
          CreateItem.of('minecraft:iron_nugget', 0.15),
          CreateItem.of('vintageimprovements:vanadium_nugget', 0.1),
        ],
        'alexscaves:galena'
      )
      .id('createdelightcore:crushing/galena');
  });
  run(
    [
      'alexscaves:galena',
      'create_new_age:magnetite_block',
      'minecraft:deepslate',
      'minecraft:iron_nugget',
    ],
    () => {
      e.recipes.vintageimprovements
        .pressurizing(
          ['alexscaves:galena', 'create_new_age:magnetite_block'],
          ['create_new_age:magnetite_block', 'minecraft:deepslate', 'minecraft:iron_nugget']
        )
        .heatRequirement('heated')
        .id('createdelightcore:pressurizing/galena');
    }
  );
  run(
    [
      'alexscaves:galena',
      'create_new_age:magnetite_block',
      'minecraft:deepslate',
      'minecraft:iron_nugget',
    ],
    () => {
      e.recipes.create
        .mixing(
          ['alexscaves:galena', 'create_new_age:magnetite_block'],
          ['create_new_age:magnetite_block', 'minecraft:deepslate', 'minecraft:iron_nugget'],
          5000
        )
        .id('createdelightcore:mixing/galena');
    }
  );
  run(['alexscaves:galena', 'alexscaves:energized_galena_neutral'], () => {
    e.recipes.create_new_age
      .energising('alexscaves:galena', 'alexscaves:energized_galena_neutral', 20000)
      .id('createdelightcore:energising/energized_galena_neutral');
  });
  run(
    [
      'minecraft:iron_nugget',
      'vintageimprovements:vanadium_nugget',
      'alexscaves:raw_scarlet_neodymium',
      'alexscaves:energized_galena_scarlet',
    ],
    () => {
      e.recipes.create
        .crushing(
          [
            CreateItem.of('minecraft:iron_nugget', 0.2),
            CreateItem.of('vintageimprovements:vanadium_nugget', 0.2),
            CreateItem.of('alexscaves:raw_scarlet_neodymium', 0.15),
          ],
          'alexscaves:energized_galena_scarlet'
        )
        .id('createdelightcore:crushing/energized_galena_scarlet');
    }
  );
  run(
    [
      'minecraft:iron_nugget',
      'vintageimprovements:vanadium_nugget',
      'alexscaves:raw_azure_neodymium',
      'alexscaves:energized_galena_azure',
    ],
    () => {
      e.recipes.create
        .crushing(
          [
            CreateItem.of('minecraft:iron_nugget', 0.2),
            CreateItem.of('vintageimprovements:vanadium_nugget', 0.2),
            CreateItem.of('alexscaves:raw_azure_neodymium', 0.15),
          ],
          'alexscaves:energized_galena_azure'
        )
        .id('createdelightcore:crushing/energized_galena_azure');
    }
  );
  run(
    [
      'minecraft:iron_nugget',
      'vintageimprovements:vanadium_nugget',
      'alexscaves:raw_scarlet_neodymium',
      'alexscaves:raw_azure_neodymium',
      'alexscaves:energized_galena_neutral',
    ],
    () => {
      e.recipes.create
        .crushing(
          [
            CreateItem.of('minecraft:iron_nugget', 0.15),
            CreateItem.of('vintageimprovements:vanadium_nugget', 0.3),
            CreateItem.of('alexscaves:raw_scarlet_neodymium', 0.05),
            CreateItem.of('alexscaves:raw_azure_neodymium', 0.05),
          ],
          'alexscaves:energized_galena_neutral'
        )
        .id('createdelightcore:crushing/energized_galena_neutral');
    }
  );
  run(
    [
      'createdelightcore:molten_scarlet_neodymium',
      'createmetallurgy:molten_iron',
      'alexscaves:raw_scarlet_neodymium',
    ],
    () => {
      e.recipes.createmetallurgy
        .alloying(Fluid.of('createdelightcore:molten_scarlet_neodymium', 90), [
          Fluid.of('createmetallurgy:molten_iron', 180),
          'alexscaves:raw_scarlet_neodymium',
          'alexscaves:raw_scarlet_neodymium',
        ])
        .heatRequirement('superheated')
        .id('createdelightcore:alloying/molten_scarlet_neodymium');
    }
  );
  run(
    [
      'createdelightcore:molten_azure_neodymium',
      'createmetallurgy:molten_iron',
      'alexscaves:raw_azure_neodymium',
    ],
    () => {
      e.recipes.createmetallurgy
        .alloying(Fluid.of('createdelightcore:molten_azure_neodymium', 90), [
          Fluid.of('createmetallurgy:molten_iron', 180),
          'alexscaves:raw_azure_neodymium',
          'alexscaves:raw_azure_neodymium',
        ])
        .heatRequirement('superheated')
        .id('createdelightcore:alloying/molten_azure_neodymium');
    }
  );
  run(['alexscaves:heavyweight', 'createmetallurgy:steel_ingot'], () => {
    e.recipes.create.sequenced_assembly('alexscaves:heavyweight', iner_3, [
      e.recipes.vintageimprovements.curving(iner_3, iner_3),
      cd_step_deploying(iner_3, iner_3, 'createmetallurgy:steel_ingot'),
    ]);
  });
  run(['alexscaves:heart_of_iron', 'minecraft:iron_block'], () => {
    e.recipes.create.sequenced_assembly('alexscaves:heart_of_iron', 'minecraft:iron_block', [
      e.recipes.vintageimprovements.turning(iner_4, iner_4),
      e.recipes.create_new_age.energising(iner_4, iner_4, 20000),
    ]);
  });
  run(
    [
      'alexscaves:telecore',
      'alexscaves:raw_scarlet_neodymium',
      'minecraft:quartz',
      'alexscaves:raw_azure_neodymium',
      'create_new_age:overcharged_iron_sheet',
    ],
    () => {
      e.recipes.kubejs.shaped('alexscaves:telecore', ['ABC', ' D ', '   '], {
        A: 'alexscaves:raw_scarlet_neodymium',
        B: 'minecraft:quartz',
        C: 'alexscaves:raw_azure_neodymium',
        D: 'create_new_age:overcharged_iron_sheet',
      });
    }
  );
  run(
    [
      'alexscaves:notor_gizmo',
      'createdelightcore:steel_sheet',
      'alexscaves:raw_azure_neodymium',
      'alexscaves:raw_scarlet_neodymium',
    ],
    () => {
      e.recipes.create.sequenced_assembly(
        'alexscaves:notor_gizmo',
        'createdelightcore:steel_sheet',
        [
          cd_step_deploying(iner_5, iner_5, 'alexscaves:raw_azure_neodymium'),
          cd_step_deploying(iner_5, iner_5, 'alexscaves:raw_scarlet_neodymium'),
        ]
      );
    }
  );
  run(['alexscaves:seeking_arrow', 'minecraft:arrow', 'alexscaves:scarlet_neodymium_ingot'], () => {
    e.recipes.kubejs
      .shapeless('alexscaves:seeking_arrow', [
        'minecraft:arrow',
        'alexscaves:scarlet_neodymium_ingot',
      ])
      .id('createdelightcore:seeking_arrow');
  });
  run(
    ['alexscaves:seeking_arrow', 'minecraft:arrow', 'createdelightcore:molten_scarlet_neodymium'],
    () => {
      e.recipes.create
        .filling('alexscaves:seeking_arrow', [
          'minecraft:arrow',
          Fluid.of('createdelightcore:molten_scarlet_neodymium', 10),
        ])
        .id('createdelightcore:filling/seeking_arrow');
    }
  );
  run(
    ['alexscaves:seeking_arrow', 'minecraft:arrow', 'createdelightcore:molten_scarlet_neodymium'],
    () => {
      e.recipes.create
        .mixing('alexscaves:seeking_arrow', [
          'minecraft:arrow',
          Fluid.of('createdelightcore:molten_scarlet_neodymium', 20),
        ])
        .id('createdelightcore:mixing/seeking_arrow');
    }
  );
  run(['alexscaves:ferrouslime_ball', 'minecraft:slime_ball'], () => {
    e.recipes.create
      .mixing('alexscaves:ferrouslime_ball', ['minecraft:slime_ball', '9x minecraft:iron_nugget'])
      .id('createdelightcore:mixing/ferrouslime_ball');
  });
  run(['createdelightcore:ferrouslime', 'createdelightcore:slime'], () => {
    e.recipes.create
      .mixing(Fluid.of('createdelightcore:ferrouslime', 90), [
        Fluid.of('createdelightcore:slime', 90),
        '9x minecraft:iron_nugget',
      ])
      .id('createdelightcore:mixing/ferrouslime');
  });
  run(['createdelightcore:chorusslime', 'createdelightcore:slime'], () => {
    e.recipes.create
      .mixing(Fluid.of('createdelightcore:chorusslime', 90), [
        Fluid.of('createdelightcore:slime', 90),
        '#c:chorus_fruits',
      ])
      .id('createdelightcore:mixing/chorusslime');
  });
  run(['alexscaves:ferrouslime_ball', 'createdelightcore:ferrouslime'], () => {
    e.recipes.create
      .compacting('alexscaves:ferrouslime_ball', Fluid.of('createdelightcore:ferrouslime', 90))
      .id('createdelightcore:compacting/ferrouslime');
  });
  run(['createdelightcore:ferrouslime', 'alexscaves:ferrouslime_ball'], () => {
    e.recipes.create
      .mixing(Fluid.of('createdelightcore:ferrouslime', 90), 'alexscaves:ferrouslime_ball')
      .heated()
      .id('createdelightcore:mixing/ferrouslime_melting');
  });
  run(
    [
      'createdelightcore:magnetic_mechanism',
      'vintageimprovements:vanadium_sheet',
      'createdelightcore:ferrouslime',
      'alexscaves:scarlet_neodymium_ingot',
      'alexscaves:azure_neodymium_ingot',
      'alexscaves:tesla_bulb',
    ],
    () => {
      e.recipes.create.sequenced_assembly(
        'createdelightcore:magnetic_mechanism',
        'vintageimprovements:vanadium_sheet',
        [
          cd_step_filling(iner_6, iner_6, 'createdelightcore:ferrouslime', 90),
          cd_step_deploying(iner_6, iner_6, 'alexscaves:scarlet_neodymium_ingot'),
          cd_step_deploying(iner_6, iner_6, 'alexscaves:azure_neodymium_ingot'),
          cd_step_deploying(iner_6, iner_6, 'alexscaves:tesla_bulb'),
        ]
      );
    }
  );
  run(['alexscaves:sea_glass_shards', 'alexscaves:pearl'], () => {
    e.recipes.create.crushing(
      ['3x alexscaves:sea_glass_shards', CreateItem.of('3x alexscaves:sea_glass_shards', 0.5)],
      'alexscaves:pearl'
    );
  });
  run(['createdelightcore:uranium_dust', 'alexscaves:uranium'], () => {
    e.recipes.create
      .crushing(
        ['createdelightcore:uranium_dust', CreateItem.of('createdelightcore:uranium_dust', 0.25)],
        'alexscaves:uranium'
      )
      .id('createdelightcore:crushing/uranium_dust');
  });
  run(
    [
      'createdieselgenerators:diesel',
      'createdieselgenerators:gasoline',
      'createdieselgenerators:crude_oil',
    ],
    () => {
      e.recipes.createdieselgenerators.distillation(
        [
          Fluid.of('createdieselgenerators:diesel', 20),
          Fluid.of('createdieselgenerators:gasoline', 20),
        ],
        Fluid.of('createdieselgenerators:crude_oil', 100),
        100
      );
    }
  );
  run(
    [
      'createdelightcore:light_crude_oil',
      'createmetallurgy:coke',
      'createdieselgenerators:crude_oil',
    ],
    () => {
      e.recipes.vintageimprovements.pressurizing(
        [Fluid.of('createdelightcore:light_crude_oil', 50), 'createmetallurgy:coke'],
        Fluid.of('createdieselgenerators:crude_oil', 100),
        60
      );
    }
  );
  run(
    [
      'createdelightcore:light_crude_oil',
      'northstar:carbon',
      'createdieselgenerators:crude_oil',
      'vintageimprovements:vanadium_nugget',
    ],
    () => {
      e.recipes.vintageimprovements.pressurizing(
        [Fluid.of('createdelightcore:light_crude_oil', 100), Fluid.of('northstar:carbon', 250)],
        [Fluid.of('createdieselgenerators:crude_oil', 100), 'vintageimprovements:vanadium_nugget'],
        30,
        1
      );
    }
  );
  run(
    [
      'createdelightcore:lubricating_oil',
      'createdieselgenerators:diesel',
      'createdieselgenerators:gasoline',
      'createdelightcore:ethylene_fluid',
      'northstar:methane',
      'createdelightcore:light_crude_oil',
    ],
    () => {
      e.recipes.createdieselgenerators.distillation(
        [
          Fluid.of('createdelightcore:lubricating_oil', 20),
          Fluid.of('createdieselgenerators:diesel', 50),
          Fluid.of('createdieselgenerators:gasoline', 50),
          Fluid.of('createdelightcore:ethylene_fluid', 20),
          Fluid.of('northstar:methane', 20),
        ],
        Fluid.of('createdelightcore:light_crude_oil', 100),
        20
      );
    }
  );
  run(
    ['createdieselgenerators:ethanol', 'alexscaves:acid', 'createdelightcore:ethylene_fluid'],
    () => {
      e.recipes.vintageimprovements.pressurizing(Fluid.of('createdieselgenerators:ethanol', 250), [
        Fluid.of('alexscaves:acid', 50),
        Fluid.water(250),
        Fluid.of('createdelightcore:ethylene_fluid', 250),
      ]);
    }
  );
  run(
    ['createdelightcore:ethylene_fluid', 'c:sulfuric_acid', 'createdieselgenerators:ethanol'],
    () => {
      e.recipes.vintageimprovements.pressurizing(
        [Fluid.of('createdelightcore:ethylene_fluid', 250), Fluid.water(250)],
        [FluidIngredients('c:sulfuric_acid', 50), Fluid.of('createdieselgenerators:ethanol', 250)]
      );
    }
  );
  run(
    [
      'createdelightcore:lubricating_oil',
      'c:sulfuric_acid',
      'createdelightcore:ethylene_fluid',
      'vintageimprovements:vanadium_nugget',
    ],
    () => {
      e.recipes.vintageimprovements
        .pressurizing(
          Fluid.of('createdelightcore:lubricating_oil', 250),
          [
            FluidIngredients('c:sulfuric_acid', 100),
            Fluid.of('createdelightcore:ethylene_fluid', 250),
            'vintageimprovements:vanadium_nugget',
          ],
          500
        )
        .superheated()
        .id('createdelightcore:pressurizing/lubricating_oil');
    }
  );
  run(['alexscaves:polymer_plate', 'createdelightcore:ethylene_fluid', 'northstar:oxygen'], () => {
    e.recipes.vintageimprovements.pressurizing('alexscaves:polymer_plate', [
      Fluid.of('createdelightcore:ethylene_fluid', 100),
      Fluid.of('northstar:oxygen', 100),
    ]);
  });
  run(
    [
      'create_new_age:incomplete_fuel',
      'create_new_age:nuclear_fuel',
      'createdelightcore:steel_sheet',
      'createdelightcore:carbon_plate',
    ],
    () => {
      {
        let iner = 'create_new_age:incomplete_fuel';
        e.recipes.create
          .sequenced_assembly('create_new_age:nuclear_fuel', 'createdelightcore:steel_sheet', [
            e.recipes.vintageimprovements.curving(iner, iner),
            cd_step_deploying(iner, iner, 'createdelightcore:carbon_plate'),
            cd_step_deploying(iner, iner, '#createdelightcore:fisson_fuel'),
            cd_step_pressing(iner, iner),
          ])
          .loops(1)
          .transitionalItem(iner)
          .id('createdelightcore:thorium/nuclear_fuel');
      }
    }
  );
  run(['vintageimprovements:sulfur_dioxide', 'northstar:oxygen'], () => {
    e.recipes.vintageimprovements.pressurizing(
      Fluid.of('vintageimprovements:sulfur_dioxide', 1000),
      ['#c:dusts/sulfur', Fluid.of('northstar:oxygen', 500)]
    );
  });
  run(['vintageimprovements:sulfuric_acid', 'vintageimprovements:sulfur_dioxide'], () => {
    e.recipes.vintageimprovements.pressurizing(Fluid.of('vintageimprovements:sulfuric_acid', 500), [
      Fluid.water(500),
      Fluid.of('vintageimprovements:sulfur_dioxide', 500),
    ]);
  });
  run(
    ['createdelightcore:depleted_uranium_dust', 'createdelightcore:slime', 'minecraft:mud'],
    () => {
      e.recipes.vintageimprovements.pressurizing('27x alexscaves:toxic_paste', [
        'createdelightcore:depleted_uranium_dust',
        Fluid.of('createdelightcore:slime', 270),
        'minecraft:mud',
      ]);
    }
  );
  run(
    [
      'bakeries:cut_cake_base',
      'alexscaves:spelunkie',
      'alexscaves:sulfur_dust',
      'cosmopolitan:cream',
    ],
    () => {
      {
        let iner = 'bakeries:cut_cake_base';
        e.recipes.create
          .sequenced_assembly('alexscaves:spelunkie', iner, [
            cd_step_deploying(iner, iner, 'alexscaves:sulfur_dust'),
            cd_step_filling(iner, iner, 'cosmopolitan:cream', 250),
            cd_step_pressing(iner, iner),
          ])
          .loops(1)
          .transitionalItem(iner)
          .id('createdelightcore:sequenced_assembly/spelunkie');
      }
    }
  );
  run(['alexscaves:spelunkie', 'bakeries:cut_cake_base', 'alexscaves:sulfur_dust'], () => {
    e.recipes.kubejs
      .shapeless('alexscaves:spelunkie', [
        'bakeries:cut_cake_base',
        '#c:cream',
        'alexscaves:sulfur_dust',
      ])
      .id('createdelightcore:spelunkie_manual_only');
  });
  run(['alexscaves:block_of_uranium'], () => {
    e.recipes.kubejs
      .shapeless('alexscaves:block_of_uranium', '9x createdelightcore:enriched_uraniumdust')
      .id('createdelightcore:block_of_uranium');
  });
  run(['alexscaves:block_of_uranium'], () => {
    e.recipes.kubejs
      .shapeless('9x createdelightcore:enriched_uraniumdust', 'alexscaves:block_of_uranium')
      .id('createdelightcore:uranium_from_block');
  });
  run(['create:iron_sheet'], () => {
    e.recipes.create.sequenced_assembly('3x alexscaves:uranium_rod', iner_1, [
      e.recipes.createaddition.rolling(iner_1, iner_1),
      cd_step_deploying(iner_1, iner_1, 'create:iron_sheet'),
      cd_step_deploying(iner_1, iner_1, 'create:iron_sheet'),
      cd_step_cutting(iner_1, iner_1),
    ]);
  });
  run(
    [
      'alexscaves:fissile_core',
      'create:iron_sheet',
      'createdelightcore:bleak_electron_tube',
      'createdelightcore:enriched_uraniumdust',
    ],
    () => {
      e.recipes.create
        .mechanical_crafting('alexscaves:fissile_core', ['ABA', 'ACA', 'AAA'], {
          A: 'create:iron_sheet',
          B: 'createdelightcore:bleak_electron_tube',
          C: 'createdelightcore:enriched_uraniumdust',
        })
        .id('createdelightcore:compacting/nuclear_fissile_core');
    }
  );
  run(
    [
      'alexscaves:nuclear_bomb',
      'createdelightcore:steel_sheet',
      'minecraft:tnt',
      'alexscaves:block_of_uranium',
      'alexscaves:fissile_core',
    ],
    () => {
      e.recipes.create
        .mechanical_crafting(
          'alexscaves:nuclear_bomb',
          ['AAAAAAA', 'ABBBBBA', 'ABCCCBA', 'ABCDCBA', 'ABCCCBA', 'ABBBBBA', 'AAAAAAA'],
          {
            A: 'createdelightcore:steel_sheet',
            B: 'minecraft:tnt',
            C: 'alexscaves:block_of_uranium',
            D: 'alexscaves:fissile_core',
          }
        )
        .id('createdelightcore:nuclear_bomb');
    }
  );
  run(['createdelightcore:radon', 'vintageimprovements:sulfuric_acid', 'alexscaves:acid'], () => {
    e.recipes.vintageimprovements.pressurizing(
      [Fluid.of('createdelightcore:radon', 25), Fluid.of('vintageimprovements:sulfuric_acid', 25)],
      Fluid.of('alexscaves:acid', 50)
    );
  });
  run(
    [
      'createdelightcore:radon',
      'vintageimprovements:sulfuric_acid',
      'northstar:raw_glowstone_ore',
      'alexscaves:acid',
      'northstar:enriched_glowstone_ore',
    ],
    () => {
      e.recipes.vintageimprovements.pressurizing(
        [
          Fluid.of('createdelightcore:radon', 250),
          Fluid.of('vintageimprovements:sulfuric_acid', 250),
          'northstar:raw_glowstone_ore',
        ],
        [Fluid.of('alexscaves:acid', 500), 'northstar:enriched_glowstone_ore']
      );
    }
  );
  run(['alexscaves:radon_bottle', 'minecraft:glass_bottle', 'createdelightcore:radon'], () => {
    e.recipes.create.filling('alexscaves:radon_bottle', [
      'minecraft:glass_bottle',
      Fluid.of('createdelightcore:radon').withAmount(250),
    ]);
  });
  run(['minecraft:glass_bottle', 'createdelightcore:radon', 'alexscaves:radon_bottle'], () => {
    e.recipes.create.emptying(
      ['minecraft:glass_bottle', Fluid.of('createdelightcore:radon').withAmount(250)],
      'alexscaves:radon_bottle'
    );
  });
  run(['alexscaves:uranium_shard', 'alexscaves:acid'], () => {
    e.recipes.vintageimprovements.pressurizing(
      CreateItem.of('1x alexscaves:uranium_shard', 0.1),
      Fluid.of('alexscaves:acid', 500),
      160
    );
  });
});

ServerEvents.tags('item', (e) => {
  const add = (tag, ids) => {
    const ok = ids.filter((id) => !id.includes(':') || global.cdrHasItem(id));
    if (!ok.length) return;
    try {
      e.add(tag, ok);
    } catch (err) {
      console.warn('[CDR标签跳过] ' + err);
    }
  };
  add('alexscaves:ferromagnetic_items', [
    'iceandfire:dragonsteel_fire_pickaxe',
    'iceandfire:dragonsteel_ice_pickaxe',
    'iceandfire:dragonsteel_lightning_pickaxe',
    'iceandfire:dragonsteel_fire_shovel',
    'iceandfire:dragonsteel_ice_shovel',
    'iceandfire:dragonsteel_lightning_shovel',
    'iceandfire:dragonsteel_fire_axe',
    'iceandfire:dragonsteel_ice_axe',
    'iceandfire:dragonsteel_lightning_axe',
    'iceandfire:dragonsteel_fire_sword',
    'iceandfire:dragonsteel_ice_sword',
    'iceandfire:dragonsteel_lightning_sword',
    'iceandfire:dragonsteel_fire_hoe',
    'iceandfire:dragonsteel_ice_hoe',
    'iceandfire:dragonsteel_lightning_hoe',
  ]);
  add('c:ingots/uranium', ['alexscaves:uranium']);
  add('createdelightcore:candy_cane', ['alexscaves:candy_cane']);
  add('c:gelatin', [
    'alexscaves:gelatin_red',
    'alexscaves:gelatin_green',
    'alexscaves:gelatin_yellow',
    'alexscaves:gelatin_blue',
    'alexscaves:gelatin_pink',
    'butchercraft:gelatin',
  ]);
  add('create:upright_on_belt', [
    'alexscaves:sulfur_bud_small',
    'alexscaves:sulfur_bud_medium',
    'alexscaves:sulfur_bud_large',
    'alexscaves:sulfur_cluster',
  ]);
  add('create_new_age:magnet', [
    'alexscaves:block_of_scarlet_neodymium',
    'alexscaves:block_of_azure_neodymium',
  ]);
  add('alexscaves:sweetish_fish', [
    'alexscaves:sweetish_fish_blue',
    'alexscaves:sweetish_fish_red',
    'alexscaves:sweetish_fish_yellow',
    'alexscaves:sweetish_fish_green',
    'alexscaves:sweetish_fish_pink',
  ]);
  add('alexscaves:ice_cream_scoop', [
    'alexscaves:vanilla_ice_cream_scoop',
    'alexscaves:chocolate_ice_cream_scoop',
    'alexscaves:sweetberry_ice_cream_scoop',
  ]);
  add('alexscaves:ice_cream', [
    'alexscaves:vanilla_ice_cream',
    'alexscaves:chocolate_ice_cream',
    'alexscaves:sweetberry_ice_cream',
  ]);
  add('createdelightcore:fish_buckets', [
    'minecraft:cod_bucket',
    'minecraft:salmon_bucket',
    'minecraft:tropical_fish_bucket',
    'minecraft:pufferfish_bucket',
    'minecraft:axolotl_bucket',
    'alexsmobs:lobster_bucket',
    'alexsmobs:blobfish_bucket',
    'alexsmobs:stradpole_bucket',
    'alexsmobs:platypus_bucket',
    'alexsmobs:frilled_shark_bucket',
    'alexsmobs:mimic_octopus_bucket',
    'alexsmobs:terrapin_bucket',
    'alexsmobs:comb_jelly_bucket',
    'alexsmobs:cosmic_cod_bucket',
    'alexsmobs:devils_hole_pupfish_bucket',
    'alexsmobs:small_catfish_bucket',
    'alexsmobs:medium_catfish_bucket',
    'alexsmobs:large_catfish_bucket',
    'alexsmobs:flying_fish_bucket',
    'alexsmobs:mudskipper_bucket',
    'alexsmobs:triops_bucket',
    'alexscaves:trilocaris_bucket',
    'alexscaves:lanternfish_bucket',
    'alexscaves:tripodfish_bucket',
    'alexscaves:sea_pig_bucket',
    'crabbersdelight:crab_bucket',
  ]);
  add('createdelightcore:fisson_fuel', [
    'createdelightcore:enriched_uraniumdust',
    'create_new_age:radioactive_thorium',
  ]);
  add('createdelightcore:mint_candy', ['neapolitan:mint_candies', 'alexscaves:frostmint']);
  add('alexscaves:ice_cream_scoop', [
    'createdelightcore:strawberry_ice_cream_scoop',
    'createdelightcore:banana_ice_cream_scoop',
    'createdelightcore:mint_ice_cream_scoop',
    'createdelightcore:adzuki_ice_cream_scoop',
    'createdelightcore:pomegranate_ice_cream_scoop',
    'createdelightcore:lime_ice_cream_scoop',
  ]);
  add('curios:belt', ['alexscaves:sack_of_sating']);
  add('c:dusts/sulfur', ['vintageimprovements:sulfur_chunk']);
  add('c:hidden_from_recipe_viewers', ['vintageimprovements:sulfur_trioxide']);
  add('minecraft:logs', ['alexscaves:licoroot']);
  add('create_new_age:magnet', [
    'alexscaves:block_of_scarlet_neodymium',
    'alexscaves:block_of_azure_neodymium',
  ]);
  add('create_new_age:magnet/force_16', [
    'alexscaves:block_of_scarlet_neodymium',
    'alexscaves:block_of_azure_neodymium',
  ]);
  add('c:ice_cream_block', [
    'alexscaves:vanilla_ice_cream',
    'alexscaves:chocolate_ice_cream',
    'alexscaves:sweetberry_ice_cream',
    'neapolitan:chocolate_ice_cream_block',
    'neapolitan:vanilla_ice_cream_block',
    'neapolitan:strawberry_ice_cream_block',
    'neapolitan:banana_ice_cream_block',
    'neapolitan:mint_ice_cream_block',
    'neapolitan:adzuki_ice_cream_block',
    'collectorsreap:lime_ice_cream_block',
    'collectorsreap:pomegranate_ice_cream_block',
    'collectorsreap:pink_dragon_fruit_ice_cream_block',
    'collectorsreap:lucuma_ice_cream_block',
    'cosmopolitan:apple_ice_cream_block',
    'cosmopolitan:carrot_ice_cream_block',
    'cosmopolitan:glow_berry_ice_cream_block',
    'cosmopolitan:enchanted_fruit_ice_cream_block',
    'cosmopolitan:chiseled_adzuki_ice_cream_block',
    'cosmopolitan:chiseled_banana_ice_cream_block',
    'cosmopolitan:chiseled_mint_ice_cream_block',
    'cosmopolitan:chiseled_vanilla_ice_cream_block',
    'cosmopolitan:chiseled_chocolate_ice_cream_block',
    'cosmopolitan:chiseled_strawberry_ice_cream_block',
    'seasonals:pumpkin_ice_cream_block',
    'seasonals:sweet_berry_ice_cream_block',
    'seasonals:beetroot_ice_cream_block',
  ]);
  add('c:molten_neodymium', [
    'createdelightcore:molten_scarlet_neodymium',
    'createdelightcore:molten_azure_neodymium',
  ]);
});
