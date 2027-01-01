// Cuts the silhouettes in assets/silhouettes/ into the parts of a shadow puppet.
//
//   node scripts/build-ink-cutouts.mjs [name ...]
//
// Every part is cut out along a polygon, in the pixels of its picture. They overlap where
// they meet, so that nothing opens up when a joint bends. Since everything is black, the
// cuts themselves are never seen. Makes public/ink/cutouts/<name>.webp and
// src/components/map/ink/cutouts.json, which says where each part is and along which joints
// it bends. How they move: src/components/map/ink/cutout.js. Needs Chrome.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { BEASTS, LEADERS, RACES } from './ink-more-people.mjs'
import { LEFT, PEOPLE, partsOf } from './ink-people.mjs'
import { THINGS } from './ink-things.mjs'

const CHROME = process.env.CHROME ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(existsSync)
const OUT = 'src/components/map/ink/cutouts.json'

// A part: [polygon, the joints it bends along]. They all look to the right. flip: the
// picture looks to the left. scale: how much larger than the picture it is kept.
// Joints: P pelvis, C chest, N neck, T top of the head. For the arm nearest to us (r) and
// the other one (l) S shoulder, E elbow, W wrist, F fingertips; for the legs H hip,
// K knee, A ankle, B toes.
const SHEETS = {
  heroes: {
    picture: 'samuel-chamel.webp', scale: 1.15,
    parts: {
      // Samuel
      's.head': [[[893, 18], [1028, 18], [1028, 116], [997, 114], [986, 137], [968, 166], [950, 164], [960, 176], [942, 205], [903, 195], [892, 150], [899, 137], [903, 120], [892, 80]], [[918, 165], [930, 40]]],
      's.torso': [[[896, 134], [905, 150], [950, 158], [973, 182], [990, 211], [1010, 221], [1017, 240], [1020, 300], [1013, 330], [1005, 420], [1013, 470], [1019, 520], [1002, 610], [930, 645], [850, 612], [845, 520], [849, 455], [858, 400], [857, 385], [845, 345], [828, 326], [800, 305], [777, 255], [775, 212], [783, 198], [850, 178], [866, 164], [882, 141]], [[926, 505], [918, 300], [916, 165]]],
      's.pocket': [[[783, 197], [830, 188], [852, 215], [850, 270], [833, 322], [828, 329], [806, 360], [809, 370], [803, 379], [813, 388], [828, 414], [837, 418], [848, 432], [877, 458], [890, 470], [864, 495], [850, 504], [838, 505], [821, 493], [814, 489], [781, 456], [770, 440], [754, 416], [737, 396], [733, 383], [738, 364], [749, 340], [761, 310], [770, 285], [775, 262], [776, 240], [775, 212]], [[808, 228], [772, 392], [850, 478]]],
      's.book': [[[985, 222], [1016, 233], [1022, 283], [1038, 256], [1052, 250], [1113, 281], [1155, 236], [1172, 236], [1132, 300], [1122, 330], [1110, 352], [1084, 372], [1085, 396], [1076, 407], [1050, 430], [1008, 426], [1000, 380], [986, 331]], [[1000, 245], [1016, 408], [1076, 380], [1128, 300]]],
      's.near': [[[848, 545], [932, 545], [940, 600], [935, 700], [932, 780], [923, 830], [919, 900], [913, 960], [909, 1030], [914, 1058], [913, 1106], [860, 1106], [858, 1077], [850, 1070], [858, 1040], [863, 1010], [856, 950], [848, 900], [852, 870], [860, 835], [857, 815], [860, 790], [850, 700]], [[888, 560], [886, 835], [886, 1104]]],
      's.far': [[[905, 545], [1002, 545], [1002, 700], [987, 760], [978, 800], [961, 831], [954, 850], [946, 880], [931, 940], [921, 980], [918, 1003], [926, 1030], [919, 1043], [924, 1055], [925, 1090], [903, 1100], [899, 1000], [904, 900], [914, 800], [908, 700]], [[956, 560], [935, 835], [914, 1100]]],
      's.shoe': [[[897, 1078], [925, 1075], [948, 1105], [965, 1111], [990, 1115], [999, 1126], [1003, 1131], [985, 1138], [950, 1139], [920, 1137], [894, 1137], [896, 1110]], [[912, 1102], [985, 1124]]],
      's.toe': [[[855, 1080], [916, 1080], [914, 1122], [921, 1150], [918, 1160], [890, 1164], [864, 1160], [851, 1150], [858, 1128], [855, 1100]], [[886, 1104], [886, 1155]]],
      's.back': [[[826, 512], [842, 486], [870, 480], [880, 560], [868, 640], [866, 790], [860, 815], [838, 823], [840, 800], [828, 792], [820, 806], [812, 874], [760, 850], [702, 803], [718, 755], [743, 690], [778, 600]], [[846, 492], [815, 600], [786, 715], [764, 835]]],
      's.front': [[[985, 470], [1014, 470], [1026, 540], [1039, 640], [1051, 740], [1061, 810], [1066, 845], [1063, 860], [1057, 839], [1040, 813], [1010, 789], [979, 776], [985, 740], [996, 650], [998, 560]], [[1003, 485], [1016, 600], [1024, 705], [1046, 815]]],
      's.rapier': [[[1030, 438], [1050, 438], [1051, 466], [1087, 478], [1088, 530], [1064, 567], [1052, 572], [1146, 980], [1136, 980], [1040, 610], [1029, 575], [1029, 556], [993, 546], [994, 535], [1029, 521], [1032, 475]], [[1042, 497], [1138, 972]]],
      // Chámel
      'c.head': [[[328, 78], [345, 30], [400, 20], [472, 36], [480, 118], [448, 121], [441, 131], [422, 167], [430, 185], [410, 205], [372, 195], [366, 155], [364, 135], [348, 117]], [[400, 178], [408, 40]]],
      'c.torso': [[[343, 153], [372, 153], [392, 172], [420, 166], [462, 178], [437, 213], [481, 236], [491, 252], [490, 330], [487, 420], [500, 480], [492, 560], [472, 610], [400, 630], [320, 605], [318, 520], [338, 446], [347, 430], [348, 400], [340, 365], [325, 338], [300, 310], [280, 262], [281, 222], [310, 212], [345, 197], [351, 180]], [[415, 470], [402, 290], [400, 178]]],
      'c.scroll': [[[262, 96], [332, 96], [332, 150], [334, 215], [298, 219], [297, 165], [262, 162]], [[318, 215], [290, 110]]],
      'c.pocket': [[[282, 220], [330, 212], [347, 260], [337, 310], [322, 338], [313, 365], [310, 380], [307, 388], [315, 395], [319, 412], [331, 440], [338, 448], [353, 452], [372, 480], [368, 492], [350, 536], [330, 522], [309, 498], [301, 483], [296, 470], [284, 458], [260, 426], [254, 405], [249, 388], [260, 362], [262, 335], [270, 310], [268, 290], [275, 275], [273, 240]], [[314, 246], [285, 396], [348, 488]]],
      'c.sleeve': [[[466, 246], [484, 234], [492, 262], [493, 300], [496, 340], [501, 372], [510, 395], [507, 408], [519, 412], [524, 450], [535, 500], [543, 520], [551, 552], [549, 562], [551, 598], [545, 624], [530, 644], [513, 642], [507, 632], [510, 620], [515, 605], [513, 570], [508, 563], [503, 520], [498, 480], [495, 450], [488, 430], [480, 400], [473, 370], [468, 330], [465, 290]], [[478, 258], [499, 405], [528, 552], [530, 640]]],
      'c.near': [[[303, 560], [412, 560], [407, 640], [385, 700], [380, 715], [367, 765], [359, 795], [346, 818], [343, 850], [338, 865], [333, 924], [319, 930], [310, 955], [312, 978], [300, 995], [296, 1015], [298, 1035], [290, 1048], [294, 1062], [289, 1080], [291, 1104], [245, 1104], [245, 1085], [250, 1062], [254, 1047], [253, 1035], [259, 1020], [261, 980], [255, 962], [261, 945], [261, 920], [248, 909], [260, 885], [267, 851], [275, 847], [288, 812], [293, 790], [298, 785], [300, 768], [308, 690]], [[360, 572], [322, 815], [268, 1098]]],
      'c.far': [[[395, 560], [482, 560], [480, 680], [464, 755], [458, 795], [449, 820], [448, 835], [443, 848], [446, 858], [439, 868], [439, 890], [450, 925], [437, 922], [434, 930], [432, 965], [435, 980], [429, 995], [438, 1030], [432, 1042], [437, 1055], [442, 1082], [384, 1082], [379, 1050], [384, 1045], [376, 1040], [385, 1020], [376, 992], [384, 972], [376, 916], [366, 909], [372, 856], [379, 852], [389, 815], [394, 800], [392, 785], [399, 765], [398, 700]], [[438, 572], [418, 815], [408, 1078]]],
      'c.shoe': [[[376, 1048], [437, 1048], [444, 1080], [460, 1107], [470, 1113], [497, 1120], [514, 1137], [480, 1141], [440, 1139], [427, 1129], [415, 1113], [405, 1107], [405, 1134], [376, 1132], [375, 1110], [368, 1090], [370, 1070]], [[408, 1078], [480, 1130]]],
      'c.toe': [[[243, 1080], [290, 1080], [287, 1130], [285, 1154], [250, 1168], [226, 1153], [230, 1135], [243, 1110]], [[268, 1098], [256, 1160]]],
      'c.back': [[[308, 508], [324, 486], [350, 500], [337, 560], [324, 640], [314, 720], [304, 771], [290, 778], [277, 775], [264, 815], [244, 860], [243, 885], [230, 904], [223, 880], [231, 862], [222, 793], [236, 758], [208, 756], [194, 812], [195, 835], [186, 852], [178, 832], [185, 818], [172, 766], [180, 748], [213, 690], [258, 608], [288, 550]], [[328, 498], [288, 600], [243, 715], [212, 860]]],
      'c.front': [[[466, 455], [498, 470], [507, 540], [511, 640], [513, 720], [510, 773], [487, 799], [459, 821], [462, 757], [476, 680], [484, 600], [480, 520]], [[485, 468], [497, 570], [496, 680], [482, 805]]],
    },
  },
  odd: {
    picture: 'odd.png', scale: 1.35,
    parts: {
      'o.head': [[[188, 30], [334, 30], [334, 116], [317, 140], [306, 173], [280, 173], [273, 182], [272, 214], [214, 214], [206, 182], [213, 149], [186, 130], [184, 80]], [[236, 188], [262, 44]]],
      'o.torso': [[[176, 148], [206, 146], [226, 164], [274, 167], [301, 181], [324, 191], [340, 208], [337, 222], [334, 234], [340, 262], [337, 300], [331, 330], [328, 388], [345, 390], [348, 424], [354, 440], [361, 470], [348, 520], [255, 545], [172, 524], [160, 528], [146, 515], [146, 494], [152, 478], [166, 462], [166, 432], [180, 421], [195, 424], [193, 394], [204, 390], [209, 378], [202, 366], [187, 363], [182, 345], [169, 320], [157, 300], [145, 268], [133, 244], [130, 218], [138, 204], [134, 184], [142, 172], [156, 170], [157, 158]], [[264, 480], [256, 330], [236, 188]]],
      'o.arm': [[[178, 222], [165, 205], [140, 199], [115, 210], [98, 238], [97, 270], [95, 325], [87, 358], [89, 374], [64, 373], [64, 410], [71, 440], [79, 460], [84, 500], [88, 530], [95, 565], [110, 586], [142, 600], [148, 580], [154, 574], [151, 535], [135, 515], [130, 505], [138, 470], [148, 442], [142, 405], [142, 390], [159, 376], [159, 350], [169, 322], [180, 300], [189, 278], [188, 245]], [[150, 240], [113, 412], [114, 514], [128, 590]]],
      // What the prince has served, and the arm as it is later on: it ends well above the wrist,
      // or it looks like a fist
      'o.hand': [[[84, 494], [106, 488], [129, 495], [135, 508], [131, 513], [143, 526], [150, 540], [153, 558], [152, 571], [146, 573], [143, 581], [144, 588], [142, 597], [130, 598], [108, 587], [93, 562], [92, 531], [85, 527], [84, 508]], [[108, 500], [122, 590]]],
      'o.stump': [[[178, 222], [165, 205], [140, 199], [115, 210], [98, 238], [97, 270], [95, 325], [87, 358], [89, 374], [64, 373], [64, 410], [71, 440], [78, 458], [84, 468], [92, 475], [104, 479], [117, 477], [127, 471], [134, 462], [148, 442], [142, 405], [142, 390], [159, 376], [159, 350], [169, 322], [180, 300], [189, 278], [188, 245]], [[150, 240], [113, 412], [109, 476]]],
      'o.other': [[[331, 221], [350, 230], [364, 258], [362, 300], [368, 325], [366, 350], [386, 360], [386, 385], [380, 396], [388, 412], [398, 412], [409, 440], [409, 460], [422, 490], [425, 510], [430, 525], [436, 555], [430, 582], [408, 599], [390, 594], [389, 565], [391, 530], [386, 508], [378, 488], [365, 470], [357, 455], [351, 440], [347, 420], [344, 392], [331, 385], [327, 345], [331, 310], [333, 260]], [[343, 246], [368, 402], [404, 512], [408, 590]]],
      'o.near': [[[165, 482], [262, 482], [268, 590], [249, 660], [236, 700], [226, 732], [217, 766], [205, 782], [197, 815], [179, 852], [183, 876], [172, 884], [174, 905], [170, 930], [169, 962], [117, 962], [120, 935], [120, 900], [127, 876], [117, 870], [119, 844], [129, 838], [129, 806], [118, 788], [122, 768], [132, 755], [132, 742], [145, 732], [149, 712], [158, 700], [165, 660]], [[218, 506], [176, 748], [146, 946]]],
      'o.toe': [[[119, 925], [170, 925], [171, 990], [170, 1013], [99, 1013], [100, 985], [109, 960]], [[146, 946], [136, 1006]]],
      'o.far': [[[268, 482], [362, 482], [372, 560], [375, 640], [374, 702], [362, 736], [357, 752], [359, 768], [353, 800], [353, 846], [359, 860], [358, 880], [361, 905], [363, 920], [346, 938], [301, 938], [300, 910], [302, 880], [303, 866], [295, 850], [302, 844], [289, 806], [273, 800], [278, 754], [290, 750], [292, 722], [293, 690], [286, 640], [275, 585]], [[318, 506], [322, 748], [329, 936]]],
      'o.shoe': [[[296, 908], [306, 912], [361, 904], [369, 925], [388, 944], [402, 955], [426, 961], [440, 974], [441, 990], [360, 991], [345, 980], [298, 985], [298, 957], [303, 936], [294, 926]], [[329, 936], [420, 981]]],
      'o.back': [[[166, 468], [262, 468], [240, 535], [215, 590], [195, 642], [166, 668], [156, 673], [152, 655], [142, 690], [132, 715], [126, 700], [119, 676], [124, 640], [145, 585], [156, 535]], [[205, 480], [178, 560], [152, 632], [136, 700]]],
      'o.mid': [[[248, 480], [306, 480], [288, 590], [294, 678], [285, 692], [273, 706], [262, 724], [255, 706], [248, 680], [245, 656], [262, 610], [266, 580]], [[276, 492], [272, 585], [264, 712]]],
      'o.front': [[[326, 470], [362, 466], [373, 510], [387, 555], [390, 572], [397, 620], [401, 670], [404, 700], [398, 719], [393, 702], [386, 682], [370, 660], [372, 600], [350, 540]], [[344, 480], [367, 560], [384, 632], [397, 706]]],
    },
  },
  marigold: {
    picture: 'marigold.png', scale: 2.6, flip: true,
    parts: {
      'm.head': [[[118, 28], [246, 28], [250, 100], [235, 128], [222, 152], [196, 139], [181, 130], [180, 142], [182, 160], [148, 160], [150, 138], [149, 133], [137, 130], [123, 128], [122, 95], [120, 60]], [[164, 145], [162, 52]]],
      'm.torso': [[[128, 137], [152, 131], [178, 132], [200, 143], [194, 150], [214, 160], [213, 176], [201, 200], [197, 215], [198, 232], [207, 245], [207, 268], [108, 268], [111, 245], [114, 235], [127, 230], [125, 215], [123, 205], [114, 190], [117, 165], [119, 152], [134, 148]], [[160, 255], [162, 190], [164, 145]]],
      'm.skirt': [[[108, 236], [206, 236], [216, 262], [227, 290], [247, 318], [264, 345], [278, 382], [272, 382], [268, 372], [262, 374], [259, 379], [268, 412], [250, 424], [232, 426], [205, 434], [188, 436], [170, 436], [145, 432], [118, 428], [95, 423], [73, 411], [72, 401], [68, 400], [68, 412], [60, 425], [51, 410], [56, 394], [49, 393], [63, 365], [90, 328], [96, 300], [104, 270]], [[158, 245], [160, 335], [161, 430]]],
      'm.herbs': [[[58, 248], [106, 243], [118, 262], [112, 290], [97, 337], [74, 327], [73, 300], [58, 307]], [[110, 256], [84, 300]]],
      'm.potion': [[[48, 68], [101, 68], [101, 125], [94, 140], [97, 152], [103, 164], [108, 169], [120, 151], [134, 154], [136, 190], [125, 208], [113, 222], [97, 233], [87, 223], [78, 206], [74, 196], [75, 170], [77, 151], [60, 141], [51, 120]], [[124, 168], [98, 214], [88, 150], [76, 112]]],
      'm.arm': [[[193, 149], [216, 157], [217, 170], [232, 194], [242, 199], [250, 215], [247, 229], [233, 246], [217, 250], [230, 262], [230, 279], [210, 289], [188, 281], [186, 262], [194, 245], [208, 236], [203, 222], [198, 205], [194, 185]], [[204, 166], [234, 214], [212, 252], [203, 280]]],
      'm.bag': [[[240, 214], [257, 234], [270, 234], [277, 250], [292, 280], [287, 302], [262, 314], [245, 318], [231, 312], [220, 285], [228, 262], [224, 250], [238, 240], [245, 232]], [[248, 226], [256, 312]]],
      'm.near': [[[78, 330], [126, 330], [124, 420], [115, 432], [114, 453], [105, 457], [103, 478], [82, 478], [79, 464], [68, 460], [73, 446], [81, 444], [78, 425], [82, 420]], [[103, 330], [101, 400], [92, 474]]],
      'm.shoe': [[[48, 499], [48, 489], [64, 479], [71, 469], [79, 458], [105, 458], [103, 492], [86, 492], [80, 499]], [[92, 474], [62, 490]]],
      'm.far': [[[188, 330], [232, 330], [227, 425], [228, 445], [232, 463], [224, 478], [199, 478], [196, 453], [190, 451], [190, 432]], [[212, 330], [210, 400], [212, 474]]],
      'm.other': [[[196, 456], [223, 456], [237, 478], [252, 489], [254, 500], [230, 502], [210, 494], [195, 492]], [[212, 474], [240, 494]]],
    },
  },
  varrox: {
    picture: 'varrox.png', scale: 1.25,
    parts: {
      'v.head': [[[240, 132], [298, 112], [308, 84], [392, 84], [394, 205], [352, 235], [348, 262], [360, 305], [268, 305], [262, 262], [284, 235], [243, 205]], [[318, 295], [318, 120]]],
      'v.torso': [[[204, 250], [201, 216], [214, 208], [262, 248], [285, 232], [345, 232], [390, 217], [462, 248], [447, 312], [422, 310], [462, 370], [460, 387], [420, 397], [396, 420], [374, 455], [392, 470], [397, 525], [248, 525], [256, 470], [268, 455], [260, 420], [235, 372], [215, 337], [196, 322], [186, 300], [190, 272]], [[322, 500], [320, 400], [318, 295]]],
      'v.sword': [[[52, 85], [380, 0], [580, 40], [578, 84], [480, 72], [300, 98], [255, 112], [215, 168], [195, 160], [184, 138], [55, 178]], [[156, 122], [565, 73]]],
      'v.high': [[[122, 90], [186, 95], [186, 140], [172, 160], [169, 200], [180, 243], [206, 250], [228, 266], [240, 290], [240, 314], [226, 332], [200, 338], [160, 322], [146, 300], [118, 287], [102, 255], [116, 205], [123, 150]], [[222, 306], [146, 264], [148, 160], [156, 112]]],
      'v.open': [[[392, 300], [427, 308], [457, 350], [462, 390], [500, 393], [530, 368], [545, 353], [602, 374], [604, 400], [575, 417], [530, 422], [475, 449], [450, 462], [425, 472], [393, 440], [388, 360]], [[398, 336], [438, 426], [508, 408], [580, 392]]],
      'v.flame': [[[503, 108], [628, 108], [628, 330], [575, 370], [540, 364], [503, 330]], [[560, 372], [565, 130]]],
      'v.skull': [[[433, 453], [457, 463], [482, 530], [527, 548], [527, 637], [478, 607], [460, 560]], [[446, 462], [494, 590]]],
      'v.fauld': [[[246, 462], [397, 462], [442, 690], [400, 747], [372, 690], [345, 752], [318, 700], [290, 742], [196, 692]], [[322, 480], [324, 610], [330, 735]]],
      'v.drape': [[[154, 376], [176, 346], [204, 330], [214, 345], [203, 405], [190, 468], [167, 530], [135, 552], [95, 612], [60, 657], [63, 590], [128, 490], [153, 420]], [[185, 345], [165, 440], [130, 530], [75, 635]]],
      'v.left': [[[200, 315], [290, 315], [290, 520], [285, 812], [250, 880], [212, 860], [155, 842], [143, 830], [155, 766], [130, 802], [107, 879], [93, 800], [86, 774], [60, 802], [46, 854], [30, 800], [26, 760], [48, 710], [98, 650], [163, 530], [185, 470]], [[238, 330], [208, 490], [172, 650], [120, 820]]],
      'v.right': [[[330, 315], [388, 315], [432, 455], [467, 545], [492, 610], [514, 670], [562, 730], [592, 780], [595, 810], [574, 846], [569, 797], [558, 793], [565, 889], [530, 842], [488, 880], [484, 802], [457, 842], [440, 864], [388, 870], [378, 834], [367, 914], [300, 884], [268, 868], [258, 812], [270, 500], [320, 400]], [[385, 330], [412, 490], [440, 650], [450, 835]]],
      'v.near': [[[243, 495], [332, 500], [302, 640], [277, 690], [257, 745], [247, 790], [227, 830], [192, 890], [190, 935], [138, 935], [143, 890], [156, 860], [163, 790], [188, 720], [198, 640], [220, 560]], [[278, 515], [225, 725], [165, 928]]],
      'v.toe': [[[131, 905], [192, 905], [184, 935], [181, 975], [174, 987], [140, 996], [103, 987], [108, 965], [126, 940]], [[165, 928], [142, 985]]],
      'v.far': [[[318, 500], [397, 500], [427, 580], [442, 660], [457, 720], [452, 840], [467, 890], [472, 930], [418, 930], [416, 870], [386, 800], [380, 725], [358, 640]], [[368, 515], [418, 730], [442, 924]]],
      'v.shoe': [[[411, 902], [472, 902], [492, 935], [522, 955], [543, 976], [510, 983], [470, 977], [455, 967], [412, 967], [416, 930]], [[442, 924], [515, 968]]],
    },
  },
}

