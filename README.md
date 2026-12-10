# Ignition Gloves — FMA Flame Alchemy Add-on (Minecraft Bedrock)

A Minecraft Bedrock Edition add-on inspired by Roy Mustang's flame alchemy: a craftable Ignition Glove you equip in your offhand slot (where shields and totems go), letting you snap your fingers with right-click (hold-to-use on mobile) to unleash two powerful flame attacks — a focused Plume Blast and a devastating Flame Explosion with high damage — all balanced by the classic manga weakness: the glove completely fails while it is raining or thundering.

## Install

1. Download the add-on package (`.mcaddon` file) from the releases page or marketplace listing.
2. Open the file with Minecraft Bedrock Edition installed (double-click on Windows, or "Open with Minecraft" on mobile).
3. Create or edit a world and activate **both** packs: the behavior pack "Roy Mustang - Ignition Gloves" and the resource pack "Roy Mustang - Ignition Gloves (Resources)".
4. Enable the experimental toggle for Beta APIs (the scripts use the `@minecraft/server` module).
5. On multiplayer servers, make sure the packs are applied to the world so all players share the same item.

## Use

1. Craft the Ignition Glove at a crafting table with the shaped recipe:
   - Top row: Leather, Leather, Leather
   - Middle row: Redstone, Fire Charge, Redstone
   - Bottom row: Leather, Leather, Leather
2. Or use the command: `/give @s mustang:ignition_glove`
3. Place the glove in your **offhand slot** (the shield/totem slot). It can also be held in the main hand.
4. Aim at a target and right-click (or press and hold "use" on touch devices):
   - **Normal use (not sneaking): Flame Explosion** — a blast with a 6-block radius dealing up to 60 damage at the core (30 base, scaling up close to the center, minimum 8 at the edge), sets enemies on fire for 8 seconds, applies knockback, spawns a burning flame ring, and briefly sets nearby ground on fire (auto-extinguished).
   - **Sneak + use: Plume Blast** — a focused fire pillar along your view direction (up to 24 blocks), dealing 30 damage and setting targets on fire for 10 seconds, with a flame beam particle trail.
5. Remember the rain rule: while the weather is Rain or Thunder, both attacks are disabled and an action bar warning "Rain detected — ignition snap disabled" appears. Snap anyway and you'll get a message that the rain has doused your flames.

## Notes

- The 3D glove geometry model and the offhand attachable rendering are included; the item texture PNG files must be placed at `textures/items/ignition_glove.png` and `textures/models/ignition_glove.png` in the resource pack.
- Players are never damaged by their own glove, and non-living (inanimate) entities are ignored.
- Requires Minecraft Bedrock 1.26.40+ (item format 1.21.30, Script API `@minecraft/server` 2.9.0).

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/2e1e4bd2-9fec-4cde-a815-7b1ef116e75e?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=2e1e4bd2-9fec-4cde-a815-7b1ef116e75e
