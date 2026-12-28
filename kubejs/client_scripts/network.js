NetworkEvents.dataReceived('kubejs_player_playsound', (e) => {
  e.player.playSound(e.data.get('soundEvent').getAsString());
});

NetworkEvents.dataReceived('spawn_create_particle', (e) => {
  const { fluid, x, y, z, vx, vy, vz, count, speed } = e.data;
  let particle = global.CDClientJavaClasses.$FluidFX.getFluidParticle(Fluid.of(fluid).fluidStack);
  e.player.level.spawnParticles(particle, true, x, y, z, vx, vy, vz, count, speed);
});

NetworkEvents.dataReceived('openholo', (e) => {
  let gui = global.CDClientJavaClasses.$HoloGui.getInstance();
  Client.setScreen(gui);
  gui.onShow();
});

// Alt 连锁套壳/拆壳与按键提示已迁入 CDC Java，原先的 isPlayerAltDown 发包与每 10 tick rayTrace 提示段已删除：
// - 客户端：client/ChainCasingInput.java（Alt 状态同步）、client/PackInputHints.java（连锁提示、BetterCombat 按键提示）
// - 服务端：compat/create/BasicInteractions.java（连锁套壳/拆壳）、network/ChainCasingModifierPayload.java、network/MiningKeyHintPayload.java