for (const [name, people] of Object.entries(PEOPLE)) SHEETS[name] = { picture: `${name}.webp`, scale: 1.2, quality: 0.8, parts: partsOf(people) }
SHEETS.left = { picture: 'gnomes.webp', scale: 1.2, quality: 0.8, flip: true, parts: partsOf(LEFT) }
const LARGE = { orcs: [1, 34], hobgoblins: [0.75, 25], goblins: [0.8, 26] }
for (const [name, people] of Object.entries(RACES)) SHEETS[name] = { picture: `${name}.webp`, scale: 1.2, quality: 0.8, parts: partsOf(people, ...LARGE[name]) }
// ink: what is filled in, where something they carry, or a hand, has left its outline on
// them. bare: the parts that are cut from the picture as it was
for (const [name, { ink, flip, bare = [], scale = 0.9, faint, fine = [1.4, 44], picture = name, ...people }] of Object.entries(LEADERS)) {
  const parts = partsOf(people, ...fine)
  for (const who of Object.keys(people)) for (const part of bare) { const cut = parts[`${who}.${part}`]; cut[2] = { ...cut[2], bare: true } }
  SHEETS[name] = { picture: `${picture}.webp`, scale, quality: 0.8, ink, flip, faint, parts }
}
// A piece of the rope above a noose, to make it as long as it has to be
SHEETS.twine = { picture: 'ropes.webp', scale: 1, quality: 0.8, parts: { twine: [[[346, 238], [376, 238], [376, 380], [346, 380]], [[361, 380], [361, 238]]] } }
// The seventh of eight, in a cloak, with a spear on the back
SHEETS.lizardfolk = {
  picture: 'lizardfolk.webp', scale: 1.9, quality: 0.8,
  parts: partsOf({ lizardfolk: {
    head: [[[880, 592], [880, 526], [950, 524], [1000, 545], [1000, 566], [970, 572], [958, 585], [962, 606], [945, 615], [905, 608], [893, 600]], [[928, 608], [938, 530]]],
    torso: [[[895, 592], [930, 590], [962, 598], [986, 606], [990, 620], [1000, 634], [1000, 645], [990, 665], [988, 700], [995, 735], [1000, 775], [885, 775], [884, 755], [880, 742], [874, 740], [868, 722], [850, 722], [846, 738], [840, 738], [836, 715], [834, 760], [832, 790], [826, 788], [820, 762], [814, 758], [824, 700], [810, 700], [820, 670], [848, 640], [866, 620], [850, 612], [846, 592], [822, 540], [820, 518], [830, 518], [848, 552], [862, 598], [872, 612], [878, 602]], [[948, 765], [940, 690], [928, 606]]],
    r: [[[842, 640], [888, 640], [884, 700], [878, 735], [874, 758], [884, 778], [884, 795], [868, 806], [850, 795], [850, 765], [854, 740], [848, 715], [842, 690]], [[864, 652], [862, 712], [864, 762], [872, 798]]],
    l: [[[970, 635], [998, 638], [1000, 685], [1013, 694], [1021, 715], [1033, 755], [1042, 785], [1030, 808], [1012, 795], [1014, 765], [1006, 745], [996, 722], [986, 697], [974, 670]], [[985, 652], [1003, 706], [1020, 760], [1031, 798]]],
    skirt: [[890, 715], [1000, 715], [1008, 770], [1013, 822], [1000, 805], [985, 835], [968, 845], [952, 888], [945, 918], [935, 942], [920, 966], [905, 934], [905, 872], [898, 850], [886, 828], [874, 828], [884, 790], [894, 755]],
    lr: [[[888, 755], [945, 755], [935, 810], [905, 872], [890, 906], [876, 936], [873, 952], [873, 988], [834, 988], [843, 950], [852, 930], [854, 900], [858, 872], [880, 838], [886, 800]], [[918, 760], [880, 885], [858, 972]]],
    fr: [[[838, 962], [873, 962], [878, 990], [878, 1010], [814, 1012], [813, 988], [830, 980]], [[858, 972], [852, 1003]]],
    ll: [[[945, 755], [1002, 755], [1008, 800], [1004, 840], [1004, 870], [1000, 900], [1001, 935], [1006, 956], [1012, 978], [972, 982], [968, 956], [973, 935], [964, 905], [960, 885], [968, 850], [955, 800]], [[975, 760], [982, 885], [988, 965]]],
    fl: [[[968, 948], [1004, 946], [1022, 970], [1042, 977], [1062, 990], [1062, 1002], [990, 1000], [978, 984], [968, 970]], [[988, 965], [1048, 992]]],
    tail: [[[898, 822], [898, 872], [856, 906], [820, 916], [795, 930], [780, 950], [780, 966], [802, 976], [790, 982], [774, 977], [764, 955], [766, 930], [773, 912], [798, 888], [842, 860], [874, 838]], [[890, 850], [845, 886], [800, 912], [773, 945], [795, 977]]],
  } }, 0.6),
}
// The fifth of six, standing: the house, its lantern, and the leg that points the way it goes, used for both
SHEETS['walking-hut'] = {
  picture: 'walking-hut.webp', scale: 1.9, quality: 0.8,
  parts: {
    'hut.house': [[[603, 645], [603, 620], [660, 620], [678, 520], [710, 520], [790, 582], [790, 538.5], [848, 538.5], [848, 592], [885, 592], [928, 640], [928, 690], [896, 705], [896, 776], [870, 796], [828, 786], [822, 796], [785, 796], [782, 816], [732, 816], [730, 796], [694, 796], [680, 802], [638, 794], [634, 718], [642, 714], [642, 684], [630, 673], [603, 668]], [[764, 775], [764, 525]]],
    'hut.lantern': [[[614, 672], [631, 674], [641, 700], [641, 714], [633, 734], [608, 734], [603, 705]], [[623, 671], [623, 732]]],
    'hut.thigh': [[[686, 778], [735, 778], [735, 846], [745, 850], [743, 882], [722, 874], [710, 862], [714, 845], [702, 838], [688, 808]], [[710, 770], [725, 862]]],
    'hut.shin': [[[710, 850], [738, 850], [738, 874], [724, 888], [716, 905], [709, 930], [709, 962], [686, 962], [686, 940], [704, 900], [710, 880]], [[725, 862], [699, 952]]],
    'hut.foot': [[[618, 984], [640, 956], [655, 951], [688, 941], [709, 941], [724, 960], [741, 970], [743, 988], [734, 985], [722, 974], [702, 970], [688, 979], [677, 993], [665, 1002], [656, 999], [657, 980], [668, 971], [645, 973], [631, 989]], [[699, 952], [640, 970]]],
  },
}
for (const [name, parts] of Object.entries(BEASTS)) SHEETS[name] = { picture: `${name}.webp`, scale: 0.9, quality: 0.8, parts }
SHEETS.treant.picture = 'dryad-treant.webp'
// Their faces are grey in the drawing, but not to be looked through
SHEETS.khemrath.faint = 98
// Whole things: apart keeps what belongs to their neighbours out
for (const [name, { scale, things, black, nested, picture = name }] of Object.entries(THINGS)) SHEETS[name] = { picture: `${picture}.webp`, black, nested, scale, quality: 0.8, apart: true, parts: Object.fromEntries(Object.entries(things).map(([thing, [l, t, r, b]]) => [thing, [[[l, t], [r, t], [r, b], [l, b]], [[(l + r) / 2, b], [(l + r) / 2, t]]]])) }
// It looks to the left, and is drawn on a canvas instead (see traced.js). The joint is what a
// piece turns around.
SHEETS.beast = {
  picture: 'glaive-beast.webp', scale: 0.75, quality: 0.8,
  parts: {
    'b.body': [[[135, 760], [185, 760], [235, 672], [264, 700], [285, 690], [335, 690], [355, 727], [420, 700], [430, 740], [540, 740], [560, 690], [600, 690], [685, 730], [700, 690], [760, 650], [780, 700], [880, 700], [930, 600], [1000, 640], [1080, 600], [1100, 530], [1130, 470], [1110, 400], [1070, 335], [990, 290], [905, 225], [710, 193], [572, 148], [420, 250], [270, 370], [135, 560]], [[700, 560], [300, 560]]],
    'b.jaw': [[[190, 765], [215, 792], [250, 745], [264, 705], [285, 685], [335, 688], [300, 760], [288, 800], [288, 862], [230, 852], [192, 800]], [[305, 690], [230, 800]]],
    'b.arm': [[[400, 610], [408, 660], [430, 715], [395, 735], [350, 790], [300, 870], [190, 890], [153, 990], [272, 990], [330, 947], [367, 885], [400, 840], [472, 927], [540, 880], [587, 827], [548, 765], [562, 700], [552, 660], [545, 590], [430, 580]], [[470, 640], [260, 930]]],
    'b.mid': [[[760, 600], [748, 650], [758, 702], [812, 712], [800, 740], [740, 800], [690, 788], [613, 880], [660, 895], [790, 892], [832, 805], [917, 712], [917, 658], [866, 650], [932, 572], [905, 520], [790, 530]], [[840, 600], [740, 860]]],
    'b.leg': [[[920, 560], [968, 632], [1070, 682], [1162, 770], [1177, 830], [1078, 870], [1083, 955], [1310, 965], [1322, 880], [1262, 800], [1212, 720], [1192, 630], [1150, 588], [1157, 626], [1112, 590], [1125, 582], [1062, 508], [1000, 470], [935, 490]], [[1020, 560], [1200, 900]]],
    'b.tail': [[[1062, 522], [1040, 470], [1062, 425], [1085, 378], [1240, 340], [1310, 300], [1335, 345], [1460, 290], [1460, 545], [1100, 545]], [[1085, 470], [1385, 330]]],
    'b.whip': [[[1290, 360], [1460, 360], [1460, 0], [1110, 0], [1090, 60], [1090, 160], [1135, 200], [1270, 170], [1330, 260]], [[1385, 330], [1130, 110]]],
    'b.glaive': [[[1190, 140], [1190, 0], [900, 0], [500, 20], [520, 62], [580, 108], [690, 152], [760, 178], [815, 192], [950, 222], [1060, 250], [1135, 202], [1155, 160]], [[1130, 110], [535, 45]]],
  },
}

