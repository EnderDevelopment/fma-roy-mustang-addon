import { world, system, EquipmentSlot, EntityDamageCause, ItemStack } from "@minecraft/server";

const GLOVE_ID = "mustang:ignition_glove";
const RADIUS = 6;          // blast radius in blocks
const DIRECT_DAMAGE = 30;  // damage at the epicenter
const MAX_DAMAGE = 60;     // max theoretical damage output
const RING_TICKS = 12;     // how long the flame ring burns

// ---------- helpers ----------

function hasGlove(player) {
  const equippable = player.getComponent("minecraft:equippable");
  if (!equippable) return false;
  const off = equippable.getEquipment(EquipmentSlot.Offhand);
  if (off && off.typeId === GLOVE_ID) return true;
  const main = equippable.getEquipment(EquipmentSlot.Mainhand);
  return !!(main && main.typeId === GLOVE_ID);
}

function isRaining(dimension) {
  return dimension.getWeather() === "Rain" || dimension.getWeather() === "Thunder";
}

function flameParticle(dimension, location) {
  try {
    dimension.spawnParticle("minecraft:huge_explosion_emitter", location);
  } catch (e) { /* particle may fail outside view */ }
}

function plumeBlast(player) {
  const dimension = player.dimension;
  const head = { ...player.location };
  head.y += 1.5;
  const dir = player.getViewDirection();

  if (isRaining(dimension)) {
    player.sendMessage("§9The rain has doused your flames... Snap is useless in this weather!");
    return;
  }

  const target = player.getBlockFromViewDirection({ maxDistance: 24 });
  const hit = target?.block?.location ?? {
    x: head.x + dir.x * 8,
    y: head.y + dir.y * 8,
    z: head.z + dir.z * 8
  };

  try {
    dimension.playSound("mob.blaze.shoot", head, { volume: 1.5, pitch: 0.9 });
  } catch (e) {}

  // Fire pillar beam from hand to the aimed block
  const steps = 16;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = head.x + (hit.x + 0.5 - head.x) * t;
    const py = head.y + (hit.y + 1 - head.y) * t;
    const pz = head.z + (hit.z + 0.5 - head.z) * t;
    try {
      dimension.spawnParticle("minecraft:basic_flame_particle", { x: px, y: py, z: pz });
    } catch (e) {}
  }

  const pillar = dimension.getEntities({
    location: hit,
    maxDistance: 3,
    excludeTypes: ["minecraft:player"],
    excludeFamilies: ["inanimate"]
  });
  for (const target of pillar) {
    if (target.id === player.id) continue;
    try {
      target.setOnFire(10, true);
      target.applyDamage(DIRECT_DAMAGE, {
        cause: EntityDamageCause.entityAttack,
        damagingEntity: player
      });
    } catch (e) {}
  }
  flameParticle(dimension, hit);
}

function igniteExplosion(player) {
  const dimension = player.dimension;
  const center = { ...player.location };
  center.y += 1;

  if (isRaining(dimension)) {
    player.sendMessage("§9The rain has doused your flames... Snap is useless in this weather!");
    player.dimension.spawnParticle("minecraft:large_explosion", center);
    try {
      player.dimension.playSound("fire.ignite", center);
    } catch (e) {}
    return;
  }

  flameParticle(dimension, center);
  try {
    dimension.playSound("random.explode", center, { volume: 2, pitch: 0.7 });
  } catch (e) {}

  const targets = dimension.getEntities({
    location: center,
    maxDistance: RADIUS,
    excludeTypes: ["minecraft:player"],
    excludeFamilies: ["inanimate"]
  });

  for (const target of targets) {
    if (target.id === player.id) continue;
    const dist = Math.max(0.5, target.location.distanceTo(center));
    // Damage falls off with distance, capped at MAX_DAMAGE
    const falloff = 1 - Math.min(1, dist / (RADIUS + 1));
    const dmg = Math.max(8, Math.round(DIRECT_DAMAGE + falloff * (MAX_DAMAGE - DIRECT_DAMAGE)));
    try {
      target.setOnFire(8, true);
      target.applyDamage(dmg, {
        cause: EntityDamageCause.entityAttack,
        damagingEntity: player
      });
      const dir = {
        x: target.location.x - center.x,
        y: 0.5,
        z: target.location.z - center.z
      };
      const len = Math.max(0.1, Math.hypot(dir.x, dir.y, dir.z));
      target.applyKnockback(dir.x / len, dir.z / len, 1.5, 0.8);
    } catch (e) { /* some entities reject damage */ }
    for (let i = 0; i < 3; i++) {
      flameParticle(dimension, {
        x: target.location.x + (Math.random() - 0.5),
        y: target.location.y + Math.random(),
        z: target.location.z + (Math.random() - 0.5)
      });
    }
  }

  // Flame ring for spectacle and secondary damage ticks
  for (let i = 0; i < RING_TICKS; i++) {
    system.runTimeout(() => {
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 10) {
        try {
          dimension.spawnParticle("minecraft:basic_flame_particle", {
            x: center.x + Math.cos(angle) * RADIUS * 0.8,
            y: center.y + 0.5 + (Math.random() * 0.5),
            z: center.z + Math.sin(angle) * RADIUS * 0.8
          });
        } catch (e) {}
      }
    }, i * 2);
  }

  // Optional 3-block ground scorch: set nearby ground on fire briefly
  const blockLoc = {
    x: Math.floor(center.x),
    y: Math.floor(center.y) - 1,
    z: Math.floor(center.z)
  };
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      try {
        const fireBlock = dimension.getBlock({
          x: blockLoc.x + dx,
          y: blockLoc.y + 1,
          z: blockLoc.z + dz
        });
        if (fireBlock && fireBlock.typeId === "minecraft:air") {
          fireBlock.setType("minecraft:fire");
          system.runTimeout(() => {
            try {
              const b = dimension.getBlock({
                x: blockLoc.x + dx,
                y: blockLoc.y + 1,
                z: blockLoc.z + dz
              });
              if (b && b.typeId === "minecraft:fire") b.setType("minecraft:air");
            } catch (e) {}
          }, 100);
        }
      } catch (e) {}
    }
  }
}

// ---------- event wiring ----------

world.beforeEvents.itemUse.subscribe((event) => {
  const player = event.source;
  if (!player || player.typeId !== "minecraft:player") return;
  if (event.itemStack?.typeId !== GLOVE_ID) return;
  if (!hasGlove(player)) return;
  if (player.isSneaking) {
    system.run(() => plumeBlast(player));
  } else {
    system.run(() => igniteExplosion(player));
  }
});

world.beforeEvents.itemUseOn.subscribe((event) => {
  const player = event.source;
  if (!player || player.typeId !== "minecraft:player") return;
  if (event.itemStack?.typeId !== GLOVE_ID) return;
  if (!hasGlove(player)) return;
  if (player.isSneaking) {
    system.run(() => plumeBlast(player));
  } else {
    system.run(() => igniteExplosion(player));
  }
});

// Weather warning broadcast
system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    if (!hasGlove(player)) continue;
    if (isRaining(player.dimension)) {
      player.onScreenDisplay.setActionBar("§7Rain detected — ignition snap disabled");
    }
  }
}, 40);
