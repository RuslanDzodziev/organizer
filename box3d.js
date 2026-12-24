/* Боксакомбат 3D — объёмные бойцы поверх игрового движка.
   Работает как отдельный WebGL-слой: игровая логика, HUD, звук и эффекты
   остаются прежними, а рисованные спрайты бойцов заменяются живыми 3D-моделями
   с иерархическим скелетом и процедурной анимацией. */
(function () {
  'use strict';
  if (!window.THREE) { console.warn('BC3D: THREE не загружен'); return; }
  var T = window.THREE;
  var DEG = Math.PI / 180;

  // ------------------------------------------------------------------ palette / roster
  var ROSTER = [
    { name:'Тайфун', scale:1.16, bulk:1.03, skin:'#c58a68', skinDark:'#9c6147', top:'#303f4d', trim:'#50d8ff', pants:'#126455', belt:'#1d3244', boots:'#182229', glove:'#202a32', hair:'#15191f', hairStyle:'spiky', sleeves:false, cyberArm:1, pauldron:'#7794aa', metal:'#9ebdd1', accent:'#49d7ff', pantsTrim:'#29b39c', bootsSole:'#0d1419' },
    { name:'Искра', scale:1.075, bulk:0.86, female:true, skin:'#d59a73', skinDark:'#a66c4c', top:'#242830', trim:'#ff9a3c', pants:'#202329', belt:'#e18332', boots:'#191c22', glove:'#252b33', hair:'#1b1719', hairStyle:'ponytail', hairAccent:'#ff7a2f', sleeves:false, shinArmor:'#c58c35', accent:'#ff8b36', pantsTrim:'#ff7b2f', bootsSole:'#101216' },
    { name:'Тень', scale:1.12, bulk:0.98, skin:'#c78e6e', skinDark:'#966148', top:'#182b49', trim:'#6fcbff', pants:'#111d32', belt:'#3996d8', boots:'#141d2a', glove:'#19293b', hair:'#111827', hairStyle:'hood', masked:true, sleeves:true, pauldron:'#8ca9c2', metal:'#a9c3d7', forearmArmor:true, accent:'#51c7ff', pantsTrim:'#2a8ad6', shinArmor:'#7f9aae', bootsSole:'#0b111a' },
    { name:'Гроза', scale:1.085, bulk:0.86, female:true, skin:'#e1b89f', skinDark:'#b98772', top:'#673c92', trim:'#e0b3ff', pants:'#321d52', belt:'#9e68d1', boots:'#281b3e', glove:'#44265f', hair:'#e3deef', hairStyle:'ponytail', sleeves:false, accentsGlow:'#c579ff', shinArmor:'#8e61ba', accent:'#d38aff', pantsTrim:'#b166ff', bootsSole:'#190f29' },
    { name:'Титан', scale:1.235, bulk:1.24, skin:'#774b39', skinDark:'#533126', top:'#4e2022', trim:'#ffb35d', pants:'#1c2029', belt:'#c46e32', boots:'#24252c', glove:'#3b1e22', hair:'#17191d', hairStyle:'bald', beard:'#17191d', sleeves:false, pauldron:'#a84d2d', metal:'#e0914f', chestArmor:true, forearmArmor:true, accent:'#ff8d3c', pantsTrim:'#a4442b', shinArmor:'#a04b2f', bootsSole:'#11141a' },
    { name:'Медведь', scale:1.28, bulk:1.36, bear:true, skin:'#795b3d', skinDark:'#4c3828', top:'#38584c', trim:'#7ef4bd', pants:'#172d2b', belt:'#273c35', boots:'#2d241d', glove:'#1b302d', hair:'#795b3d', hairStyle:'bear', sleeves:false, pauldron:'#396756', metal:'#568b79', accent:'#62efb6', pantsTrim:'#3b8b72', bootsSole:'#151b18' },
    { name:'Кобра', scale:1.085, bulk:0.87, female:true, skin:'#c98d6b', skinDark:'#986249', top:'#1b2f28', trim:'#e7e45c', pants:'#171b1c', belt:'#b6ae3b', boots:'#1c2321', glove:'#1d342c', hair:'#b5482a', hairStyle:'ponytail', sleeves:false, accent:'#e9eb5c', pantsTrim:'#d6c641', shinArmor:'#8d9139', bootsSole:'#101413' },
    { name:'Риф', scale:1.185, bulk:1.19, skin:'#b87c58', skinDark:'#88543b', top:'skin', trim:'#5bf0d8', pants:'#116e72', belt:'#d9b45d', boots:'#b87c58', glove:'#1d5c61', hair:'#1a1716', hairStyle:'short', sleeves:false, forearmArmor:false, accent:'#45e1d1', pantsTrim:'#22b8b0', bareLegs:true, bootsSole:'#77503c', bracer:'#c49d55' },
    { name:'Фантом', scale:1.13, bulk:0.96, skin:'#d2a583', skinDark:'#a87658', top:'#d8d9cf', trim:'#6ff0cb', pants:'#bfc5be', belt:'#25a88d', boots:'#c5c9c1', glove:'#d7e0d8', hair:'#e5e6dd', hairStyle:'hood', masked:true, sleeves:true, forearmArmor:true, pauldron:'#b3c7bd', metal:'#d5e5de', accent:'#67e9c6', pantsTrim:'#56cdb3', shinArmor:'#aabdb4', bootsSole:'#62706d', ribbons:true },
    { name:'Вега', scale:1.085, bulk:0.88, female:true, skin:'#e2b593', skinDark:'#b58463', top:'#63283a', trim:'#f3c16f', pants:'#1e1d22', belt:'#bd8d4a', boots:'#241c21', glove:'#5f2639', hair:'#d9ba72', hairStyle:'short', sleeves:true, pauldron:'#7c3648', metal:'#c99256', accent:'#f4be6e', pantsTrim:'#8e4b43', shinArmor:'#5f2838', bootsSole:'#131015' },
    { name:'Базальт', scale:1.235, bulk:1.34, skin:'#bd8563', skinDark:'#8b5b43', top:'#4a3427', trim:'#ffc16b', pants:'#342a24', belt:'#9a7548', boots:'#49382b', glove:'#5f3d2c', hair:'#80553a', hairStyle:'short', beard:'#7b4d37', sleeves:false, fur:true, furColor:'#66503a', bracer:'#9f7a52', forearmArmor:true, metal:'#bea06e', accent:'#ffa44f', pantsTrim:'#b4773f', bootsSole:'#231b16' },
    { name:'Стрела', scale:1.11, bulk:0.96, skin:'#d8a17e', skinDark:'#aa7658', top:'skin', trim:'#ffe28a', pants:'#a72e34', belt:'#e9d8b0', boots:'#e7e2d5', glove:'#b83b3d', hair:'#e7ce6f', hairStyle:'short', sleeves:false, accent:'#ff665d', pantsTrim:'#f0b24c', bootsSole:'#b8aa95', socks:'#f1e8dc' },
    { name:'Беркут', scale:1.18, bulk:1.13, skin:'#ad7860', skinDark:'#805341', top:'#263a35', trim:'#f4c65e', pants:'#1c2525', belt:'#b98942', boots:'#2c2c25', glove:'#35453e', hair:'#4f3928', hairStyle:'helmet', helmet:'#7d6847', sleeves:true, pauldron:'#aa813d', metal:'#d8ac62', chestArmor:true, forearmArmor:true, accent:'#ffd36b', pantsTrim:'#b58b42', shinArmor:'#92733d', bootsSole:'#111712', feathers:'#d6ad58' },
    { name:'Мираж', scale:1.095, bulk:0.95, skin:'#8e6955', skinDark:'#68483b', top:'#2c2331', trim:'#ffd36f', pants:'#201b26', belt:'#d4a743', boots:'#292331', glove:'#4b3548', hair:'#d6aa4c', hairStyle:'hood', masked:true, maskColor:'#c69d48', sleeves:true, pauldron:'#8c744a', metal:'#d8b65a', accent:'#ffd66e', pantsTrim:'#84632d', shinArmor:'#826b42', bootsSole:'#15111b' },
    { name:'Буря', scale:1.085, bulk:0.87, female:true, skin:'#e2b194', skinDark:'#b17f66', top:'#263e8d', trim:'#8fc5ff', pants:'#1b2c6e', belt:'#4e80d6', boots:'#344b88', glove:'#2c4ba4', hair:'#f13c98', hairStyle:'mohawk', sleeves:false, pauldron:'#507bd2', metal:'#7ab8f4', accent:'#60a9ff', pantsTrim:'#5e9df4', shinArmor:'#4e78ce', bootsSole:'#151f3a', kneeArmor:true },
    { name:'Молот', scale:1.22, bulk:1.54, skin:'#b97e5d', skinDark:'#895a43', top:'#5d3f2c', trim:'#e9b96f', pants:'#39291e', belt:'#bd8a4d', boots:'#3e2c21', glove:'#4b3428', hair:'#231d19', hairStyle:'helmet', helmet:'#987142', sleeves:false, belly:true, pauldron:'#8a683f', metal:'#c39754', accent:'#f3bb67', pantsTrim:'#b27b40', skirt:'#452f23', bootsSole:'#1c130e', helmetCrest:'#b74137' },
    { name:'Комета', scale:1.09, bulk:0.85, female:true, skin:'#e1b79d', skinDark:'#b18269', top:'#167d82', trim:'#ecfff8', pants:'#12696e', belt:'#c8f3e4', boots:'#e4efed', glove:'#1b8a8e', hair:'#eef2f0', hairStyle:'ponytail', sleeves:true, accent:'#32e4d2', pantsTrim:'#f4ffff', shinArmor:'#cfb05e', metal:'#f0d589', bootsSole:'#a7c4c0', longSleeve:true },
    { name:'Гранит', scale:1.245, bulk:1.38, skin:'#8e8079', skinDark:'#655956', top:'#34393d', trim:'#a8c0c8', pants:'#33383a', belt:'#707b7a', boots:'#272d30', glove:'#3b4448', hair:'#262523', hairStyle:'bald', beard:'#262523', sleeves:false, forearmArmor:false, chestArmor:false, bracer:'#4f5d61', accent:'#9eb8c2', pantsTrim:'#586568', bootsSole:'#15191b', scars:true, harness:true }
  ];

  // ------------------------------------------------------------------ helpers
  var sphereGeo = new T.SphereGeometry(1, 18, 12);
  var lowSphereGeo = new T.IcosahedronGeometry(1, 1);
  var coneGeo = new T.ConeGeometry(1, 1, 10);
  var boxGeo = new T.BoxGeometry(1, 1, 1);
  var torusGeo = new T.TorusGeometry(1, 0.16, 8, 22);
  var capsuleCache = {};
  function capsule(r, len) {
    var k = r.toFixed(1) + ':' + len.toFixed(1);
    return capsuleCache[k] || (capsuleCache[k] = new T.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 4, 10));
  }
  var cylCache = {};
  function cyl(rt, rb, h, seg) {
    var k = [rt.toFixed(1), rb.toFixed(1), h.toFixed(1), seg || 12].join(':');
    return cylCache[k] || (cylCache[k] = new T.CylinderGeometry(rt, rb, h, seg || 12));
  }
  function std(color, roughness, metalness, emissive, ei) {
    var m = new T.MeshStandardMaterial({ color: new T.Color(color), roughness: roughness == null ? 0.62 : roughness, metalness: metalness || 0 });
    if (emissive) { m.emissive = new T.Color(emissive); m.emissiveIntensity = ei == null ? 0.55 : ei; }
    return m;
  }
  function lighten(hex, k) { var c = new T.Color(hex); c.lerp(new T.Color('#ffffff'), k); return c; }
  function darken(hex, k) { var c = new T.Color(hex); c.lerp(new T.Color('#000000'), k); return c; }
  function add(parent, geo, mat, x, y, z, sx, sy, sz, rx, ry, rz) {
    var m = new T.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (sx != null) m.scale.set(sx, sy == null ? sx : sy, sz == null ? (sy == null ? sx : sy) : sz);
    if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
    parent.add(m); return m;
  }
  function ell(parent, r, mat, x, y, z, sx, sy, sz, rx, ry, rz) { return add(parent, sphereGeo, mat, x, y, z, r * (sx == null ? 1 : sx), r * (sy == null ? 1 : sy), r * (sz == null ? 1 : sz), rx, ry, rz); }
  function box(parent, w, h, d, mat, x, y, z, rx, ry, rz) { return add(parent, boxGeo, mat, x, y, z, w, h, d, rx, ry, rz); }
  function grp(parent, x, y, z) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); parent.add(g); return g; }

  // ------------------------------------------------------------------ character builder
  function buildHumanoid(def, id) {
    var b = def.bulk || 1, female = !!def.female, M = {};
    var root = new T.Group(), yaw = new T.Group(); root.add(yaw);
    M.skin = std(def.skin, 0.5, 0.02);
    M.skinDark = std(def.skinDark || def.skin, 0.58, 0.0);
    M.skinLight = std(lighten(def.skin, 0.08), 0.48, 0.03);
    M.cloth = std(def.top === 'skin' ? def.skin : def.top, 0.68, 0.04);
    M.clothLight = std(lighten(def.top === 'skin' ? def.skin : def.top, 0.10), 0.64, 0.04);
    M.clothDark = std(darken(def.top === 'skin' ? def.skin : def.top, 0.28), 0.72, 0.03);
    M.pants = std(def.pants, 0.69, 0.03);
    M.pantsLight = std(lighten(def.pants, 0.11), 0.66, 0.03);
    M.trim = std(def.trim || def.accent || '#ffb85c', 0.42, 0.25, def.accent || def.trim, 0.22);
    M.accent = std(def.accent || '#ffb85c', 0.32, 0.35, def.accent || def.trim, 0.55);
    M.belt = std(def.belt || '#473a31', 0.48, 0.28);
    M.glove = std(def.glove || '#24272c', 0.43, 0.10);
    M.boot = std(def.boots || '#23262d', 0.52, 0.14);
    M.sole = std(def.bootsSole || '#12151a', 0.82, 0.0);
    M.hair = std(def.hair || '#1b1b1d', 0.78, 0.02);
    M.metal = std(def.metal || '#aebcc7', 0.28, 0.78);
    M.metalDark = std(darken(def.metal || '#8a9aa4', 0.45), 0.36, 0.72);
    M.pauldron = std(def.pauldron || def.metal || '#8d9aa0', 0.32, 0.68);
    M.eyeWhite = std('#f2eee6', 0.32, 0.0, '#fff4df', 0.22);
    M.dark = std('#0c1015', 0.34, 0.2);
    M.hairAccent = std(def.hairAccent || def.accent || '#ff8a3d', 0.6, 0.06, def.hairAccent || def.accent, 0.32);
    M.fur = std(def.furColor || '#6a5039', 0.96, 0.0);
    M.furDark = std(darken(def.furColor || '#6a5039', 0.28), 1.0, 0.0);
    var skinForArms = def.top === 'skin' ? M.skin : M.skin;

    // --- pelvis / belt
    ell(yaw, 39 * b, M.pants, 0, -2, 0, 0.80, 0.62, 1.08);
    // hips side panels for shorts
    if (!def.masked || def.bear) {
      ell(yaw, 27 * b, M.pantsLight, 2, -8, 27 * b, 0.62, 0.90, 0.62);
      ell(yaw, 27 * b, M.pantsLight, 2, -8, -27 * b, 0.62, 0.90, 0.62);
    }
    add(yaw, cyl(37 * b, 38 * b, 12, 16), M.belt, 0, 8, 0, 0.80, 1, 1.04);
    if (def.pantsTrim) box(yaw, 10, 13, 34 * b, std(def.pantsTrim, 0.52, 0.12), 28 * b, 8, 9 * b);
    if (def.belt) box(yaw, 8, 12, 16, M.accent, 31 * b * 0.80, 8, 0);
    if (def.skirt) {
      var skMat = std(def.skirt, 0.84, 0.02);
      var skirt = add(yaw, new T.CylinderGeometry(35 * b, 44 * b, 82, 10, 1, true), skMat, 0, -34, 0, 0.80, 1, 1.02);
      skirt.material.side = T.DoubleSide;
      for (var si = -2; si <= 2; si++) box(yaw, 4, 78, 9, M.belt, 30 * b * 0.8, -34, si * 20 * b);
    }

    // --- torso
    var torso = grp(yaw, 0, 2, 0);
    var torsoSkin = def.top === 'skin';
    var torsoMat = torsoSkin ? M.skin : M.cloth;
    ell(torso, 37 * b, torsoSkin ? M.skin : M.cloth, 0, 20, 0, 0.72, 0.92, 0.92);
    var belly = !!def.belly;
    if (belly) {
      ell(torso, 47 * b, torsoMat, 8 * b, 8, 0, 0.98, 0.92, 0.98);
      ell(torso, 49 * b, torsoSkin ? M.skin : M.clothLight, 0, 58, 0, 0.76, 0.80, 1.04);
    } else {
      ell(torso, 52 * b, torsoMat, 2, 60, 0, 0.76, 0.83, 1.04);
      if (torsoSkin) {
        // выраженные грудные и пресс для открытого торса
        ell(torso, 23 * b, M.skinLight, 25 * b, 69, 20 * b, 0.54, 0.64, 0.86);
        ell(torso, 23 * b, M.skinLight, 25 * b, 69, -20 * b, 0.54, 0.64, 0.86);
        for (var ab = 0; ab < 3; ab++) {
          ell(torso, 12 * b, M.skinLight, 24 * b, 45 - ab * 15, 11 * b, 0.48, 0.62, 0.72);
          ell(torso, 12 * b, M.skinLight, 24 * b, 45 - ab * 15, -11 * b, 0.48, 0.62, 0.72);
        }
      } else {
        // мягкий объём груди и складки одежды
        ell(torso, 21 * b, M.clothLight, 24 * b, 66, 19 * b, 0.52, 0.65, 0.88);
        ell(torso, 21 * b, M.clothDark, 19 * b, 67, -19 * b, 0.52, 0.65, 0.88);
        if (!female && !def.chestArmor) box(torso, 10, 42, 5, M.clothDark, 38 * b, 46, 0);
      }
    }
    if (def.chestArmor) {
      // бронежилет: центральная пластина и канты
      ell(torso, 51 * b, M.metalDark, 4, 60, 0, 0.75, 0.80, 1.02);
      box(torso, 17, 56, 66 * b, M.metal, 34 * b, 59, 0);
      ell(torso, 25 * b, M.metal, 31 * b, 72, 24 * b, 0.48, 0.66, 0.76);
      ell(torso, 25 * b, M.metal, 31 * b, 72, -24 * b, 0.48, 0.66, 0.76);
      box(torso, 8, 8, 9, M.accent, 46 * b, 60, 0);
      box(torso, 5, 44, 5, M.accent, 43 * b, 50, 30 * b);
      box(torso, 5, 44, 5, M.accent, 43 * b, 50, -30 * b);
    }
    if (!torsoSkin && !def.chestArmor) {
      // ворот / вырез
      ell(torso, 27 * b, M.clothDark, -1, 88, 0, 0.78, 0.36, 1.06);
      if (def.ribbons) {
        var sashMat = std(def.accent, 0.55, 0.05, def.accent, 0.25);
        box(torso, 9, 84, 10, sashMat, 35 * b, 43, 15 * b, 0, 0, -0.10);
        box(torso, 8, 98, 9, sashMat, -34 * b, 34, -14 * b, 0, 0, 0.16);
      }
      if (def.harness) {
        box(torso, 9, 76, 20 * b, M.trim, 36 * b, 64, 20 * b, 0, 0, -0.25);
        box(torso, 9, 76, 20 * b, M.trim, 36 * b, 64, -20 * b, 0, 0, -0.25);
        ell(torso, 10 * b, M.metal, 38 * b, 66, 0, 0.42, 0.75, 0.82);
      }
    }
    // рукава-жилет у Тайфуна: тёмный капюшон на спине
    if (id === 0) {
      ell(torso, 28 * b, M.clothDark, -24, 93, 0, 0.9, 0.58, 1.02);
      ell(torso, 20 * b, M.cloth, -30, 101, 0, 0.95, 0.5, 1.13);
    }
    if (def.fur) {
      var furPiv = grp(torso, 0, 91, 0);
      for (var fi = 0; fi < 11; fi++) {
        var fa = -1.05 + fi * 0.21;
        ell(furPiv, (30 + (fi % 3) * 5) * b, fi % 2 ? M.fur : M.furDark, Math.sin(fa) * 22 * b, (fi % 2) * 7 - 8, Math.sin((fi - 5.5) * 0.42) * 57 * b, 0.95, 0.85, 1.0);
      }
      for (var f2 = 0; f2 < 5; f2++) ell(torso, 17 * b, M.furDark, -37 * b, 89 - f2 * 12, (f2 % 2 ? 22 : -22) * b, 0.7, 1.15, 0.75, 0, 0, -0.3);
    }
    if (def.pauldron) {
      [-1, 1].forEach(function (side) {
        var pad = grp(torso, -2, 93, side * 48 * b);
        ell(pad, 30 * b, M.pauldron, 0, 4, 0, 1.0, 0.62, 1.04);
        ell(pad, 25 * b, M.metal, 2, 10, side * 3, 0.95, 0.45, 0.98);
        box(pad, 38 * b, 5, 8, M.accent, 1, 15, 0);
        if (id === 12) {
          for (var f = 0; f < 3; f++) {
            var feather = add(pad, coneGeo, std(def.feathers || def.accent, 0.44, 0.45), -16 - f * 10, 19 + f * 3, side * (7 + f * 6), 5.5 * b, 34 - f * 4, 4.5, 0.2, 0, 0.58 + f * 0.16);
          }
        }
        if (id === 15) {
          // рогатый шлемоподобный наплечник
          add(pad, coneGeo, M.metal, 3, 21, side * 14, 8, 25, 8, 0, side * 0.3, -0.2);
        }
      });
    }
    if (id === 16) {
      box(torso, 6, 64, 5, std('#f5fff9', 0.44, 0.12, '#d8fff2', 0.18), 39 * b, 55, 9 * b);
      box(torso, 6, 64, 5, std('#f5fff9', 0.44, 0.12, '#d8fff2', 0.18), 39 * b, 55, -9 * b);
    }
    if (id === 1) {
      // оранжевая полоса на спортивном топе
      box(torso, 4, 52, 36 * b, M.trim, 39 * b, 55, 0);
    }

    // --- neck & head
    var neckBase = grp(torso, 2, 102, 0);
    add(neckBase, cyl(15 * b, 17 * b, 21, 14), M.skin, 0, 5, 0);
    if (def.masked && def.hairStyle === 'hood') add(neckBase, cyl(20 * b, 22 * b, 22, 14), M.cloth, 0, 2, 0);
    var headPivot = grp(neckBase, 0, 10, 0);
    var head = grp(headPivot, 0, 0, 0);
    var R = 28.5, hy = 24;
    ell(head, R, def.masked && def.hairStyle === 'hood' && def.maskColor ? std(def.maskColor, 0.36, 0.45) : M.skin, 2, hy, 0, 1.0, 1.08, 0.94);
    ell(head, 20, M.skinDark, 9, hy - 11, 0, 0.92, 0.72, 0.88); // подбородок
    // уши
    ell(head, 6.5, M.skinDark, -3, hy + 1, 26, 0.55, 1.05, 0.6);
    ell(head, 6.5, M.skinDark, -3, hy + 1, -26, 0.55, 1.05, 0.6);
    // нос
    ell(head, 5.2, M.skinDark, 29, hy - 1, 0, 0.8, 1.05, 0.82);
    if (!def.masked && !def.bear) {
      // глаза и брови
      [-1, 1].forEach(function (s) {
        ell(head, 4.2, M.eyeWhite, 26.8, hy + 4, s * 9.6, 0.42, 0.58, 0.92);
        ell(head, 2.35, M.dark, 29.0, hy + 4, s * 9.3, 0.42, 0.8, 0.76);
        box(head, 3.2, 2.2, 11, def.hair && def.hairStyle !== 'bald' ? M.hair : M.skinDark, 26.6, hy + 10.6, s * 9.6, 0, 0, s * -0.15);
      });
      // рот
      box(head, 2.5, 2.2, 12, std('#3b1f20', 0.8, 0), 28.1, hy - 11.5, 0);
    }
    if (def.masked) {
      var maskMat = std(def.maskColor || darken(def.top, 0.24), 0.62, 0.05);
      ell(head, 25.5, maskMat, 12, hy - 5, 0, 0.82, 0.78, 1.0);
      // светящиеся прорези для глаз
      var eyeMat = std(def.accent || '#6cf4ff', 0.25, 0.2, def.accent || '#6cf4ff', 2.0);
      [-1, 1].forEach(function (s) {
        ell(head, 6.1, eyeMat, 26.0, hy + 5, s * 10.2, 0.28, 0.45, 1.0, 0, 0, s * -0.14);
      });
      // шов/кант маски
      if (def.hairStyle !== 'hood') box(head, 3, 4, 34, M.trim, 33.5, hy + 5, 0);
    }

    // --- hair & headgear
    if (def.hairStyle === 'short' || def.hairStyle === 'spiky') {
      ell(head, 29.5, M.hair, -9, hy + 7, 0, 1.0, 0.95, 0.98);
      ell(head, 22, M.hair, 8, hy + 17, 0, 1.0, 0.64, 1.03);
      if (def.hairStyle === 'spiky') {
        [[17, 46, 0, 16, 9, 0.25], [5, 51, 7, 20, 11, -0.22], [3, 50, -8, 18, 10, 0.28], [-9, 52, 0, 20, 12, -0.42], [-19, 47, 6, 16, 10, -0.55], [-21, 44, -8, 16, 9, -0.62]].forEach(function (s) {
          add(head, coneGeo, M.hair, s[0], s[1], s[2], s[4], s[3], s[4] * 0.8, 0.05, 0, s[5]);
        });
      }
      if (def.beard) ell(head, 21, std(def.beard, 0.9, 0), 11, hy - 15, 0, 1.02, 0.92, 0.94);
    } else if (def.hairStyle === 'ponytail') {
      ell(head, 30.2, M.hair, -10, hy + 7, 0, 1.0, 0.98, 1.0);
      ell(head, 24, M.hair, 8, hy + 19, 0, 1.0, 0.62, 1.02);
      ell(head, 18, M.hair, -12, hy + 1, 13, 0.92, 0.8, 0.78);
      ell(head, 18, M.hair, -12, hy + 1, -13, 0.92, 0.8, 0.78);
      var tail = grp(head, -27, hy + 24, 0);
      tail.rotation.z = -0.72;
      ell(tail, 14, M.hairAccent, -4, 4, 0, 1.0, 1.25, 0.82);
      ell(tail, 16, M.hair, -8, 20, 0, 0.95, 1.5, 0.80);
      ell(tail, 12, M.hair, -12, 46, 0, 0.94, 1.55, 0.74);
      ell(tail, 8, M.hair, -13, 68, 0, 0.9, 1.5, 0.72);
      ell(tail, 15, M.accent, -1, 1, 0, 0.95, 0.42, 0.95, Math.PI / 2, 0, 0);
    } else if (def.hairStyle === 'mohawk') {
      [[17, 51, 0, 20, 10], [7, 55, 2, 26, 11], [-3, 57, 3, 28, 12], [-14, 56, 4, 27, 11], [-23, 52, 4, 22, 9], [-29, 46, 2, 18, 8]].forEach(function (s) {
        add(head, coneGeo, M.hair, s[0], s[1], s[2], s[4], s[3], s[4] * 0.8, 0, 0, -0.20 + (17 - s[0]) * 0.008);
      });
    } else if (def.hairStyle === 'hood') {
      var hoodMat = std(def.top === 'skin' ? def.trim : def.top, 0.80, 0.03);
      ell(head, 35.5, hoodMat, -12, hy + 6, 0, 1.02, 1.10, 1.03);
      ell(head, 22, hoodMat, -30, hy - 9, 0, 0.95, 1.05, 1.12);
      var rim = add(head, torusGeo, def.maskColor ? M.metal : M.clothLight, 20, hy + 1, 0, 23.5, 25.5, 4.0, 0, Math.PI / 2, 0);
      if (id === 2) {
        // металлический обод и шарф
        add(head, torusGeo, M.metal, 17, hy + 0, 0, 25, 26, 1.7, 0, Math.PI / 2, 0);
        box(head, 6, 10, 12, M.accent, -2, hy + 28, 0);
      }
    } else if (def.hairStyle === 'helmet') {
      var hmat = std(def.helmet || '#8b6a43', 0.34, 0.68);
      ell(head, 32, hmat, 0, hy + 2, 0, 1.04, 1.08, 1.0);
      ell(head, 23, hmat, 15, hy - 13, 0, 1.0, 0.8, 0.94);
      var visorMat = std('#12100e', 0.3, 0.5);
      box(head, 8, 13, 40, visorMat, 26, hy + 3, 0);
      var visorGlow = std(def.accent || '#ffd36b', 0.24, 0.3, def.accent || '#ffd36b', 2.2);
      [-1, 1].forEach(function (s) { ell(head, 4.2, visorGlow, 29.5, hy + 3, s * 10.5, 0.32, 0.5, 1.2); });
      if (id === 12) {
        add(head, coneGeo, M.metal, 37, hy - 3, 0, 10, 30, 8, 0, 0, -Math.PI / 2 - 0.12);
        box(head, 8, 8, 45, M.pauldron, 2, hy + 14, 0);
        add(head, coneGeo, M.trim, -10, hy + 28, 0, 11, 24, 10, 0, 0, 0.25);
      }
      if (id === 15) {
        var crest = add(head, new T.TorusGeometry(24, 5.5, 7, 18, Math.PI), std(def.helmetCrest || '#b23a32', 0.68, 0.05), -2, hy + 19, 0, 1, 1.26, 1.1, 0, 0, 0.08);
        crest.rotation.y = Math.PI / 2;
        box(head, 6, 23, 14, M.metal, 23, hy - 7, 0);
      }
    }

    // --- arms
    function makeArm(side) {
      var cyber = def.cyberArm === side;
      var shoulder = grp(torso, 0, 92, side * 49 * b);
      var rU = 16.2 * b * (female ? 0.82 : 1) * (cyber ? 1.08 : 1);
      var upperMat = def.longSleeve ? M.cloth : def.sleeves ? (id === 0 ? M.skinDark : M.cloth) : skinForArms;
      if (cyber) upperMat = M.metalDark;
      // плечевой сустав
      ell(shoulder, rU * 1.03, upperMat, 0, -4, 0, 1.04, 1.04, 1.0);
      if (def.pauldron) {
        // наплечник уже добавлен к торсу; здесь только тёмная подкладка
      }
      var upperMesh = add(shoulder, capsule(rU, 76 * (def.bulk > 1.2 ? 1.0 : 1.0)), upperMat, 0, -38, 0);
      if (cyber) {
        add(shoulder, torusGeo, M.metal, 0, -23, 0, rU + 2, rU + 2, 1.5, Math.PI / 2, 0, 0);
        box(shoulder, 5, 39, 6, M.accent, 11, -45, side * 8);
        ell(shoulder, rU * 1.12, M.metal, 0, 0, 0, 0.95, 0.75, 1.02);
      } else if (def.bracer) {
        add(shoulder, torusGeo, std(def.bracer, 0.45, 0.25), 0, -16, 0, rU + 0.5, rU + 0.5, 1.3, Math.PI / 2, 0, 0);
      }
      var elbow = grp(shoulder, 0, -76, 0);
      var rF = 13.6 * b * (female ? 0.82 : 1) * (cyber ? 1.18 : 1);
      var foreMat = cyber ? M.metal : def.forearmArmor ? M.metalDark : def.sleeves ? M.cloth : skinForArms;
      if (def.bracer) foreMat = std(def.bracer, 0.48, 0.20);
      ell(elbow, rF * 1.03, foreMat, 0, 0, 0, 1, 1, 1);
      add(elbow, capsule(rF, 72), foreMat, 0, -36, 0);
      if (cyber) {
        ell(elbow, rF * 1.23, M.metal, 1, -29, 0, 1.0, 1.42, 1.04);
        box(elbow, 5, 44, 5, M.accent, rF + 1.5, -34, side * 0);
        add(elbow, torusGeo, M.metal, 0, -57, 0, rF + 1.8, rF + 1.8, 1.6, Math.PI / 2, 0, 0);
      } else if (def.forearmArmor) {
        ell(elbow, rF * 1.15, M.metalDark, 0, -36, 0, 0.95, 1.58, 1.02);
        if (def.bracer) add(elbow, torusGeo, M.accent, 0, -19, 0, rF + 1.6, rF + 1.6, 1.4, Math.PI / 2, 0, 0);
        box(elbow, 4.5, 32, 5, M.accent, rF * 1.10, -35, side * 3);
      }
      var hand = grp(elbow, 0, -72, 0);
      var rG = (def.bear ? 22 : 19.2) * b;
      if (def.bracer && !def.glove) { /* открытые кисти */ }
      add(hand, torusGeo, M.trim, 0, 2, 0, rF + 1.2, rF + 1.2, 2.2, Math.PI / 2, 0, 0);
      ell(hand, rG, M.glove, 3, -17, 0, 1.03, 1.18, 0.96);
      ell(hand, rG * 0.72, M.glove, 13, -12, side * 4, 0.86, 0.72, 0.78); // большой палец
      if (cyber) box(hand, 5, 18, 31, M.accent, 0, -12, 0, 0, 0, 0);
      return { shoulder: shoulder, elbow: elbow, hand: hand, rU: rU, rF: rF };
    }
    var armNear = makeArm(1), armFar = makeArm(-1);

    // --- legs
    function makeLeg(side) {
      var hip = grp(yaw, 0, -4, side * 23 * b);
      var rT = 22 * b * (female ? 0.88 : 1);
      var thighMat = def.pants;
      ell(hip, rT * 1.02, M.pants, 0, -3, 0, 0.95, 1.03, 0.98);
      add(hip, capsule(rT, 92), M.pants, 0, -46, 0);
      if (def.pantsTrim && side === 1) box(hip, 6, 55, 6, std(def.pantsTrim, 0.55, 0.10, def.pantsTrim, 0.12), 18 * b, -45, 9 * b, 0, 0, 0.04);
      var knee = grp(hip, 0, -92, 0);
      var rS = 17.4 * b * (female ? 0.84 : 1);
      var shinMat = def.bareLegs ? M.skin : def.sleeves ? M.cloth : def.boots && def.socks ? std(def.socks, 0.72, 0.02) : M.pants;
      if (def.bareLegs) shinMat = M.skin;
      if (def.bear) shinMat = M.fur;
      ell(knee, rS * 1.02, shinMat, 0, 0, 0, 1, 1, 1);
      add(knee, capsule(rS, 86), shinMat, 0, -43, 0);
      if (def.kneeArmor) ell(knee, rS * 1.03, M.metalDark, 6, -1, 0, 0.72, 0.95, 1.04);
      if (def.shinArmor) {
        var shMat = std(def.shinArmor, 0.34, 0.66);
        // поножи / голени
        ell(knee, rS * 1.07, shMat, 1, -34, 0, 0.95, 1.58, 1.0);
        box(knee, 4.5, 52, 6, M.accent, rS * 0.96, -33, side * 3);
        if (id === 14 || id === 16) box(knee, 3.5, 48, 4.5, M.trim, rS + 1.2, -32, 0);
      }
      if (def.bear) {
        // густая шерсть на ногах
        ell(knee, rS * 1.06, M.fur, 3, -18, 0, 1.0, 1.05, 1.0);
        ell(knee, rS * 1.03, M.furDark, -5, -49, 0, 1.0, 0.95, 1.0);
      }
      if (id === 7) {
        // повязки на голени
        box(knee, rS * 1.75, 5, rS * 1.75, std('#d8c49f', 0.8, 0), 0, -25, 0);
        box(knee, rS * 1.75, 5, rS * 1.75, std('#d8c49f', 0.8, 0), 0, -48, 0);
      }
      var ankle = grp(knee, 0, -86, 0);
      var bootMat = def.bareLegs ? M.skin : M.boot;
      if (def.bear) bootMat = M.fur;
      if (def.socks) add(ankle, cyl(rS * 1.05, rS * 0.95, 23, 12), std(def.socks, 0.76, 0.0), 0, -1, 0);
      // стопа: вытянутый округлый объём
      ell(ankle, 15.5 * b, bootMat, 13, -8, 0, 1.72, 0.88, 1.04);
      ell(ankle, 10.5 * b, bootMat, -5, -5, 0, 1.05, 1.08, 1.0);
      box(ankle, 41 * b, 4.5, 23 * b, M.sole, 13 * b, -18.2, 0);
      if (id === 14 || id === 16 || def.shinArmor) box(ankle, 11, 4.2, 7, M.metal, 32 * b, -15.5, 0);
      return { hip: hip, knee: knee, ankle: ankle };
    }
    var legNear = makeLeg(1), legFar = makeLeg(-1);

    return {
      id: id, def: def, root: root, yaw: yaw, torso: torso, neck: neckBase, headPivot: headPivot, head: head,
      armNear: armNear, armFar: armFar, legNear: legNear, legFar: legFar, mats: M,
      bulk: b, scale: def.scale || 1, hipLocal: 195
    };
  }

  // ------------------------------------------------------------------ anthropomorphic bear heavyweight
  function buildBear(def, id) {
    var M = {};
    M.fur = std(def.furColor || '#7a5136', 0.95, 0.0);
    M.furLight = std(def.furLight || '#b88a5f', 0.94, 0.0);
    M.furDark = std(def.furDark || '#4d3122', 0.98, 0.0);
    M.muzzle = std('#b98e68', 0.86, 0.0);
    M.nose = std('#17110f', 0.28, 0.15);
    M.dark = std('#130e0d', 0.36, 0.1);
    M.eye = std('#e8b24a', 0.25, 0.1, '#ffb43c', 0.85);
    M.fang = std('#f3e7cf', 0.34, 0.0);
    M.mouth = std('#2d1214', 0.5, 0.0);
    M.shorts = std(def.pants || '#1d2a2c', 0.76, 0.03);
    M.shortsLight = std('#30484b', 0.74, 0.03);
    M.trim = std(def.trim || '#4e9a86', 0.46, 0.25, def.accent || '#60d6b7', 0.25);
    M.armor = std(def.pauldron || '#3f776c', 0.34, 0.62);
    M.armorDark = std('#1f423d', 0.4, 0.56);
    M.accent = std(def.accent || '#65e0be', 0.3, 0.35, def.accent || '#65e0be', 0.7);
    M.glove = std('#263d3a', 0.40, 0.30);
    M.ribbon = std('#56827a', 0.8, 0.05);
    var root = new T.Group(), yaw = new T.Group(); root.add(yaw);

    // massive hips / fighter shorts
    ell(yaw, 64, M.shorts, 0, 1, 0, 0.84, 0.67, 1.08);
    ell(yaw, 37, M.shortsLight, 1, -8, 44, 0.67, 0.94, 0.64);
    ell(yaw, 37, M.shortsLight, 1, -8, -44, 0.67, 0.94, 0.64);
    add(yaw, cyl(60, 64, 14, 18), std(def.belt || '#2e2825', 0.5, 0.22), 0, 26, 0, 0.88, 1, 1.04);
    box(yaw, 13, 18, 23, M.armorDark, 53, 26, 0);
    box(yaw, 6, 10, 15, M.trim, 60, 26, 0);
    for (var s = -1; s <= 1; s += 2) {
      add(yaw, boxGeo, M.trim, 24, -46, s * 53, 5, 72, 7, 0.05, s * 0.08, 0.10);
      // ragged cloth strips hanging from the shorts
      for (var q = 0; q < 3; q++) add(yaw, coneGeo, M.shorts, 12 - q * 8, -76 - q * 5, s * (40 + q * 7), 12, 34, 5, Math.PI, 0, 0.08 - q * 0.08);
    }

    // barrel torso with heavy shoulders and chest fur
    var torso = grp(yaw, 0, 28, 0);
    ell(torso, 47, M.shorts, 0, 9, 0, 0.93, 0.86, 1.06);
    ell(torso, 73, M.fur, 1, 63, 0, 0.80, 0.91, 1.06);
    ell(torso, 63, M.fur, 4, 58, 0, 0.83, 0.72, 1.02);
    ell(torso, 37, M.furLight, 29, 76, 21, 0.57, 0.64, 0.90);
    ell(torso, 37, M.furLight, 29, 76, -21, 0.57, 0.64, 0.90);
    ell(torso, 29, M.furLight, 38, 47, 0, 0.54, 0.65, 0.78);
    // layered chest ruff
    for (var i = 0; i < 13; i++) {
      var ang = (i - 6) / 6;
      add(torso, coneGeo, i % 2 ? M.furDark : M.fur, 29 + Math.cos(ang) * 12, 98 - Math.abs(ang) * 8 + (i % 3) * 3, ang * 46, 16, 30 + (i % 3) * 5, 15, 0.18, 0, ang * 0.25);
    }
    // war harness across the chest
    add(torso, torusGeo, M.armorDark, 0, 82, 0, 68, 54, 2.2, 0, Math.PI / 2, 0.06).rotation.x = 0;
    box(torso, 8, 89, 17, M.armorDark, 45, 64, 22, 0, 0.1, -0.22);
    add(torso, cyl(14, 14, 7, 16), M.armor, 51, 68, 0, 1, 1, 1.18, 0, 0, Math.PI / 2);
    add(torso, cyl(8, 8, 8, 12), M.accent, 54, 68, 0, 1, 1, 1.2, 0, 0, Math.PI / 2);
    // giant layered emerald-steel pauldrons
    [-1, 1].forEach(function (side) {
      var pad = grp(torso, 0, 6, side * 69);
      ell(pad, 45, M.armor, 0, 3, side * 4, 1.02, 0.66, 1.0, 0, 0, side * -0.14);
      ell(pad, 37, M.armorDark, 0, 12, side * 6, 1.0, 0.54, 1.01, 0, 0, side * -0.16);
      ell(pad, 27, M.armor, 1, 18, side * 8, 0.98, 0.45, 0.98);
      add(pad, boxGeo, M.trim, 0, 23, side * 8, 46, 5, 13, 0, 0, side * -0.08);
      for (var n = 0; n < 3; n++) add(pad, coneGeo, M.armorDark, 22 - n * 22, -14, side * (12 - n * 3), 10, 26, 10, Math.PI, 0, side * 0.15);
    });

    // neck and bear head
    var neckBase = grp(torso, 1, 112, 0);
    add(neckBase, cyl(28, 38, 32, 18), M.fur, -3, 6, 0);
    var headPivot = grp(neckBase, 0, 12, 0);
    var head = grp(headPivot, 0, 0, 0);
    var hy = 26;
    ell(head, 40, M.fur, 0, hy, 0, 0.98, 1.0, 0.98);
    ell(head, 25, M.furDark, 6, hy - 12, 0, 0.98, 0.76, 1.08);
    // ears
    [-1, 1].forEach(function (side) {
      ell(head, 15.5, M.fur, -6, hy + 27, side * 31, 0.74, 0.92, 0.95);
      ell(head, 9.2, M.furDark, -3, hy + 26, side * 35, 0.52, 0.74, 0.70);
      ell(head, 5.3, M.muzzle, -1.2, hy + 25, side * 36, 0.46, 0.62, 0.62);
    });
    // cheek and brow fur
    [-1, 1].forEach(function (side) {
      ell(head, 19, M.furLight, 14, hy - 7, side * 19, 0.86, 0.88, 0.95);
      add(head, coneGeo, M.furDark, 18, hy + 17, side * 16, 24, 15, 12, 0, 0, 1.15);
      ell(head, 20, M.fur, 6, hy + 11, side * 21, 0.78, 0.55, 0.85, 0, 0, side * -0.22);
      ell(head, 5.6, M.eye, 35, hy + 9, side * 16, 0.50, 0.64, 0.82);
      ell(head, 3.2, M.dark, 37.6, hy + 9, side * 16, 0.36, 0.76, 0.56);
      // tufts on cheeks
      for (var c = 0; c < 3; c++) add(head, coneGeo, c % 2 ? M.fur : M.furDark, 15 - c * 7, hy - 6 - c * 5, side * (33 + c * 2), 12, 26, 12, 0, 0, side * -1.20 - c * 0.08);
    });
    // broad muzzle / roaring jaws
    ell(head, 27, M.muzzle, 33, hy - 10, 0, 1.05, 0.78, 0.98);
    ell(head, 23, M.furLight, 30, hy - 1, 0, 0.95, 0.62, 0.89);
    ell(head, 12.5, M.nose, 55, hy - 3, 0, 0.86, 0.72, 0.95);
    ell(head, 6.5, M.dark, 59, hy - 6, 7, 0.45, 0.65, 0.7);
    ell(head, 6.5, M.dark, 59, hy - 6, -7, 0.45, 0.65, 0.7);
    // open roaring mouth
    ell(head, 19, M.mouth, 32, hy - 24, 0, 0.94, 0.75, 0.92);
    ell(head, 17, std('#6a252b', 0.72, 0), 35, hy - 31, 0, 0.77, 0.48, 0.72);
    ell(head, 22, M.muzzle, 30, hy - 37, 0, 1.02, 0.42, 0.95); // lower jaw
    // curved fangs and incisor teeth
    [-1, 1].forEach(function (side) {
      add(head, coneGeo, M.fang, 46, hy - 30, side * 15, 6.4, 21, 6.4, 0.18, 0, side * -0.08);
      add(head, coneGeo, M.fang, 45, hy - 20, side * 13, 4.8, 15, 4.8, Math.PI, 0, side * 0.05);
      for (var k = 0; k < 2; k++) add(head, coneGeo, M.fang, 48 - k * 3, hy - 21, side * (4 + k * 4), 3.2, 8, 3.2, Math.PI, 0, 0);
      for (var k2 = 0; k2 < 2; k2++) add(head, coneGeo, M.fang, 48 - k2 * 2, hy - 32 + k2 * 1, side * (3 + k2 * 4), 2.9, 7, 2.9, 0, 0, 0);
    });
    // forehead battle scar / brow ridge
    box(head, 4, 3, 28, M.furDark, 37, hy + 17, 0, 0, 0, 0.15);
    box(head, 3, 19, 4, M.furDark, 37, hy + 12, 6, 0, 0, -0.22);

    // arms: thick fur, leather wraps and armoured gauntlets
    function bearArm(side) {
      var shoulder = grp(torso, 0, 0, side * 67);
      var rU = 25;
      ell(shoulder, rU * 1.16, M.fur, 0, -1, 0, 1.0, 1.0, 1.0);
      add(shoulder, capsule(rU, 77), M.fur, 0, -38, 0);
      for (var f = 0; f < 4; f++) add(shoulder, coneGeo, f % 2 ? M.furDark : M.fur, -rU * 0.5, -17 - f * 15, side * rU * 0.65, 12, 24, 12, Math.PI, 0, side * 0.25);
      var elbow = grp(shoulder, 0, -77, 0);
      ell(elbow, rU * 0.96, M.furDark, 0, 0, 0, 1.0, 1.0, 1.0);
      add(elbow, capsule(rU * 0.87, 70), M.fur, 0, -36, 0);
      // forearm bands / gauntlet
      add(elbow, torusGeo, M.armorDark, 0, -16, 0, rU * 0.9, rU * 0.9, 2.1, Math.PI / 2, 0, 0);
      ell(elbow, rU * 0.93, M.armor, 1, -48, 0, 0.94, 0.74, 0.98);
      add(elbow, torusGeo, M.trim, 0, -62, 0, rU * 0.79, rU * 0.79, 2.0, Math.PI / 2, 0, 0);
      box(elbow, 6, 34, 7, M.armorDark, rU * 0.88, -43, side * 1, 0, 0, 0.03);
      for (var q = 0; q < 3; q++) add(elbow, coneGeo, M.furDark, side * 0 + 4 * q - 4, 4, side * rU * 0.60, 11, 19, 10, Math.PI, 0, side * 0.3);
      var hand = grp(elbow, 0, -74, 0);
      add(hand, torusGeo, M.trim, 0, 2, 0, rU * 0.84, rU * 0.84, 2.4, Math.PI / 2, 0, 0);
      ell(hand, 29, M.glove, 4, -20, 0, 1.02, 1.08, 0.97);
      ell(hand, 14, M.furDark, 12, -29, side * 18, 0.8, 1.05, 0.8);
      box(hand, 38, 8, 8, M.armor, 7, -4, side * 5);
      add(hand, coneGeo, M.armorDark, 3, -35, side * 13, 5, 12, 5, Math.PI, 0, 0);
      return { shoulder: shoulder, elbow: elbow, hand: hand, rU: rU, rF: rU * 0.9 };
    }
    var armNear = bearArm(1), armFar = bearArm(-1);

    // massive legs and clawed feet
    function bearLeg(side) {
      var hip = grp(yaw, 0, -1, side * 38);
      var rT = 34;
      ell(hip, rT * 1.08, M.shorts, 0, -2, 0, 1.02, 1.06, 1.03);
      add(hip, capsule(rT * 0.91, 92), M.shorts, 0, -44, 0);
      var knee = grp(hip, 0, -92, 0);
      ell(knee, 27.5, M.fur, 0, 0, 0, 1.04, 1.02, 1.02);
      add(knee, capsule(27, 78), M.fur, 0, -41, 0);
      for (var f = 0; f < 4; f++) add(knee, coneGeo, f % 2 ? M.fur : M.furDark, -18 + (f % 2) * 5, -18 - f * 17, side * 20, 16, 30, 14, Math.PI, 0, side * 0.25);
      ell(knee, 22, M.furLight, 12, -36, 0, 0.84, 1.48, 0.86);
      var ankle = grp(knee, 0, -86, 0);
      ell(ankle, 29, M.fur, 15, -8, 0, 1.70, 0.72, 1.0);
      ell(ankle, 24, M.furDark, 4, -2, 0, 1.07, 0.88, 1.02);
      ell(ankle, 17, M.furDark, 34, -10, side * 0, 1.15, 0.58, 1.0);
      for (var t = -2; t <= 2; t++) {
        add(ankle, coneGeo, M.fang, 47, -12, t * 10, 5.4, 12, 5.2, 0, 0, -1.36);
      }
      box(ankle, 58, 4.5, 45, std('#151a19', 0.85, 0), 18, -24, 0);
      return { hip: hip, knee: knee, ankle: ankle };
    }
    var legNear = bearLeg(1), legFar = bearLeg(-1);
    return {
      id: id, def: def, root: root, yaw: yaw, torso: torso, neck: neckBase, headPivot: headPivot, head: head,
      armNear: armNear, armFar: armFar, legNear: legNear, legFar: legFar, mats: M,
      bulk: 1.35, scale: def.scale || 1.08, hipLocal: 195
    };
  }

  // ------------------------------------------------------------------ animations
  function poseReset(r) {
    r.root.rotation.set(0, 0, 0);
    r.yaw.rotation.set(0, 0, 0);
    r.torso.rotation.set(0, 0, 0);
    r.torso.position.y = 2;
    r.headPivot.rotation.set(0, 0, 0);
    [r.armNear, r.armFar].forEach(function (a) { a.shoulder.rotation.set(0, 0, 0); a.elbow.rotation.set(0, 0, 0); });
    [r.legNear, r.legFar].forEach(function (l) { l.hip.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); l.ankle.rotation.set(0, 0, 0); });
  }
  function setArm(a, side, sz, ex, ez, hz) {
    a.shoulder.rotation.set(ex, 0, sz);
    a.elbow.rotation.set(0, 0, ez);
    if (hz != null) a.hand.rotation.z = hz; else a.hand.rotation.z = 0;
  }
  function setLeg(l, hz, hx, kz, az) {
    l.hip.rotation.set(hx || 0, 0, hz || 0);
    l.knee.rotation.set(0, 0, kz || 0);
    l.ankle.rotation.set(0, 0, az || 0);
  }
  function guardPose(r, t, opts) {
    opts = opts || {};
    var s = Math.sin(t * 4.2 + r.id * 1.7), s2 = Math.sin(t * 2.1 + r.id);
    var drop = opts.drop || 0;
    // базовая стойка: корпус вполоборота, опора на ногу, кулаки у лица
    r.torso.rotation.set(0.035 * s2, -0.10, -0.075 + 0.022 * s + drop * 0.002);
    r.headPivot.rotation.set(0, 0.07, 0.03 - 0.025 * s);
    r.torso.position.y = 2 + s * 1.4;
    var aN = r.armNear, aF = r.armFar;
    var grd = opts.guard || 0;
    setArm(aN, 1, 0.78 + grd * 0.16 + 0.045 * s, -0.16, 1.72 + grd * 0.20);
    setArm(aF, -1, 0.63 + grd * 0.17 - 0.035 * s, 0.13, 1.91 + grd * 0.14);
    // ноги: ближняя впереди, задняя сзади; пружина в коленях
    var k = opts.crouch || 0;
    setLeg(r.legNear, 0.25 + 0.65 * k + 0.014 * s, -0.08, -0.25 - 1.02 * k, 0.0 + 0.37 * k);
    setLeg(r.legFar, -0.20 + 0.55 * k - 0.014 * s, 0.08, -0.17 - 0.95 * k, 0.37 + 0.40 * k);
  }

  function setGlow(r, amount) {
    if (!r.mats || !r.mats.glove) return;
    var col = r.def.accent || r.def.trim || '#ffb347';
    if (amount > 0.01) {
      if (!r.mats.glove.emissive || r.mats.glove.emissive.getHex() === 0) r.mats.glove.emissive = new T.Color(col);
      r.mats.glove.emissiveIntensity = amount;
    } else r.mats.glove.emissiveIntensity = 0;
    if (r.aura) { r.aura.intensity = amount * 1.2; r.aura.color.set(col); }
  }

  function applyKneel(r, t, dir, opts) {
    opts = opts || {};
    poseReset(r);
    r.yaw.rotation.y = dir > 0 ? -0.26 : Math.PI + 0.26;
    r.torso.rotation.set(0.04, -0.06, -0.38 + Math.sin(t * 2.4 + r.id) * 0.02);
    r.headPivot.rotation.set(0, 0.04, -0.23);
    var aN = r.armNear, aF = r.armFar;
    setArm(aN, 1, 0.58, -0.14, 0.62);
    setArm(aF, -1, 0.32, 0.14, 0.94);
    setLeg(r.legNear, 1.07, -0.08, -1.92, 0.85);
    setLeg(r.legFar, 0.81, 0.08, -1.68, 0.87);
    r.torso.position.y = 2 - 6;
    r.poseDrop = 104;
  }

  function applyPoseNumber(r, pose, t, def) {
    poseReset(r);
    r.poseDrop = 0; r.poseLift = 0;
    var s = Math.sin(t * 4.2 + r.id);
    if (pose === 8) { applyKneel(r, t, r.dir || 1); return; }
    guardPose(r, t);
    if (pose === 2) { // плотный блок
      r.torso.rotation.z -= 0.095;
      r.headPivot.rotation.z -= 0.08;
      setArm(r.armNear, 1, 1.00, 0.10, 2.07);
      setArm(r.armFar, -1, 0.92, -0.10, 2.12);
      r.poseDrop = 12;
    } else if (pose === 1) { // шаг/смещение
      var ph = t * 9.5;
      setLeg(r.legNear, 0.20 + Math.sin(ph) * 0.32, -0.07, -0.32 - Math.max(0, Math.cos(ph)) * 0.38, 0.14 + Math.max(0, Math.cos(ph)) * 0.25);
      setLeg(r.legFar, -0.16 - Math.sin(ph) * 0.32, 0.07, -0.26 - Math.max(0, -Math.cos(ph)) * 0.38, 0.38 + Math.max(0, -Math.cos(ph)) * 0.25);
      r.poseLift = Math.abs(Math.sin(ph)) * 5;
    } else if (pose === 3) { // удар рукой
      r.torso.rotation.y -= 0.32; r.torso.rotation.z -= 0.075;
      setArm(r.armNear, 1, 1.52, 0.18, 0.075);
      setArm(r.armFar, -1, 0.70, 0.10, 2.01);
      r.headPivot.rotation.z -= 0.05;
      r.poseLift = 4;
    } else if (pose === 4) { // высокий удар ногой
      r.torso.rotation.z += 0.26; r.torso.rotation.y -= 0.10;
      r.headPivot.rotation.z -= 0.12;
      setLeg(r.legNear, 1.40, -0.10, -0.14, -1.05);
      setLeg(r.legFar, -0.10, 0.10, -0.23, 0.32);
      setArm(r.armNear, 1, 0.54, -0.22, 1.65);
      setArm(r.armFar, -1, 0.96, 0.42, 0.76);
      r.poseLift = 11;
    } else if (pose === 5) { // глубокий присед / замах
      r.torso.rotation.z -= 0.34;
      r.headPivot.rotation.z += 0.25;
      setLeg(r.legNear, 0.96, -0.10, -1.66, 0.72);
      setLeg(r.legFar, 0.68, 0.10, -1.42, 0.78);
      setArm(r.armNear, 1, 0.98, -0.12, 1.92);
      setArm(r.armFar, -1, 0.86, 0.12, 2.03);
      r.poseDrop = 70;
    } else if (pose === 6) { // мощный апперкот / супер
      r.torso.rotation.z += 0.14; r.torso.rotation.y -= 0.26;
      r.headPivot.rotation.z -= 0.12;
      setArm(r.armNear, 1, 2.56, 0.16, 0.16);
      setArm(r.armFar, -1, 2.20, -0.22, 0.46);
      setLeg(r.legNear, 0.18, -0.08, -0.20, 0.05);
      setLeg(r.legFar, -0.30, 0.08, -0.20, 0.47);
      r.poseLift = 18 + Math.sin(t * 12) * 2;
      setGlow(r, 1.4);
    } else if (pose === 7) { // пропущенный удар / откидка
      r.torso.rotation.z += 0.47; r.torso.rotation.y += 0.10;
      r.headPivot.rotation.z += 0.34; r.headPivot.rotation.y -= 0.12;
      setArm(r.armNear, 1, 0.22, -0.48, 1.02);
      setArm(r.armFar, -1, 0.05, 0.46, 0.78);
      setLeg(r.legNear, 0.32, -0.09, -0.37, 0.06);
      setLeg(r.legFar, -0.34, 0.10, -0.24, 0.58);
      r.poseDrop = 5;
    }
  }

  // Основная процедурная анимация по состоянию бойца из игровой логики.
  function animateFighter(rig, f, t, opts) {
    if (!rig) return;
    opts = opts || {};
    rig.dir = f.dir || 1;
    rig.poseDrop = 0; rig.poseLift = 0;
    setGlow(rig, 0);
    if (opts.pose != null) { applyPoseNumber(rig, opts.pose, t, rig.def); return; }
    if (f.hp <= 0 && !opts.standing) { applyKneel(rig, t, f.dir || 1); return; }
    poseReset(rig);
    var act = f.act, age = f.age || 0, move = moves[act];
    var down = f.down > 0;
    if (opts.knockdown) { applyKneel(rig, t, f.dir || 1); return; }
    if (down) { applyKneel(rig, t, f.dir || 1); return; }
    guardPose(rig, t);
    var aN = rig.armNear, aF = rig.armFar;

    // --- победа
    if (opts.victory) {
      var pump = 0.5 + 0.5 * Math.sin(t * 6.3 + rig.id);
      setArm(aN, 1, 2.30 + 0.26 * pump, -0.20, 0.30 + 0.12 * pump);
      setArm(aF, -1, 2.05 + 0.36 * (1 - pump), 0.25, 0.42 + 0.15 * (1 - pump));
      setLeg(rig.legNear, 0.16, -0.06, -0.16, 0);
      setLeg(rig.legFar, -0.16, 0.06, -0.14, 0.30);
      rig.torso.rotation.z += 0.03 * Math.sin(t * 6.3);
      rig.poseLift = 8 + 8 * pump;
      return;
    }
    // --- удар рукой
    if (act === 'j' && move) {
      var prep = move.prep, uRaw = sat((age - prep) / (move.end - prep));
      var wind = ease(sat(age / prep));
      var ext = age < prep ? wind : (uRaw < 0.24 ? 1 : 1 - ease((uRaw - 0.24) / 0.76));
      // лёгкий замах перед выбросом: плечо идёт вперёд, локоть распрямляется
      rig.torso.rotation.z -= 0.095 * ext;
      rig.torso.rotation.y -= 0.36 * ext;
      rig.headPivot.rotation.z -= 0.04 * ext;
      setArm(aN, 1, lerp(0.78, 1.56, ext), lerp(-0.16, 0.22, ext), lerp(1.72, 0.055, ext));
      setArm(aF, -1, 0.63 + 0.12 * ext, 0.13, 1.91 + 0.10 * ext);
      setLeg(rig.legNear, 0.25 + 0.10 * ext, -0.08, -0.25 - 0.16 * ext, 0.0 + 0.06 * ext);
      setLeg(rig.legFar, -0.20 - 0.07 * ext, 0.08, -0.17 - 0.04 * ext, 0.37 + 0.11 * ext);
      rig.poseLift = 3 * Math.sin(Math.PI * sat(age / move.end));
      setGlow(rig, 0.20 * ext);
      return;
    }
    // --- удар ногой
    if (act === 'k' && move) {
      var pk = move.prep, uk = sat((age - pk) / (move.end - pk));
      var windK = ease(sat(age / pk));
      var kick = age < pk ? windK : (uk < 0.20 ? 1 : 1 - ease((uk - 0.20) / 0.80));
      var chamber = Math.sin(Math.PI * sat(age / pk)) * (age < pk ? 1 : 0);
      rig.torso.rotation.z += 0.31 * kick;
      rig.torso.rotation.y -= 0.20 * kick;
      rig.headPivot.rotation.z -= 0.15 * kick;
      rig.posLean = -12 * kick;
      var hipK = lerp(0.25, 1.43, kick), kneeK = lerp(-0.25, -0.09, kick) - 0.75 * chamber;
      setLeg(rig.legNear, hipK, -0.12, kneeK, -hipK - kneeK - 0.78 * kick);
      setLeg(rig.legFar, lerp(-0.20, -0.07, kick), 0.09, lerp(-0.17, -0.24, kick), 0.40);
      setArm(aN, 1, lerp(0.78, 0.50, kick), -0.20, lerp(1.72, 1.48, kick));
      setArm(aF, -1, lerp(0.63, 1.02, kick), 0.32 * kick, lerp(1.91, 0.82, kick));
      rig.poseLift = 6 * kick;
      setGlow(rig, 0.14 * kick);
      return;
    }
    // --- суперудар
    if (act === 'u' && move) {
      var pu = move.prep, wu = sat(age / pu), uu = sat((age - pu) / (move.end - pu));
      var charge = ease(sat(wu / 0.48));
      var swing = ease(sat((wu - 0.36) / 0.64));
      var blast = age >= pu ? (uu < 0.26 ? 1 : 1 - ease((uu - 0.26) / 0.74)) : 0;
      rig.torso.rotation.z += -0.23 * charge + 0.22 * swing + 0.10 * blast;
      rig.torso.rotation.y += 0.26 * charge - 0.43 * swing;
      rig.headPivot.rotation.z += 0.13 * charge - 0.17 * swing;
      // замах: кулак уходит вниз-назад, корпус пружинит; затем взрывной апперкот
      var shZ = lerp(0.78, -0.28, charge); shZ = lerp(shZ, 2.58, swing);
      var elZ = lerp(1.72, 1.92, charge); elZ = lerp(elZ, 0.12, swing);
      setArm(aN, 1, shZ, lerp(-0.16, -0.28, charge) + 0.38 * swing, elZ);
      setArm(aF, -1, lerp(0.63, 0.90, charge) - 0.2 * swing, 0.13, lerp(1.91, 2.04, charge));
      setLeg(rig.legNear, 0.25 + 0.50 * charge - 0.15 * swing, -0.09, -0.25 - 0.74 * charge + 0.30 * swing, 0.24 * charge - 0.15 * swing);
      setLeg(rig.legFar, -0.20 + 0.40 * charge - 0.25 * swing, 0.10, -0.17 - 0.72 * charge + 0.22 * swing, 0.37 + 0.32 * charge - 0.15 * swing);
      rig.poseDrop = 58 * charge * (1 - swing * 0.72);
      rig.poseLift = 15 * swing + 7 * blast;
      setGlow(rig, 0.35 * charge + 1.75 * swing + 0.9 * blast);
      return;
    }
    // --- захват/подсечка в одиночной фазе (до попадания)
    if (act === 'g' && move) {
      var wg = ease(sat(age / move.prep));
      rig.torso.rotation.z -= 0.15 * wg;
      rig.torso.rotation.y -= 0.15 * wg;
      setArm(aN, 1, lerp(0.78, 1.25, wg), lerp(-0.16, 0.26, wg), lerp(1.72, 0.70, wg));
      setArm(aF, -1, lerp(0.63, 1.22, wg), lerp(0.13, -0.26, wg), lerp(1.91, 0.74, wg));
      setLeg(rig.legNear, 0.25 + 0.3 * wg, -0.08, -0.25 - 0.35 * wg, 0.05 * wg);
      setLeg(rig.legFar, -0.20 - 0.15 * wg, 0.08, -0.17 - 0.15 * wg, 0.37 + 0.3 * wg);
      return;
    }
    if (act === 'h' && move) {
      var wh = ease(sat(age / move.prep));
      rig.torso.rotation.z -= 0.35 * wh;
      rig.torso.rotation.y += 0.42 * wh;
      rig.headPivot.rotation.z += 0.26 * wh;
      setArm(aN, 1, 0.52, -0.36, 1.32);
      setArm(aF, -1, 0.68, 0.36, 1.45);
      setLeg(rig.legNear, lerp(0.25, 1.22, wh), -0.34 * wh, lerp(-0.25, -0.55, wh), 0.12 * wh);
      setLeg(rig.legFar, lerp(-0.20, 0.56, wh), 0.14 * wh, lerp(-0.17, -1.21, wh), 0.37 + 0.48 * wh);
      rig.poseDrop = 56 * wh;
      return;
    }
    // --- блок
    if (f.guard && !f.act && !f.stun) {
      guardPose(rig, t, { guard: 1, crouch: 0.12, drop: 8 });
      rig.poseDrop = 8;
      return;
    }
    // --- присед/уклон
    if ((f.duck || f.dodge > 0) && !f.stun) {
      guardPose(rig, t, { crouch: 1, guard: 0.7 });
      rig.torso.rotation.z -= 0.31;
      rig.torso.rotation.y -= 0.10;
      rig.headPivot.rotation.z += 0.26;
      rig.poseDrop = 62;
      setArm(aN, 1, 0.98, -0.12, 1.94);
      setArm(aF, -1, 0.88, 0.12, 2.02);
      return;
    }
    // --- прыжок
    if (f.jump > 0 && !f.act && !f.stun) {
      var jp = Math.sin(Math.PI * f.jump / 0.66);
      rig.poseLift = 138 * jp;
      if (f.jump > 0.11 && f.jump < 0.55) {
        setLeg(rig.legNear, 0.88, -0.10, -1.48, 0.62);
        setLeg(rig.legFar, 0.64, 0.10, -1.22, 0.58);
        rig.torso.rotation.z -= 0.10;
        setArm(aN, 1, 1.02, -0.24, 1.77);
        setArm(aF, -1, 0.93, 0.24, 1.86);
      }
      return;
    }
    // --- ходьба
    if (f.walk && !f.act && !f.stun && !rig.dirBack) {
      var ph = t * 10.5 + rig.id * 0.8, sw = clamp(Math.abs(f.walk), 0, 1);
      var stride = Math.sin(ph) * 0.38 * sw;
      setLeg(rig.legNear, 0.25 + stride, -0.07, -0.25 - Math.max(0, -Math.cos(ph)) * 0.46 * sw, 0.08 + Math.max(0, -Math.cos(ph)) * 0.34 * sw);
      setLeg(rig.legFar, -0.20 - stride, 0.07, -0.17 - Math.max(0, Math.cos(ph)) * 0.50 * sw, 0.37 + Math.max(0, Math.cos(ph)) * 0.34 * sw);
      rig.poseLift = Math.abs(Math.sin(ph)) * 6 * sw;
      rig.torso.rotation.z -= 0.075 * (f.walk > 0 ? 1 : -0.5);
      return;
    }
    // --- полученный урон
    var rec = f.recoil > 0 ? Math.sin(Math.PI * f.recoil / 0.32) : 0;
    var hit = Math.max(rec, f.stun > 0 ? Math.min(1, f.stun / 0.25) * 0.56 : 0);
    if (hit > 0.015) {
      var zoneHead = f.zone === 'head', zoneLeg = f.zone === 'leg', zoneBody = f.zone === 'body';
      rig.torso.rotation.z += (zoneBody ? 0.30 : zoneHead ? 0.46 : 0.24) * hit;
      rig.torso.rotation.y += 0.17 * hit;
      rig.headPivot.rotation.z += (zoneHead ? 0.42 : 0.23) * hit;
      rig.headPivot.rotation.y -= 0.18 * hit;
      setArm(aN, 1, lerp(0.78, 0.28, hit), lerp(-0.16, -0.62, hit), lerp(1.72, 0.88, hit));
      setArm(aF, -1, lerp(0.63, 0.10, hit), lerp(0.13, 0.55, hit), lerp(1.91, 0.70, hit));
      setLeg(rig.legNear, 0.25 + 0.18 * hit, -0.08, -0.25 - 0.26 * hit, 0.08 * hit);
      setLeg(rig.legFar, -0.20 - 0.20 * hit, 0.08, -0.17 - 0.14 * hit, 0.37 + 0.32 * hit);
      rig.poseDrop = (zoneLeg ? 54 : 12) * hit;
      rig.posLean = -14 * hit;
      return;
    }
    // обычная стойка — лёгкое покачивание уже в guardPose
  }

  // ------------------------------------------------------------------ Three.js setup
  var battleScene = new T.Scene(), lobbyScene = new T.Scene();
  function prepareScene(scene) {
    scene.add(new T.HemisphereLight(0xdfeaff, 0x2a1d18, 0.88));
    var key = new T.DirectionalLight(0xffd8b0, 2.35); key.position.set(-270, 470, 700); scene.add(key);
    var fill = new T.DirectionalLight(0x82aaff, 0.62); fill.position.set(430, 140, 420); scene.add(fill);
    var rim = new T.DirectionalLight(0x4fffd1, 2.15); rim.position.set(190, 280, -520); scene.add(rim);
    var warm = new T.PointLight(0xff7b35, 155, 1400, 1.7); warm.position.set(-520, 40, 280); scene.add(warm);
    var cool = new T.PointLight(0x4c76ff, 105, 1300, 1.8); cool.position.set(500, 20, 320); scene.add(cool);
  }
  prepareScene(battleScene);
  prepareScene(lobbyScene);

  var renderer, battleCam, lobbyCam, canvas;
  var rigCache = {}, assetsReady = true;
  var clockPrev = 0;
  var runtime = { enabled: false, ready: false };
  try {
    canvas = document.createElement('canvas');
    canvas.id = 'bc3d';
    renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    battleCam = new T.OrthographicCamera(-640, 640, 360, -360, 0.1, 3000);
    battleCam.position.set(0, 16, 1200); battleCam.lookAt(0, -4, 0);
    lobbyCam = new T.OrthographicCamera(-340, 340, 340, -340, 0.1, 3000);
    lobbyCam.position.set(0, 20, 1200); lobbyCam.lookAt(0, -10, 0);
    runtime.ready = true;
  } catch (e) {
    console.warn('BC3D: WebGL недоступен, остаётся 2D-режим', e);
  }

  function createRig(id) {
    if (rigCache[id]) return rigCache[id];
    var def = ROSTER[id] || ROSTER[0];
    var rig = def.bear && typeof buildBear === 'function' ? buildBear(def, id) : buildHumanoid(def, id);
    rig.aura = new T.PointLight(new T.Color(def.accent || '#ffb347'), 0, 720, 1.8);
    rig.aura.position.set(12, 34, 38);
    rig.armNear.hand.add(rig.aura);
    rig.shadow = makeContactShadow(def);
    rigCache[id] = rig;
    return rig;
  }
  function makeContactShadow(def) {
    var cv = document.createElement('canvas'); cv.width = cv.height = 128;
    var cx = cv.getContext('2d'), g = cx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(0,0,0,0.82)'); g.addColorStop(0.38, 'rgba(0,0,0,0.60)');
    g.addColorStop(0.72, 'rgba(0,0,0,0.23)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = g; cx.fillRect(0, 0, 128, 128);
    var tex = new T.CanvasTexture(cv);
    var mat = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.72, depthWrite: false, color: 0x000000 });
    var mesh = new T.Mesh(new T.PlaneGeometry(1, 1), mat);
    mesh.renderOrder = -2;
    mesh.userData.w = (def.bear ? 292 : 212) * (def.bulk || 1) * (def.scale || 1);
    mesh.userData.h = (def.bear ? 64 : 42) * (def.bulk || 1) * (def.scale || 1);
    return mesh;
  }

  // ------------------------------------------------------------------ placing rigs in the 2D world
  var WORLD = { ground: 606, hipLocal: 195 };
  function placeRig(rig, visibleX, groundScreen, opts) {
    opts = opts || {};
    var sc = rig.scale || 1;
    var floorWorld = 360 - groundScreen;
    var drop = (rig.poseDrop || 0) * sc + (opts.drop || 0);
    var lift = (rig.poseLift || 0) * sc + (opts.lift || 0);
    rig.root.position.x = visibleX - 640 + (rig.posLean || 0) * (rig.dir > 0 ? 1 : -1);
    rig.root.position.y = floorWorld + rig.hipLocal * sc - drop + lift;
    rig.root.position.z = opts.z || 0;
    var sm = sc * (opts.scaleMul || 1);
    var slim = opts.widthMul != null ? opts.widthMul : (rig.def && rig.def.bear ? 0.82 : 0.91);
    rig.root.scale.set(sm * slim, sm, sm * slim);
    if (opts.rotZ != null) rig.root.rotation.z = opts.rotZ;
    if (opts.rotX != null) rig.root.rotation.x = opts.rotX;
    if (rig.shadow) {
      rig.shadow.position.set(rig.root.position.x, floorWorld - 1, -12);
      var liftK = Math.max(0.48, Math.min(1, 1 - lift / 360));
      rig.shadow.scale.set(rig.shadow.userData.w * (0.78 + 0.22 * liftK) * (opts.scaleMul || 1), rig.shadow.userData.h * liftK * (opts.scaleMul || 1), 1);
      rig.shadow.material.opacity = 0.70 * liftK;
    }
  }
  function attach(rig, scene) {
    rig.root.visible = true;
    if (rig.root.parent !== scene) scene.add(rig.root);
    if (rig.shadow) {
      rig.shadow.visible = true;
      if (rig.shadow.parent !== scene) scene.add(rig.shadow);
    }
  }
  function hideAllRigs() {
    for (var k in rigCache) if (rigCache[k]) {
      if (rigCache[k].root) rigCache[k].root.visible = false;
      if (rigCache[k].shadow) rigCache[k].shadow.visible = false;
    }
  }

  // ------------------------------------------------------------------ 3D roster portraits
  function renderPortrait(el, id, pose) {
    if (!el || !runtime.ready) return;
    var rig = createRig(id);
    hideAllRigs();
    clearRigEffects(rig);
    rig.dir = 1;
    applyPoseNumber(rig, pose || 0, 0.4, { dir: 1 });
    rig.dir = 1;
    rig.yaw.rotation.y = -0.34;
    el.width = 340; el.height = 340;
    var c = el.getContext('2d');
    if (!c) return;
    renderer.setSize(340, 340, false);
    attach(rig, lobbyScene);
    if (rig.shadow) rig.shadow.visible = false;
    // portrait camera is centred on 0,0; placeRig offsets from the 1280px stage
    placeRig(rig, 640, 616, { scaleMul: 1.72 });
    renderer.render(lobbyScene, lobbyCam);
    c.clearRect(0, 0, 340, 340);
    c.drawImage(renderer.domElement, 0, 0, 340, 340);
    hideAllRigs();
  }
  function getFighterRig(id) { return createRig(id); }
  function clearRigEffects(rig) { rig.root.rotation.set(0, 0, 0); rig.posLean = 0; rig.poseDrop = 0; rig.poseLift = 0; }

  // ------------------------------------------------------------------ hooks into the existing game
  var saved = {
    draw: draw, drawFighter: drawFighter, drawPair402: drawPair402, solo403: solo403
  };
  var oldStage = document.getElementById('model387');
  var lobbyCanvasReady = false;
  function setupCanvas() {
    var main = document.querySelector('main');
    canvas.className = 'bc3d-layer';
    canvas.style.zIndex = '0'; canvas.style.pointerEvents = 'none';
    if (canvas.parentNode !== main) main.insertBefore(canvas, main.children[1] || null);
  }
  function setBattleSize() { renderer.setSize(1280, 720, false); }
  function setLobbySize() { renderer.setSize(680, 680, false); }
  if (runtime.ready) setupCanvas();

  saved.drawFighter = drawFighter;
  drawFighter = function (f) {
    if (!runtime.ready) return saved.drawFighter(f);
    // 3D-слой сам рисует бойцов; на 2D-канве остаются фон, HUD и спецэффекты.
  };
  saved.drawPair402 = drawPair402;
  drawPair402 = function (o, solo) {
    if (!runtime.ready) return saved.drawPair402(o, solo);
  };
  saved.solo403 = solo403;
  solo403 = function (f) { if (!runtime.ready && saved.solo403) return saved.solo403(f); };

  // Roster cards use a separate portrait canvas. Render the same volumetric
  // fighter there instead of the 2D sprite sheet, with graceful 2D fallback.
  if (typeof window.model386 === 'function') {
    var savedModel386 = window.model386;
    window.model386 = function (el, hero, kit, pose) {
      if (!runtime.ready) return savedModel386.apply(this, arguments);
      try { renderPortrait(el, hero, pose || 0); }
      catch (e) { console.warn('BC3D portrait', e); savedModel386.apply(this, arguments); }
    };
  }

  draw = function (dt) {
    saved.draw(dt);
    if (!runtime.ready) return;
    try { afterDraw(dt); } catch (e) { console.warn('BC3D render', e); }
  };

  // ------------------------------------------------------------------ per-frame scene composition
  function mapX(x, flip) { return flip ? 1280 - x : x; }

  function renderPair(t) {
    var o = g.pair402, kind = o.kind, age = o.age, f = o.f, tt = o.t;
    var flip = o.flip != null ? !!o.flip : !!g.flip409;
    var aRig = createRig(f.id), tRig = createRig(tt.id);
    clearRigEffects(aRig); clearRigEffects(tRig);
    var d = o.dir || f.dir || 1;
    var fLogical = f.x, tLogical = tt.x, fy = 606, ty = 606, fPose = 0, tPose = 0, protate = 0, tRot = 0;
    if (kind === 'h') {
      var land = 0.56, p = sat(age / land), e = ease(p);
      // low sliding kick into the opponent's leg
      if (age < 0.06) { fPose = 0; tPose = 0; }
      else if (age < 0.20) { fPose = 5; tPose = 0; }
      else if (age < land) {
        var run = sat((age - 0.16) / 0.24);
        fPose = 4;
        fLogical = o.fx + d * (o.tx - o.fx) * 0.70 * ease(run);
        tPose = age > land - 0.12 ? 7 : 0;
      } else if (age < land + 0.34) {
        var u = sat((age - land) / 0.34);
        fPose = 5; tPose = 7; tLogical = o.tx + d * 26 * u; tRot = -d * 0.92 * ease(u);
        ty = 606 - 20 * Math.sin(Math.PI * u) + 22 * u;
      } else {
        fPose = 0; tPose = 8; tLogical = o.tx + d * 26;
      }
      applyPoseNumber(aRig, fPose, t, f); aRig.dir = d;
      applyPoseNumber(tRig, tPose, t, tt); tRig.dir = -d || tt.dir;
      aRig.yaw.rotation.y = aRig.dir > 0 ? -0.34 : Math.PI + 0.34;
      tRig.yaw.rotation.y = tRig.dir > 0 ? -0.34 : Math.PI + 0.34;
      placeRig(aRig, mapX(fLogical, flip), fy);
      if (tPose === 8) {
        placeRig(tRig, mapX(tLogical, flip), ty, { rotZ: tRot });
        // keep the ankle pivot on the floor while the body tips over
        if (tRot) { tRig.root.position.y -= Math.abs(Math.sin(tRot)) * 120 * tRig.scale; }
      } else placeRig(tRig, mapX(tLogical, flip), ty, { rotZ: tRot });
    } else {
      // grab: clinch -> lift -> slam.  Distinct silhouette for every stage.
      var grabLand = 1.035;
      if (age < 0.26) {
        var a = ease(age / 0.26);
        fLogical = o.fx + d * 90 * a; fPose = 0;
        tPose = 5;
      } else if (age < grabLand) {
        var b = ease((age - 0.26) / (grabLand - 0.26));
        fPose = 5;
        tPose = 7;
      } else if (age < 1.46) {
        var c = ease((age - grabLand) / 0.425);
        fPose = 5; tPose = 7;
        tRot = d * (Math.PI * 0.72) * c;
        tLogical = fLogical + d * (60 + 72 * c);
        ty = 606 - 225 * c;
      } else if (age < 1.72) {
        var e2 = ease((age - 1.46) / 0.26);
        fPose = 5; tPose = 7;
        tRot = d * Math.PI * (0.72 + 0.82 * e2);
        tLogical = fLogical + d * (132 + 102 * e2);
        ty = 381 + 236 * e2 * e2;
      } else {
        var u2 = sat((age - 1.72) / 0.27);
        fPose = 0; tPose = 8;
        tRot = 0; ty = 606;
        tLogical = fLogical + d * 234;
        if (u2 < 1) ty = 606 - 22 * Math.sin(Math.PI * u2);
      }
      // mirrored final layout after the throw flips the arena
      if (age >= grabLand) {
        var endPos = Math.max(d > 0 ? 494 : 213, Math.min(d > 0 ? 1067 : 786, o.tx - d * 51.2));
        fLogical = 1280 - endPos;
        tLogical = fLogical + d * 259.2;
      }
      applyPoseNumber(aRig, fPose, t, f); aRig.dir = d;
      applyPoseNumber(tRig, tPose, t, tt); tRig.dir = tt.dir && age < grabLand ? tt.dir : tt.dir;
      aRig.yaw.rotation.y = aRig.dir > 0 ? -0.34 : Math.PI + 0.34;
      tRig.yaw.rotation.y = tRig.dir > 0 ? -0.34 : Math.PI + 0.34;
      placeRig(aRig, mapX(fLogical, flip), 606);
      var tyRot = tRot;
      placeRig(tRig, mapX(tLogical, flip), ty, { rotZ: tyRot });
      if (tRot && age < 1.72) {
        // rotate around the body's middle instead of its feet while airborne
        tRig.root.position.y += Math.sin(Math.abs(tRot)) * 72 * tRig.scale;
        tRig.root.position.x += d * Math.sin(Math.abs(tRot)) * 34 * tRig.scale * (flip ? -1 : 1);
      }
    }
    attach(aRig, battleScene); attach(tRig, battleScene);
  }

  function afterDraw(dt) {
    if (!runtime.ready) return;
    if (!battleScene) return;
    var t = time;
    setBattleSize();

    if (mode === 'lobby') {
      hideAllRigs();
      var heroRig = createRig(player);
      attach(heroRig, lobbyScene);
      var seqT = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : (t - age387) % 8;
      var lp = seqT < 1.6 ? 0 : seqT < 1.74 ? 2 : seqT < 1.96 ? 3 : seqT < 2.1 ? 2 : seqT < 2.36 ? 3 : seqT < 2.65 ? 2 : seqT < 4.7 ? 0 : seqT < 4.89 ? 5 : seqT < 5.21 ? 4 : seqT < 5.45 ? 2 : seqT < 6.12 ? 0 : seqT < 6.33 ? 5 : seqT < 6.67 ? 6 : 0;
      clearRigEffects(heroRig);
      heroRig.scale = (heroRig.def.scale || 1);
      applyPoseNumber(heroRig, lp, t + 0.4, heroRig.def);
      // original pod is ~600..1280 / bottom ~562: place boots on the holo-ring
      placeRig(heroRig, 930, 548, { scaleMul: 1.18 });
      heroRig.root.rotation.y = 0;
      heroRig.dir = 1; heroRig.yaw.rotation.y = -0.34;
      if (oldStage) oldStage.style.visibility = 'hidden';
      // hide leftover characters from other scene on shared renderer
      renderer.render(lobbyScene, battleCam);
      return;
    }
    if (oldStage) oldStage.style.visibility = 'hidden';
    if (reel386 > 0) {
      hideAllRigs();
      // replay: follow the same zoom/average-position transform as show386()
      var u = sat(reel386 / 2.5);
      var fr = clip386[Math.min(clip386.length - 1, Math.floor(u * clip386.length))] || [g.a, g.b];
      var a = fr[0], b = fr[1];
      var zoom = 1.12 + u * 0.19;
      var cx = Math.min(800, Math.max(480, (a.x + b.x) / 2));
      var cy = 350;
      [a, b].forEach(function (ff) {
        var rig = createRig(ff.id);
        clearRigEffects(rig);
        animateFighter(rig, ff, t);
        var sx = 640 + zoom * (ff.x - cx), sy = 350 + zoom * (606 - cy);
        var baseScale = rig.scale;
        rig.scale = baseScale; placeRig(rig, sx, sy, { rotZ: 0, scaleMul: zoom });
        rig.scale = baseScale;
        rig.root.rotation.y = 0;
        rig.dir = ff.dir || (ff === g.a ? 1 : -1);
        rig.yaw.rotation.y = rig.dir > 0 ? -0.34 : Math.PI + 0.34;
        attach(rig, battleScene);
      });
      renderer.render(battleScene, battleCam);
      return;
    }
    if (!g) return;
    var flip = !!g.flip409;
    if (mode !== 'play' && mode !== 'end' && mode !== 'between' && mode !== 'pause' && mode !== 'intro') {
      renderer.render(battleScene, battleCam); return;
    }

    // Only combat rigs should be visible in the battle scene; lobby hero is on lobbyScene.
    if (g.pair402) {
      hideAllRigs();
      renderPair(t);
      renderer.render(battleScene, battleCam);
      return;
    }

    var actors = [g.a, g.b];
    hideAllRigs();
    actors.forEach(function (f, idx) {
      var rig = createRig(f.id);
      clearRigEffects(rig);
      var lx = f.x, gy = 606, opts = {}, useStatic = false, st = f.dir || (idx === 0 ? 1 : -1);
      rig.dir = st;
      if (scene && scene.f && scene.t) {
        if (scene.pick && (f === scene.f || f === scene.t)) {
          useStatic = true;
          if (f === scene.t) opts.pose = 7; else opts.pose = 0;
        } else if (!scene.pick && (f === scene.f || f === scene.t)) {
          try {
            var mv = cinema384(f, scene);
            lx += mv.x; gy += mv.y;
            opts.pose = mv.pose;
            useStatic = true;
          } catch (e) { opts.pose = f === scene.f ? 3 : 7; useStatic = true; }
        }
      }
      if (fall384 && fall384.t === f) {
        var fo = fall384;
        rig.dir = st;
        if (fo.age < 0.14) { applyPoseNumber(rig, 7, t, rig.def); }
        else if (fo.age < fo.wait) { applyKneel(rig, t, st); }
        else {
          var ru = ease(sat((fo.age - fo.wait) / 0.36));
          applyPoseNumber(rig, 5, t, rig.def);
          gy += 20 * (1 - ru);
        }
        rig.dir = st;
      } else if (!useStatic) {
        if (mode === 'end' && !reel386 && g.done && g.done !== 'draw') {
          var winner = g.done === 'win' ? g.a : g.b;
          if (f === winner) opts.victory = true;
          else if (f.hp > 0) opts.knockdown = true;
        }
        animateFighter(rig, f, t, opts);
        rig.dir = st;
      }
      if (useStatic) {
        // animateFighter applies static pose with dir already set by its f.dir argument; mirror helper expects f object
        var proxy = { dir: st };
        clearRigEffects(rig); rig.dir = st;
        animateFighter(rig, proxy, t, { pose: opts.pose });
        rig.dir = st;
      }
      // original walk/jump effects on vertical/horizontal movement that are root-level
      if (!useStatic && !(fall384 && fall384.t === f)) {
        if (f.recoil > 0 && !f.down) {
          var ra = Math.sin(f.recoil * Math.PI / 0.32);
          if (f.zone === 'head') lx -= st * 23 * ra;
          else lx -= st * 10 * ra;
        }
        if (f.act && !scene) {
          var kk = Math.sin(Math.PI * sat((f.age || 0) / moves[f.act].end));
          lx += st * kk * 20;
        }
        if (f.dodge) lx -= st * 18 * Math.sin(Math.PI * f.dodge / 0.29);
        if (f.act === 'g' && !f.hit) lx += st * 32;
        if (f.act === 'h' && !f.hit) gy += 34 * sat(f.age / moves.h.prep);
      }
      // choose facing direction: mirror on flip exactly like 2D pipeline
      rig.dir = st;
      // apply yaw after animateFighter (some branches reset pose)
      rig.yaw.rotation.y = rig.dir > 0 ? -0.34 : Math.PI + 0.34;
      placeRig(rig, mapX(lx, flip), gy);
      attach(rig, battleScene);
      // store root for possible death dissolve effects not needed
    });
    renderer.render(battleScene, battleCam);
  }

  // expose minimal API for debugging / future extensions
  window.BC3D = {
    version: '0.1-prototype', runtime: runtime, roster: ROSTER, renderer: renderer,
    rigs: createRig, animate: animateFighter, pose: applyPoseNumber, place: placeRig
  };
})();