const page = (sheet) => `<canvas id=c></canvas><pre id=o></pre><script>
const S=${JSON.stringify(sheet)}
const i=new Image();i.onload=()=>{
  const k=S.scale,W=i.naturalWidth,G=6
  const all=Object.entries(S.parts).map(([name,[poly,joints,more={}]])=>{
    const f=S.flip?(p)=>[W-p[0],p[1]]:(p)=>p
    poly=poly.map(f);joints=joints.map(f)
    // Of an arm only what lies before the joint, for the chest
    const caps=(more.shoulders??[]).map(({polygon,from,to,round})=>({poly:polygon.map(f),from:f(from),to:f(to),round}))
    const before=(c,p)=>(p[0]-c.from[0])*(c.to[0]-c.from[0])+(p[1]-c.from[1])*(c.to[1]-c.from[1])
    const disc=more.disc&&{at:f(more.disc[0]),r:more.disc[1]}
    const near=(c,p)=>Math.hypot(p[0]-c.from[0],p[1]-c.from[1])<2.6*c.round
    const every=[...poly,...(disc?[[-1,-1],[1,1]].map(([x,y])=>[disc.at[0]+x*disc.r,disc.at[1]+y*disc.r]):[]),...caps.flatMap(c=>c.poly.filter(p=>near(c,p)&&before(c,p)<Math.hypot(c.to[0]-c.from[0],c.to[1]-c.from[1])*40))]
    const xs=every.map(p=>p[0]),ys=every.map(p=>p[1])
    const x=Math.floor(Math.min(...xs))-3,y=Math.floor(Math.min(...ys))-3
    return {name,poly,joints,caps,round:more.round,bare:more.bare,disc,x,y,w:Math.ceil(Math.max(...xs))+3-x,h:Math.ceil(Math.max(...ys))+3-y}
  }).sort((a,b)=>b.h-a.h)
  // On shelves, the tallest first
  let [px,py,row,wide]=[0,0,0,2048]
  for(const p of all){const w=Math.ceil(p.w*k)+G,h=Math.ceil(p.h*k)+G;if(px+w>wide){px=0;py+=row;row=0}p.at=[px,py];px+=w;row=Math.max(row,h)}
  c.width=wide;c.height=py+row
  const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height)
  const t=document.createElement('canvas'),m=document.createElement('canvas')
  // Which drawing on the sheet every pixel belongs to, with a little around it
  let which=null
  if(S.apart){
    const H=i.naturalHeight;t.width=W;t.height=H;const f=t.getContext('2d');f.drawImage(i,0,0)
    const q=f.getImageData(0,0,W,H).data;let ink=new Uint8Array(W*H)
    for(let n=0;n<ink.length;n++)ink[n]=q[n*4]<(S.black?100:150)?1:0
    for(const s of [1,W]){const wider=ink.slice();for(let n=s;n<ink.length-s;n++)if(ink[n-s]||ink[n+s])wider[n]=1;ink=wider}
    which=new Int32Array(W*H);const boxes=[]
    for(let n=0;n<ink.length;n++){if(!ink[n]||which[n])continue
      const all=[n];which[n]=boxes.length+1
      for(let j=0;j<all.length;j++){const u=all[j]%W;for(const [v,ok] of [[all[j]-1,u>0],[all[j]+1,u<W-1],[all[j]-W,all[j]>=W],[all[j]+W,all[j]<W*(H-1)]])if(ok&&ink[v]&&!which[v]){which[v]=boxes.length+1;all.push(v)}}
      boxes.push(all)}
    for(const p of all){const [[l,u],,[r,d]]=p.poly;p.mine=new Set(boxes.flatMap((b,n)=>b.filter(v=>{const x=v%W,y=(v-x)/W;return x>=l-2&&x<=r+2&&y>=u-2&&y<=d+2}).length>b.length*.6?[n+1]:[]))}
    // What is in a smaller box is not in the large one around it as well
    if(S.nested)for(const p of all)for(const q of all)if(q.w*q.h<p.w*p.h)for(const n of q.mine)p.mine.delete(n)
  }
  for(const p of all){
    const w=Math.ceil(p.w*k),h=Math.ceil(p.h*k)
    t.width=m.width=w;t.height=m.height=h
    const a=t.getContext('2d'),b=m.getContext('2d')
    a.fillStyle='#fff';a.fillRect(0,0,w,h);a.imageSmoothingQuality='high'
    if(S.flip){a.setTransform(-k,0,0,k,(W-p.x)*k,-p.y*k)}else a.setTransform(k,0,0,k,-p.x*k,-p.y*k)
    a.drawImage(i,0,0)
    if(!p.bare)for(const q of S.ink??[]){a.fillStyle='#0d0d0d';a.beginPath();q.forEach(([x,y],n)=>a[n?'lineTo':'moveTo'](x,y));a.closePath();a.fill()}
    b.fillStyle='#fff';b.lineJoin='round';b.beginPath();p.poly.forEach(([x,y],n)=>b[n?'lineTo':'moveTo']((x-p.x)*k,(y-p.y)*k));b.closePath();b.fill()
    // Round where it meets the next one
    const e=b.getImageData(0,0,w,h)
    // Keeps what is past the joint, or round it, or the other way around. A hand that is raised above
    // the shoulder is far from it, and still belongs to the arm
    const within=(from,to,round,keep)=>{
      const q=b.getImageData(0,0,w,h),l=Math.hypot(to[0]-from[0],to[1]-from[1])
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/k+p.x-from[0],v=y/k+p.y-from[1],past=(u*(to[0]-from[0])+v*(to[1]-from[1]))/l
        const far=Math.hypot(u,v)-2.6*round
        const s=keep?Math.max(past+1,round-Math.hypot(u,v),far):Math.min(4-past,-far)
        q.data[(y*w+x)*4+3]*=Math.min(1,Math.max(0,s))}
      return q}
    if(p.round){const q=within(p.joints[0],p.joints[1],p.round,true);e.data.set(q.data)}
    for(const c of p.caps){
      b.clearRect(0,0,w,h);b.beginPath();c.poly.forEach(([x,y],n)=>b[n?'lineTo':'moveTo']((x-p.x)*k,(y-p.y)*k));b.closePath();b.fill()
      const q=within(c.from,c.to,c.round,false);for(let n=3;n<q.data.length;n+=4)e.data[n]=Math.max(e.data[n],q.data[n])}
    if(p.disc)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const n=(y*w+x)*4+3;e.data[n]=Math.max(e.data[n],255*Math.min(1,Math.max(0,(p.disc.r-Math.hypot(x/k+p.x-p.disc.at[0],y/k+p.y-p.disc.at[1]))/3)))}
    const d=a.getImageData(0,0,w,h)
    if(p.mine)for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!p.mine.has(which[Math.min(i.naturalHeight-1,Math.max(0,Math.round(y/k+p.y)))*W+Math.min(W-1,Math.max(0,Math.round(x/k+p.x)))]))e.data[(y*w+x)*4+3]=0
    for(let n=0;n<d.data.length;n+=4){
      const l=(d.data[n]+d.data[n+1]+d.data[n+2])/3
      let v=Math.min(1,Math.max(0,(218-l)/92))
      // The faint lines inside let a little light through
      const low=S.faint??34
      if(l>low&&l<118)v=Math.min(v,1-Math.min(.42,(l-low)/110))
      if(S.black)v=Math.min(1,Math.max(0,(118-l)/50))
      v*=e.data[n+3]/255
      d.data[n]=d.data[n+1]=d.data[n+2]=v*255;d.data[n+3]=255
    }
    a.setTransform(1,0,0,1,0,0);a.putImageData(d,0,0);g.drawImage(t,p.at[0],p.at[1])
  }
  const data={size:[c.width,c.height],scale:k,parts:Object.fromEntries(all.map(p=>[p.name,{at:p.at,box:[p.x,p.y,p.w,p.h],joints:p.joints}]))}
  o.textContent='START'+JSON.stringify({data,image:c.toDataURL('image/webp',S.quality??.9).split(',')[1]})+'END'
};i.src=${JSON.stringify(pathToFileURL(resolve('assets/silhouettes', sheet.picture)).href)}</script>`

