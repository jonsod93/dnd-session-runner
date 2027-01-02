// What does not move by itself, from sheets with many drawings beside each other: trees,
// treehouses, furniture, tea, letters, crystals, chickens, mushrooms, moths and the
// Endeavor. And living spells and a chef of fire, who are all of a piece. For each of them the box around it in the pixels of its sheet, [left, top, right, bottom].
// Only what is mostly inside the box comes along, so leaves may reach into a neighbour's.
// Used by build-ink-cutouts.mjs, and drawn by src/components/map/ink/things.js.
const numbered = (name, boxes) => Object.fromEntries(boxes.map((box, i) => [`${name}.${i}`, box]))

export const THINGS = {
  // Soldiers in glass, outside Zah'raan: with a sword and a shield, on his knees, reaching up, hit by two arrows, and
  // an archer who crawls. They touch each other, so here it is outlines instead of boxes, that end where the ground is.
  // glass: what is dark grey lets light through, and the black in it does not
  'glass-soldiers': { scale: 1.1, glass: true, things: numbered('glass', [
    [[0, 106], [170, 106], [235, 330], [252, 400], [265, 468], [290, 520], [400, 840], [400, 900], [430, 895], [470, 915], [562, 950], [562, 966], [0, 966]],
    [[300, 72], [500, 72], [560, 200], [600, 380], [603, 460], [603, 482], [282, 482], [266, 472], [266, 462], [276, 440], [280, 355]],
    [[845, 8], [735, 150], [690, 270], [630, 325], [605, 465], [604, 484], [570, 600], [505, 528], [470, 600], [480, 740], [425, 718], [412, 780], [430, 850], [380, 876], [380, 884], [430, 898], [965, 898], [1015, 878], [1017, 866], [1000, 850], [1000, 810], [1034, 700], [1034, 606], [985, 540], [985, 395], [940, 395], [935, 230], [870, 8]],
    [[990, 20], [1520, 20], [1520, 534], [990, 534]],
    [[1510, 534], [1536, 534], [1536, 982], [750, 982], [750, 970], [850, 945], [900, 930], [940, 905], [985, 915], [1016, 872], [1022, 864], [1100, 745], [1290, 615]],
  ]) },
  // The moonrose that grows outside Rhizanth's Crossing. Five more roses on the sheet are not used
  roses: { scale: 0.7, things: { moonrose: [22, 168, 312, 910] } },
  // For Shtriga Nonna's hut. There is a third drawing on the sheet, an armchair that rocks, that is not used
  'cauldron-and-chairs': { scale: 0.7, things: { cauldron: [20, 108, 874, 694], rocker: [893, 25, 1500, 709] } },
  // Aldric Thornvale's, with pillars. Then a gothic one, one with a glass dome, one on a rock by a bridge, a half-timbered
  // one, one with domes and palms, a keep by the sea, one overgrown with roses and a hunting lodge
  manors: { scale: 1.3, things: numbered('manor', [[2, 51, 519, 306], [536, 15, 1002, 318], [1026, 75, 1534, 307], [0, 327, 485, 657], [505, 350, 1025, 655], [1046, 353, 1535, 657], [8, 676, 489, 995], [505, 678, 1025, 991], [1045, 704, 1535, 990]]) },
  // Nine that hang from a bar: a star, a dragon, a tree, a sword, a tower, the moon, the sun, a kraken and a lily. Four
  // flags that fly: a lion, a torn one, a striped one and a long one. Bunting and a pennant, four drapes and more
  // bunting. Seven that stand or hang, without a mark
  banners: { scale: 0.9, things: numbered('banner', [[13, 8, 215, 333], [217, 8, 383, 324], [390, 8, 548, 327], [556, 8, 725, 324], [731, 15, 890, 317], [893, 8, 1033, 332], [1036, 8, 1192, 322], [1194, 8, 1365, 329], [1369, 26, 1526, 333], [20, 340, 285, 556], [298, 345, 524, 551], [546, 345, 778, 554], [791, 353, 1065, 545], [1065, 385, 1369, 506], [1387, 373, 1525, 546], [37, 570, 318, 700], [375, 563, 624, 715], [665, 561, 879, 696], [920, 562, 1167, 727], [1203, 566, 1503, 694], [37, 729, 227, 1009], [273, 715, 416, 1010], [467, 715, 622, 1010], [685, 726, 868, 1009], [888, 715, 1054, 1009], [1100, 715, 1254, 1005], [1287, 733, 1515, 1010]]) },
  // An anchor, a bottle, a shield, bread, a horseshoe and a witch's hat, each on its bracket
  'shop-signs': { scale: 0.9, things: numbered('sign', [[38, 12, 482, 510], [552, 15, 972, 531], [1044, 14, 1504, 556], [32, 517, 513, 1014], [548, 519, 978, 1016], [1031, 519, 1501, 1011]]) },
  // Flakes of ash, the largest first
  'ash-fragments': { scale: 0.9, things: numbered('flake', [[99, 110, 289, 236], [1281, 684, 1431, 794], [229, 478, 362, 565], [468, 770, 627, 841], [1211, 36, 1308, 139], [880, 169, 972, 271], [312, 290, 386, 375], [1201, 621, 1274, 692], [1065, 454, 1161, 502], [150, 904, 202, 973], [1098, 807, 1157, 860], [926, 25, 1001, 65], [782, 601, 843, 648], [1334, 244, 1402, 286], [474, 31, 531, 77], [809, 356, 861, 404], [755, 902, 808, 949], [64, 207, 108, 261], [1384, 851, 1428, 895], [1371, 451, 1421, 485], [337, 677, 401, 702], [214, 377, 241, 428], [104, 438, 142, 473], [720, 59, 750, 102], [479, 166, 527, 192], [677, 699, 724, 725], [122, 866, 162, 896], [1234, 903, 1266, 937], [1038, 382, 1066, 418], [47, 787, 74, 824], [708, 142, 732, 183], [1435, 355, 1460, 394], [928, 520, 965, 546], [1043, 56, 1078, 83], [476, 633, 518, 655], [1100, 311, 1139, 333], [95, 681, 136, 702], [1184, 303, 1218, 327], [637, 299, 682, 317], [1153, 564, 1182, 589], [941, 737, 974, 759], [1304, 156, 1335, 179], [1252, 502, 1280, 527], [295, 30, 326, 52]]) },
  // The party on their knees before the throne
  'party-tapestry': { scale: 0.9, things: { kneeling: [20, 20, 1196, 1274] } },
  // Magical things to put on a table, eight in a row: a crystal, an hourglass, an orrery, a crystal ball, a book, a bottle,
  // a lantern and a music box. A compass, a locket, a ring, a diadem, a pendant, a quill, a bird and a bell. A spyglass, a
  // pouch, runes, a censer, a key, a coin, a tree under glass and a lotus. A skull, a shell, a coral, a lamp, a perfume, a
  // hare, a cube and a dream catcher
  'magic-items': { scale: 0.85, things: numbered('magic', [[32, 31, 176, 276], [221, 21, 368, 288], [385, 21, 587, 278], [603, 46, 775, 288], [792, 41, 982, 267], [1003, 43, 1154, 278], [1178, 7, 1314, 282], [1339, 22, 1518, 271], [13, 303, 199, 522], [224, 305, 398, 512], [422, 333, 562, 505], [589, 365, 806, 506], [825, 293, 929, 530], [956, 296, 1158, 543], [1179, 337, 1344, 504], [1354, 304, 1520, 523], [13, 556, 222, 729], [216, 558, 389, 747], [402, 546, 567, 736], [586, 505, 760, 764], [784, 530, 879, 752], [906, 578, 1064, 739], [1081, 523, 1271, 756], [1293, 544, 1512, 726], [18, 782, 207, 987], [214, 813, 384, 968], [400, 771, 541, 988], [553, 811, 819, 985], [814, 762, 942, 999], [970, 769, 1106, 988], [1132, 797, 1306, 985], [1332, 738, 1506, 1018]]) },
  // Of a human, a broken one, an elf, an orc, a horned one, ... a cat, ... and one in a headscarf
  skulls: { scale: 0.7, things: numbered('skull', [[62, 32, 294, 352], [376, 32, 596, 350], [622, 38, 920, 340], [944, 36, 1196, 350], [1218, 14, 1526, 364], [44, 394, 302, 664], [314, 432, 622, 656], [614, 378, 938, 668], [976, 410, 1200, 670], [1250, 390, 1500, 676], [36, 700, 304, 1004], [346, 730, 594, 984], [664, 708, 892, 1002], [952, 698, 1208, 1004], [1262, 708, 1486, 1000]]) },
  // Without the water under them: a canoe, one with a roof, a houseboat, one with a sail, one with an awning, a raft
  riverboats: { scale: 1, things: numbered('boat', [[66, 146, 724, 304], [802, 18, 1482, 296], [30, 398, 810, 672], [880, 338, 1498, 676], [44, 766, 824, 974], [886, 710, 1458, 978]]) },
  // Rope in a coil, in a bundle, in a heap and frayed. Nooses, the last from a beam.
  ropes: { scale: 0.9, things: { ...numbered('rope', [[18, 16, 302, 276], [320, 30, 692, 186], [694, 22, 1074, 218], [1086, 18, 1508, 216]]), ...numbered('noose', [[60, 250, 216, 682], [292, 232, 428, 690], [498, 232, 654, 674], [716, 232, 870, 678], [956, 232, 1104, 680], [1164, 198, 1516, 692]]), strung: [26, 696, 714, 1004], gallows: [756, 708, 1500, 1008] } },
  // A star, a moon, a crystal, waves, a moth, an eye, a bottle, a cross, a tooth, a tree, a dragon, a lotus, a rune, the sun and a gem
  amulets: { scale: 0.7, things: numbered('amulet', [[50, 2, 304, 340], [370, 2, 580, 356], [680, 2, 840, 342], [928, 2, 1152, 330], [1190, 2, 1514, 338], [38, 350, 320, 642], [388, 348, 572, 654], [650, 346, 890, 676], [980, 350, 1154, 662], [1242, 346, 1470, 672], [50, 670, 294, 1006], [342, 674, 622, 1010], [686, 672, 860, 1002], [940, 672, 1194, 1010], [1282, 672, 1448, 1010]]) },
  // For birds (or people), a box, one on chains, one from a chapel, one on wheels, an egg on a chain, a corner, one of twigs
  cages: { scale: 1.6, things: numbered('cage', [[48, 22, 362, 512], [396, 130, 830, 505], [858, 10, 1134, 492], [1208, 10, 1516, 520], [14, 602, 412, 996], [434, 536, 674, 996], [703, 552, 1180, 996], [1208, 540, 1510, 998]]) },
  endeavor: { scale: 1, things: { endeavor: [0, 0, 1774, 887] } },
  // From left to right, the upper row first
  'jungle-trees': { scale: 0.9, things: numbered('jungle', [[9, 13, 491, 417], [483, 30, 749, 417], [704, 79, 1121, 416], [1082, 9, 1384, 417], [1313, 105, 1764, 418], [12, 454, 298, 852], [291, 449, 741, 855], [751, 451, 1037, 855], [1030, 451, 1466, 855], [1447, 529, 1754, 855]]) },
  'desert-trees': { scale: 0.9, things: numbered('desert', [[24, 10, 360, 440], [303, 61, 564, 439], [570, 52, 885, 439], [893, 55, 1206, 439], [1190, 137, 1467, 438], [1377, 61, 1766, 438], [20, 492, 295, 853], [271, 486, 494, 854], [492, 548, 908, 851], [864, 509, 1205, 853], [1188, 515, 1513, 854], [1484, 510, 1756, 856]]) },
  treehouses: { scale: 0.95, things: numbered('treehouse', [[11, 8, 437, 430], [415, 8, 950, 426], [943, 9, 1431, 430], [1435, 6, 1764, 424], [21, 454, 480, 866], [497, 463, 931, 865], [947, 452, 1297, 867], [1298, 453, 1762, 867]]) },
  mushrooms: { scale: 0.7, things: numbered('mushroom', [[37, 23, 357, 421], [390, 22, 687, 422], [761, 25, 1057, 421], [1069, 33, 1445, 422], [1455, 20, 1744, 424], [24, 461, 358, 854], [387, 452, 698, 851], [702, 472, 1024, 853], [1063, 455, 1327, 853], [1351, 455, 1747, 852]]) },
  moths: { scale: 0.5, things: numbered('moth', [[31, 13, 436, 317], [456, 32, 899, 274], [913, 10, 1339, 318], [1331, 34, 1757, 276], [16, 342, 451, 545], [449, 326, 865, 569], [872, 329, 1320, 580], [1311, 342, 1768, 550], [11, 610, 434, 863], [448, 591, 862, 877], [874, 634, 1302, 840], [1303, 603, 1764, 872]]) },
  furniture: {
    scale: 0.9, things: {
      ...numbered('pillar', [[15, 23, 106, 310], [129, 23, 226, 310], [241, 20, 367, 314], [386, 19, 525, 316]]),
      ...numbered('shelf', [[562, 8, 787, 329], [811, 12, 1054, 325], [1076, 13, 1341, 318], [1359, 16, 1572, 321]]),
      ladder: [1583, 42, 1698, 325], armchair: [215, 395, 378, 582], chair: [394, 383, 499, 574], stool: [519, 470, 595, 571], bench: [622, 486, 777, 571],
      table: [787, 349, 1124, 569], roundtable: [1138, 414, 1304, 571], desk: [1325, 345, 1582, 572], lectern: [1601, 378, 1745, 576],
      fireplace: [10, 614, 282, 858], shrine: [315, 595, 589, 858], altar: [627, 641, 840, 858],
      chest: [1142, 700, 1313, 834], crates: [1337, 656, 1499, 837], barrels: [1512, 648, 1767, 855],
    },
  },
  teaware: {
    scale: 0.6, things: {
      ...numbered('cup', [[13, 88, 216, 232], [473, 93, 676, 232], [694, 67, 885, 233]]), mug: [1121, 64, 1318, 237], goblet: [1330, 32, 1524, 236],
      teapot: [20, 314, 334, 560], kettle: [579, 293, 834, 561], tray: [29, 602, 432, 860], cakes: [465, 575, 709, 861], jar: [1242, 621, 1439, 860],
    },
  },
  umbrials: { scale: 0.9, things: numbered('umbrial', [[0, 0, 316, 497], [318, 0, 618, 497], [622, 0, 926, 497], [930, 0, 1202, 497], [1212, 0, 1536, 497], [0, 500, 296, 1020], [290, 500, 606, 1020], [604, 500, 916, 1020], [918, 500, 1206, 1020], [1210, 495, 1536, 1020]]) },
  'weaver-mask': { scale: 0.7, things: { mask: [351, 11, 1184, 1013] } },
  'fire-elemental': { scale: 0.7, things: { blaze: [20, 5, 1000, 1520] } },
  // A rooster, a hen, one that pecks, one that sits, and a chick
  chickens: { scale: 0.6, things: numbered('chicken', [[25, 174, 439, 715], [467, 280, 797, 718], [821, 340, 1184, 720], [1214, 460, 1564, 712], [1605, 589, 1730, 719]]) },
  crystals: { scale: 0.8, things: numbered('crystal', [[34, 33, 275, 398], [306, 77, 612, 369], [676, 30, 815, 400], [892, 34, 1120, 392], [1156, 25, 1409, 402], [1457, 92, 1750, 361], [34, 452, 254, 836], [336, 457, 574, 841], [655, 466, 819, 841], [845, 476, 1146, 820], [1211, 466, 1407, 841], [1462, 466, 1751, 832]]) },
  // What Qar has on his skin
  'jackal-tattoos': { scale: 0.7, things: numbered('jackal', [[44, 55, 421, 655], [491, 36, 752, 680], [830, 36, 1132, 645], [57, 689, 370, 1266], [452, 710, 662, 1264], [751, 698, 1124, 1270]]) },
  archspire: { scale: 0.7, things: { archspire: [142, 96, 881, 1469] } },
  // Two awnings, pavilions, plain tents, a yurt, a tipi and one fit for a prince
  tents: { scale: 0.8, things: numbered('tent', [[17, 55, 437, 307], [450, 12, 847, 303], [862, 90, 1222, 300], [1226, 70, 1526, 296], [24, 408, 398, 628], [404, 350, 812, 630], [818, 348, 1148, 626], [1160, 420, 1520, 618], [6, 734, 370, 965], [374, 685, 730, 960], [734, 674, 1026, 968], [1030, 664, 1528, 968]]) },
  // Boulders, a slab, a spike, then cliffs: an overhang, a tall one, a flat one, pillars, an arch, crags, and
  // one with a path up its side
  rocks: { scale: 0.9, things: numbered('rock', [[44, 190, 256, 268], [303, 148, 530, 275], [587, 105, 864, 269], [927, 182, 1184, 273], [1204, 39, 1497, 274], [25, 365, 332, 595], [370, 331, 744, 595], [766, 405, 1192, 593], [1203, 304, 1519, 591], [16, 703, 532, 938], [495, 647, 1032, 969], [1036, 632, 1519, 967]]) },
  // nested: the pieces that float are not part of the rest
  arena: { scale: 1, black: true, nested: true, things: { arena: [2, 61, 1532, 964], ...numbered('adrift', [[380, 372, 560, 478], [1030, 462, 1207, 572], [922, 662, 1127, 786]]) } },
  // What the Black Iron Pact carries, with a compass on it, the Fanged Helm and a tomb in the desert
  'compass-map': { scale: 0.6, things: { map: [36, 20, 1480, 1002] } },
  'helm-of-zengar': { scale: 0.4, things: { helm: [200, 136, 1000, 1196] } },
  'tomb-of-orumai': { scale: 1, things: { tomb: [0, 30, 1536, 872] } },
  'bottled-blight': { scale: 0.7, things: { blight: [112, 74, 892, 1478] } },
  // In the harbour of Vel'zarath. black: only what is, for the city behind it is grey
  warehouse: { scale: 1, black: true, things: { warehouse: [20, 24, 1510, 930] } },
  // A city, four who kneel before a throne, a stag under a tree, a harbour, stars and an army
  tapestries: { scale: 1, things: numbered('tapestry', [[28, 10, 488, 494], [516, 10, 1026, 500], [1048, 10, 1516, 497], [18, 508, 502, 1008], [531, 506, 1009, 1004], [1033, 508, 1521, 997]]) },
  // Blood, and what else is wet: a pool, a splash seen from above, rings, a smear, two that run down, drops, a
  // crown, swirls, and what is left on the ground or on a wall
  liquids: { scale: 0.6, things: { drop: [652, 346, 722, 498], ...numbered('liquid', [[20, 113, 410, 241], [451, 10, 753, 285], [819, 26, 1142, 248], [1172, 118, 1526, 197], [20, 336, 356, 512], [404, 340, 592, 520], [653, 336, 783, 498], [852, 285, 1122, 481], [1162, 256, 1528, 509], [29, 538, 338, 791], [353, 561, 783, 801], [811, 520, 1081, 827], [1077, 582, 1526, 760], [33, 838, 309, 1001], [371, 877, 666, 983], [712, 866, 1065, 995], [1094, 831, 1518, 981]])} },
  // The blood blossom from every side, one that hangs and a bud. Vines that hang, a sprig and a branch
  blossoms: { scale: 0.6, things: { ...numbered('bloom', [[36, 481, 440, 760], [449, 502, 763, 758], [780, 483, 1106, 739], [41, 741, 353, 1017], [394, 766, 707, 1009], [743, 752, 1087, 1006], [1137, 641, 1495, 1012], [1104, 541, 1290, 816]]), ...numbered('creeper', [[36, 5, 241, 512], [276, 5, 440, 473], [459, 18, 717, 475], [671, 301, 1188, 465], [748, 10, 1516, 541]]) } },
  // Point down: an arming sword, a scimitar, a rapier, a battered blade, one grown like a branch, a kris, a katana, a
  // blackguard's. How they are held: STEEL in tailor.js
  swords: { scale: 0.8, things: numbered('steel', [[27, 109, 244, 963], [238, 166, 383, 918], [412, 187, 567, 940], [584, 97, 778, 961], [807, 136, 956, 944], [1001, 203, 1126, 932], [1157, 152, 1278, 944], [1285, 51, 1522, 975]]) },
  // Eight spears, the fourth of which is the Hanged King's
  spears: { scale: 0.8, things: numbered('spear', [[80, 82, 146, 984], [212, 52, 370, 990], [424, 28, 508, 990], [572, 54, 736, 990], [744, 56, 872, 990], [922, 4, 1162, 1020], [1186, 60, 1298, 988], [1356, 58, 1500, 986]]) },
  ravens: { scale: 0.7, things: numbered('raven', [[16, 10, 764, 510], [815, 8, 1528, 457], [449, 414, 1223, 778], [27, 532, 496, 1006], [752, 485, 1520, 1008]]) },
  // The Nightmare: 0 as in its portrait, 5 leaps, 7 lies down
  nightmares: { scale: 0.9, things: numbered('nightmare', [[10, 23, 553, 391], [489, 49, 1118, 354], [1110, 12, 1516, 371], [10, 412, 520, 666], [516, 373, 1034, 692], [1022, 387, 1526, 676], [20, 682, 487, 1012], [504, 778, 1044, 989], [1071, 660, 1524, 1006]]) },
  beds: { scale: 0.8, things: { ...numbered('bed', [[43, 83, 426, 322], [490, 14, 849, 329], [913, 59, 1306, 325], [1344, 137, 1746, 329]]), sidechair: [97, 376, 258, 629], carver: [343, 376, 532, 630], highchair: [650, 334, 828, 634], wingchair: [920, 394, 1150, 627], footstool: [1249, 468, 1417, 622], pouffe: [1502, 497, 1656, 622], longtable: [26, 729, 471, 868], sidetable: [516, 731, 743, 868], pedestal: [783, 710, 1001, 873], writingdesk: [1045, 650, 1348, 868], draped: [1384, 650, 1743, 868] } },
  // The Hall of Voices, cut into its mountain
  shavezkora: { scale: 0.9, things: { voices: [44, 18, 1492, 1010] } },
  // The diadem, Samuel's key and the lock it belongs in, and a vine.
  keepsakes: { picture: 'boys-and-keepsakes', scale: 0.8, things: { tiara: [30, 765, 464, 960], keyhole: [646, 46, 936, 550], key: [598, 522, 966, 675], vine: [495, 752, 1526, 1000] } },
  // One that sits and one asleep
  'cats-and-blossom': { scale: 0.7, things: numbered('cat', [[880, 14, 1130, 452], [98, 305, 580, 566]]) },
  // One of many like it in the Hall of Voices
  'hall-of-voices': { scale: 0.8, things: { skulls: [110, 8, 1416, 1003] } },
  // What Aldric hid in his basement
  artifacts: { scale: 0.7, things: numbered('artifact', [[70, 30, 865, 410], [95, 455, 435, 980], [538, 434, 948, 988], [965, 62, 1508, 920]]) },
  // Old Graymire, a house, a hearth, a banner, a cart, arches and a well, and the memorial. black: only what
  // is, for the smoke is grey
  ruins: { scale: 1, black: true, things: { ...numbered('ruin', [[14, 40, 1526, 366], [14, 400, 510, 652], [530, 386, 864, 650], [896, 418, 1072, 644], [1076, 500, 1526, 644], [14, 718, 540, 966], [534, 702, 880, 964]]), memorial: [896, 656, 1508, 986] } },
  letters: {
    scale: 0.6, things: {
      ...numbered('writ', [[24, 22, 308, 400], [340, 12, 692, 448], [714, 22, 1000, 430], [1038, 20, 1310, 430]]),
      ...numbered('envelope', [[24, 464, 280, 626], [322, 462, 574, 622], [612, 472, 865, 626], [908, 472, 1174, 622]]),
      ...numbered('bundle', [[1205, 420, 1478, 630], [1512, 446, 1756, 642]]),
      page: [660, 650, 950, 872], inkwell: [1044, 632, 1240, 868],
    },
  },
}