const profile = mkdtempSync(join(tmpdir(), 'ink-cutouts-'))
const made = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {}
for (const [name, sheet] of Object.entries(SHEETS)) {
  if (process.argv[2] && !process.argv.slice(2).includes(name)) continue
  const file = join(profile, `${name}.html`)
  writeFileSync(file, page(sheet))
  const { stdout } = spawnSync(CHROME, ['--headless=new', '--allow-file-access-from-files', `--user-data-dir=${join(profile, name)}`, '--virtual-time-budget=20000', '--dump-dom', pathToFileURL(file).href], { encoding: 'utf8', maxBuffer: 1e9 })
  const found = /START(\{.*\})END/s.exec(stdout.slice(stdout.indexOf('<pre')))
  if (!found) throw new Error(`${name}: nothing came out`)
  const { data, image } = JSON.parse(found[1])
  writeFileSync(`public/ink/cutouts/${name}.webp`, Buffer.from(image, 'base64'))
  made[name] = data
  console.log(name, data.size.join(' x '), `${Object.keys(data.parts).length} parts`, `${Math.round((image.length * 0.75) / 1024)} KB`)
}
writeFileSync(OUT, `${JSON.stringify(made)}\n`)

// What sails over the map between the stops, small and black on nothing (see scenes/voyage.js)
// dense: mostly black, for the outline counts most at that size. Windows are filled in,
// and the light in the lines that part the houses and decks is dimmed to `lines`.
// What one can see through stays open. dim: what is no opening, although it is as light as one,
// in the pixels of the drawing.
const SMALL = {
  ship: { wide: 420 },
  leviathan: { wide: 1100, dense: { lines: 0.62, dim: [[[790, 600], [850, 540], [930, 585], [1000, 530], [1035, 490], [1080, 460], [1125, 465], [1075, 520], [1040, 560], [1012, 580], [1005, 635], [1215, 722], [1130, 735], [985, 662], [915, 672], [800, 625]]] } },
}
const small = ({ wide, dense }, src) => `<canvas id=c></canvas><pre id=o></pre><script>
const dense=${JSON.stringify(dense ?? null)}
const i=new Image();i.onload=()=>{
  const W=i.naturalWidth,H=i.naturalHeight
  const from=document.createElement('canvas');from.width=W;from.height=H
  const f=from.getContext('2d');f.drawImage(i,0,0)
  const d=f.getImageData(0,0,W,H)
  let a=new Float32Array(W*H)
  for(let n=0;n<a.length;n++){const l=(d.data[n*4]+d.data[n*4+1]+d.data[n*4+2])/3;a[n]=Math.min(1,Math.max(0,(215-l)/120))}
  if(dense){
    // Panes of glass and other small holes
    const seen=new Uint8Array(W*H)
    for(let n=0;n<a.length;n++){if(seen[n]||a[n]>.5)continue;const all=[n];seen[n]=1
      for(let q=0;q<all.length;q++){const p=all[q],x=p%W,y=(p-x)/W
        for(const [m,ok] of [[p-1,x>0],[p+1,x<W-1],[p-W,y>0],[p+W,y<H-1]])if(ok&&!seen[m]&&a[m]<=.5){seen[m]=1;all.push(m)}}
      if(all.length<260)for(const p of all)a[p]=1}
    // Grows (max) or shrinks (min) what is black by r pixels
    const move=(k,r,best)=>{for(const step of [1,W]){const to=new Float32Array(k.length);for(let n=0;n<k.length;n++){let v=k[n];for(let m=1;m<=r;m++){const b=n-m*step,c=n+m*step;if(b>=0)v=best(v,k[b]);if(c<k.length)v=best(v,k[c])}to[n]=v}k=to}return k}
    // Open: wider than a line, and what is right beside that
    const open=move(move(move(a,4,Math.max),4,Math.min),4,Math.min)
    const flat=document.createElement('canvas');flat.width=W;flat.height=H
    const t=flat.getContext('2d');t.fillStyle='#fff'
    for(const p of dense.dim){t.beginPath();p.forEach(([x,y],n)=>t[n?'lineTo':'moveTo'](x,y));t.fill()}
    const inside=t.getImageData(0,0,W,H).data
    a=a.map((v,n)=>inside[n*4+3]>128||open[n]>.5?1-(1-v)*dense.lines:v)
  }
  for(let n=0;n<a.length;n++){d.data[n*4]=17;d.data[n*4+1]=9;d.data[n*4+2]=5;d.data[n*4+3]=255*a[n]}
  f.putImageData(d,0,0)
  c.width=${wide};c.height=Math.round(${wide}*H/W)
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(from,0,0,c.width,c.height)
  o.textContent='START'+c.toDataURL('image/webp',.86).split(',')[1]+'END'
};i.src=${JSON.stringify(src)}</script>`
for (const [name, how] of Object.entries(SMALL)) {
  if (process.argv[2] && !process.argv.slice(2).includes(name)) continue
  const file = join(profile, `small-${name}.html`)
  writeFileSync(file, small(how, pathToFileURL(resolve('assets/silhouettes', `${name}.webp`)).href))
  const { stdout } = spawnSync(CHROME, ['--headless=new', '--allow-file-access-from-files', `--user-data-dir=${join(profile, `small-${name}`)}`, '--virtual-time-budget=20000', '--dump-dom', pathToFileURL(file).href], { encoding: 'utf8', maxBuffer: 1e9 })
  const found = /START([^<]*)END/.exec(stdout.slice(stdout.indexOf('<pre')))
  if (!found) throw new Error(`${name}: nothing came out`)
  writeFileSync(`public/ink/${name}.webp`, Buffer.from(found[1], 'base64'))
  console.log(`${name}, small`, `${Math.round((found[1].length * 0.75) / 1024)} KB`)
}
try { rmSync(profile, { recursive: true, force: true }) } catch { /* Chrome may hold on to it a little longer */ }
