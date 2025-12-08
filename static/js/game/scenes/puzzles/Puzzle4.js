/**
 * @class Puzzle4
 * @extends Phaser.Scene
 *
 * @summary
 * Passenger Manifest Inspection Puzzle.
 * Expanded to 3-column layout: Queue -> Comparison -> Database.
 * Visuals updated to match Puzzle 3/1 (Unified Dark Panel style).
 * - Implements PERSISTENCE: Data is saved when closing/reopening.
 */

// --- THEME CONFIGURATION ---
const THEME_P5 = {
    BACKGROUND: {
        DEFAULT: 0x0c0c10,
        CONTAINER: 0x171720,
        OVERLAY: 0x000000
    },
    ACCENTS: {
        PRIMARY: 0xFFB74D,
        SECONDARY: 0x5DADE2
    },
    STROKE: 0x000000,
    INTERNAL_HIGHLIGHT: 0x333340,
    TEXT: {
        TITLE: '#FFB74D',
        PRIMARY: '#FFFFFF',
        MUTED: '#888899',
        BLACK: '#000000'
    },
    BUTTON: {
        TEXT: { DEFAULT: '#FFFFFF', HOVER: '#FFFFFF' },
        SCALE_HOVER: 1.02,
        SCALE_DOWN: 0.98,
        BORDER: {
            WIDTH_DEFAULT: 2,
            WIDTH_HOVER: 2,
            WIDTH_DOWN: 1,
            COLOR_DEFAULT: 0xFFB74D,
            COLOR_HOVER: 0x5DADE2,
            COLOR_DOWN: 0xFFB74D
        },
        FILL: {
            DEFAULT: 0x171720,
            HOVER: 0x2A2A38,
            DOWN: 0xFFB74D,
            ALPHA_DEFAULT: 1,
            ALPHA_DOWN: 0.4
        },
        RADIUS: 10
    },
    FONT: 'Arial, Verdana, sans-serif',
    LOGIC: {
        SUCCESS: 0x00e600,
        SUCCESS_STR: '#00e600',
        DANGER: 0xff4444,
        DANGER_STR: '#ff4444'
    }
};

const DEFAULT_DATA = [
    { "first_name": "Lorin", "last_name": "Vandor", "age": 27, "gender": "Male", "fingerprint": "bf5894289ddba5d21a4316c1ed88011f2800c75941a4220fac882d09f3854985" },
    { "first_name": "Mira", "last_name": "Selvine", "age": 34, "gender": "Female", "fingerprint": "7d3cc3c0c5ae9f4c5a7c1d798f66fecc5676ebd015c34ea6aaf2a50b866c5dcb" },
    { "first_name": "Jalen", "last_name": "Trusett", "age": 22, "gender": "Male", "fingerprint": "056a8f9dfe5ca8c3a5fb5e649c317326930b65fa97433c84a091e67380d12945" },
    { "first_name": "Aria", "last_name": "Kelmor", "age": 19, "gender": "Female", "fingerprint": "07cdb9e34a40e9754ffef8e6b61c3fdce01f4bfa8557116b02f6a3055fddb3b5" },
    { "first_name": "Tavin", "last_name": "Rusk", "age": 41, "gender": "Male", "fingerprint": "7abbc3cbb8c029166693f11e949ddde7f3eaf3fd02cfd48a6f7d74f46b1cf08a" },
    { "first_name": "Serin", "last_name": "Amdall", "age": 28, "gender": "Female", "fingerprint": "88e9d8a8df45ea08df572efe331602e8a966dba26ab107aecf9a401aafe50047" },
    { "first_name": "Karrow", "last_name": "Ellin", "age": 36, "gender": "Male", "fingerprint": "fa92cd4843a4cee7b191944066fa50f5523aa2e09856e6effb9ebfe19d2f684e" },
    { "first_name": "Dessa", "last_name": "Correl", "age": 25, "gender": "Female", "fingerprint": "67d797035dd4dc64ce5647c67f84de3c3c1afdc89013793cc366ce4d44f05aad" },
    { "first_name": "Marek", "last_name": "Oster", "age": 50, "gender": "Male", "fingerprint": "3bb95bb7aa173c33a9cd984d38199d21acf9cc6779fef0ab4a2caed358ff6729" },
    { "first_name": "Vexa", "last_name": "Trell", "age": 31, "gender": "Female", "fingerprint": "3d9c10c1ab1809506f9a7cbee270c8f6dbb4de0a02f31b06803ce1daede21d95" },
    { "first_name": "Hylan", "last_name": "Remor", "age": 24, "gender": "Male", "fingerprint": "aca259983cf4eb2b57b1073880b274c6d18831c2885a519a23f59b5d3a5bf562" },
    { "first_name": "Noelle", "last_name": "Fayden", "age": 39, "gender": "Female", "fingerprint": "66a6fa008f7d176a87f987d27e73e17ae6cb458a2cb5a7df8636a8844d85af7e" },
    { "first_name": "Rogan", "last_name": "Yaster", "age": 45, "gender": "Male", "fingerprint": "72381159d196e5e778d9d3f04bd0afc987a14f017193315d0009c99bd2792780" },
    { "first_name": "Sera", "last_name": "Jenthor", "age": 29, "gender": "Female", "fingerprint": "79e5f032c435a765ac90235e1419e4596bd369652a48271fb26c1de2d42bc715" },
    { "first_name": "Kelvin", "last_name": "Torvek", "age": 33, "gender": "Male", "fingerprint": "7acac87cb7a373a4e28a3d6696a89848466129779c1cccb77d073ffd1ce6b018" },
    { "first_name": "Alina", "last_name": "Verlo", "age": 21, "gender": "Female", "fingerprint": "c82f2c7055cc17170635a3daebec2fe4e34bfe29f90dae3b636daf8c0041a638" },
    { "first_name": "Trevin", "last_name": "Halmer", "age": 47, "gender": "Male", "fingerprint": "2cb0ae2db983dc005a6366479fecb97beefbc850c96ceb65d261042413cbfc51" },
    { "first_name": "Nyra", "last_name": "Seltin", "age": 23, "gender": "Female", "fingerprint": "8019847753cfbfef64da839099ab9b36d40d2db9d4cc5949bf5ee0ae5f71934d" },
    { "first_name": "Orrin", "last_name": "Kevar", "age": 42, "gender": "Male", "fingerprint": "93faf6a7469defa4ad7ee044b0c2aee9607b59dbc82f94f36b53738c20c33cd1" },
    { "first_name": "Jessa", "last_name": "Tharo", "age": 27, "gender": "Female", "fingerprint": "5fc8046d4747ff9e0428360b68cdbc5a1248e96735daea4a2c8d78c194ef605e" },
    { "first_name": "Finlo", "last_name": "Ravenn", "age": 38, "gender": "Male", "fingerprint": "c06f248036e2bd41a49c6fa46534cba576a9fa3576547536c3df651c2dcf2492" },
    { "first_name": "Callie", "last_name": "Merin", "age": 32, "gender": "Female", "fingerprint": "3bf592818f7786373c4b4f884431dbb634a81ef99868ff140280b0262da59bc4" },
    { "first_name": "Rylan", "last_name": "Teros", "age": 30, "gender": "Male", "fingerprint": "90ea48ad8f1826efebcd98f11cfb738c1ea7bc415a9c9389268f5108d6df66b3" },
    { "first_name": "Elara", "last_name": "Sivell", "age": 40, "gender": "Female", "fingerprint": "b3bc6dd89359f368e65d4ec2d1c497bed487ee55e44c5d44f5db00edbdcd0f09" },
    { "first_name": "Darin", "last_name": "Korsett", "age": 26, "gender": "Male", "fingerprint": "9999bc4f09b466f349dd4f29968f5fe33c56210b64b8d5cc4b2c53de956151d9" },
    { "first_name": "Zana", "last_name": "Evrin", "age": 20, "gender": "Female", "fingerprint": "3d2b07530381a50d984318f834530350b622c3c5620505f281555cd35f7da2d3" },
    { "first_name": "Torven", "last_name": "Grell", "age": 55, "gender": "Male", "fingerprint": "4235e73b6f58aba7fcdadd42e95e8bcf684b6fcabd0ba1b9c475bc38102ba303" },
    { "first_name": "Kira", "last_name": "Valon", "age": 37, "gender": "Female", "fingerprint": "24ae17d38103edce74b0ff7c1d43c6e4466a2cb9081ada2c597d4f9554166200" },
    { "first_name": "Loras", "last_name": "Benwick", "age": 28, "gender": "Male", "fingerprint": "af13ecfdd5b5b8d8bee7be32d88a7301b61c991d2a9732b59365da7da8ffc4a9" },
    { "first_name": "Miri", "last_name": "Sundrel", "age": 33, "gender": "Female", "fingerprint": "598215b5a6665f4983df4cb33a5cd5f9549884dfca2a28094fb0c0c27fac2422" },
    { "first_name": "Eldon", "last_name": "Fravik", "age": 43, "gender": "Male", "fingerprint": "d7308e17df44506e82dc109f971a1bdadc085a3561a5733926949116cfca387d" },
    { "first_name": "Nyla", "last_name": "Havren", "age": 24, "gender": "Female", "fingerprint": "c455d064bb6c9e0a076d77b08222649b024c3faa8f7cf20948112e88682dfe48" },
    { "first_name": "Jarrek", "last_name": "Dallen", "age": 52, "gender": "Male", "fingerprint": "48a28ac468873d7d9fbbebf1697039442a10d9d1dfa6c2ff4ae5dcdd6a119ac1" },
    { "first_name": "Tess", "last_name": "Morvin", "age": 31, "gender": "Female", "fingerprint": "737700226ead85e19dc4ebe57623cea3a888d4755ed4a340ca03738d7fa381e0" },
    { "first_name": "Coren", "last_name": "Ryst", "age": 46, "gender": "Male", "fingerprint": "d1b954786481facf0bdd2ff6bb4584a921d5dc5d0b9f409c1e6300953d059ec7" },
    { "first_name": "Faye", "last_name": "Lenton", "age": 22, "gender": "Female", "fingerprint": "eacada3979ae76c0aafd8720e5fade7b1e746b633880aa9c8fefe908492f1f91" },
    { "first_name": "Harnik", "last_name": "Selcor", "age": 35, "gender": "Male", "fingerprint": "a4c11f00db6a62e997d2bcb8f362423499baffe02db0e1ed4e2b0ff5ba0e4963" },
    { "first_name": "Vela", "last_name": "Orsen", "age": 39, "gender": "Female", "fingerprint": "22aaba0ec419e5f9ad02b8e38ebe7090f1c5be895216e99735c0fd81b59bcd3a" },
    { "first_name": "Rhett", "last_name": "Caldon", "age": 48, "gender": "Male", "fingerprint": "ae1c8bc77d25ed90574aaa863e40dafa8a13c0653a970ec258bdd1bc86f720f9" },
    { "first_name": "Jori", "last_name": "Tavren", "age": 25, "gender": "Female", "fingerprint": "9ede7b1a61c86c8c94c801207746982c65c9b1314497e453ef3d98daf447e363" },
    { "first_name": "Kelro", "last_name": "Fenwick", "age": 44, "gender": "Male", "fingerprint": "aabb751f9e4a06f2377719a08f8f3f4351f4b57f85e040ad6eba6221e137e277" },
    { "first_name": "Amira", "last_name": "Sallen", "age": 26, "gender": "Female", "fingerprint": "75bcde666676428d22aab6f68191ab7aa9fe62b79c979bedb0b65b99b24bcae7" },
    { "first_name": "Davor", "last_name": "Meklin", "age": 29, "gender": "Male", "fingerprint": "3b4678e43cb72cca02f9f2f86894b2fb0e075cbceab71a8c437846c8e01dc713" },
    { "first_name": "Lyra", "last_name": "Kelson", "age": 23, "gender": "Female", "fingerprint": "4a178bb4e4113af2d4cf12a3c44019180302c33b772ad7fe60019cec2d079a72" },
    { "first_name": "Halen", "last_name": "Brosk", "age": 51, "gender": "Male", "fingerprint": "6f40a03e6cc083833794dda2ea236c5b3153cb60eb2d9a90360e01d8e14f2d27" },
    { "first_name": "Sora", "last_name": "Vennor", "age": 30, "gender": "Female", "fingerprint": "9fddfe3399085010addd873c23e814862e27196424554ade2ccb9cd2eded571b" },
    { "first_name": "Jarik", "last_name": "Relmon", "age": 37, "gender": "Male", "fingerprint": "19798dae4550a6394778aa64927c989f684a80244fd76e98d28cbae1cb763786" },
    { "first_name": "Mella", "last_name": "Triven", "age": 19, "gender": "Female", "fingerprint": "f58b2ff8305f51cd2f6ff830aa0a22fbf2a9ae2c21533f9fa1d70c617f7bcaa7" },
    { "first_name": "Oden", "last_name": "Weslor", "age": 56, "gender": "Male", "fingerprint": "a6e1aa16ac27dd3d0353b6e6bfe7d6dd3b6832a382b79f05e83d17c572d248c3" },
    { "first_name": "Nara", "last_name": "Elveth", "age": 33, "gender": "Female", "fingerprint": "f0b2a5102ebb1b0bc9af70518550e2c7c8ac1914ec7e150613064685e37c2f2d" },
    { "first_name": "Trayn", "last_name": "Fellor", "age": 49, "gender": "Male", "fingerprint": "2aacc04928ebc184fb75d5a1daa2dbcdcd1a89aabb4a24712b5fa3474ba055c6" },
    { "first_name": "Kyra", "last_name": "Solvin", "age": 34, "gender": "Female", "fingerprint": "b0939014f6dd96feaef973a8685d835020388ab5ec0daabccd63feccfb93f545" },
    { "first_name": "Varek", "last_name": "Teller", "age": 28, "gender": "Male", "fingerprint": "9d60535b1227eff5a91334bda2beb2c3e83e5285b07224398a195277bc024ae4" },
    { "first_name": "Ilyra", "last_name": "Orren", "age": 40, "gender": "Female", "fingerprint": "176c332f4a31acb8a102447aae665bb0c13c3e3f7cb1382f869241ab0a7dbda3" },
    { "first_name": "Durin", "last_name": "Kestal", "age": 32, "gender": "Male", "fingerprint": "1c67de7518360c1b497362d4aded1e9d3064da54b526bd7735ade8748644a44b" },
    { "first_name": "Faela", "last_name": "Rimer", "age": 27, "gender": "Female", "fingerprint": "f700029c48031c1afe06be22699bd2e865cbc091defebbdf77d8a760c0f2c162" },
    { "first_name": "Garron", "last_name": "Vestor", "age": 46, "gender": "Male", "fingerprint": "b0ac4f1cd060562048d95ad8fe8fd95513006e77096064f25c745494988a5013" },
    { "first_name": "Selia", "last_name": "Mirden", "age": 21, "gender": "Female", "fingerprint": "372fd93ecbe56ad0051e736690e5aac6f45563665c7160fee98a28625465764a" },
    { "first_name": "Torin", "last_name": "Heller", "age": 38, "gender": "Male", "fingerprint": "054fb61a74ed4470bf1e8d00a4e7550ff207aea86808b168817238b8369f2b7a" },
    { "first_name": "Arlen", "last_name": "Yevor", "age": 24, "gender": "Female", "fingerprint": "23d456b58d0dd0fb3a00d08d8073b2f4d82274bd568277b0fba626f917d29670" },
    { "first_name": "Reddic", "last_name": "Folmar", "age": 50, "gender": "Male", "fingerprint": "3d5ad98a7876b13552c992e830c6848c28ef20a50ff84c3153c8f01af2a95ea3" },
    { "first_name": "Jenara", "last_name": "Veklin", "age": 31, "gender": "Female", "fingerprint": "da704e39dcbfa0b664e46586fa203b0856b28464a43c46c5a2f341f5d9ab0830" },
    { "first_name": "Bren", "last_name": "Ossin", "age": 44, "gender": "Male", "fingerprint": "be9a712092bed48fbd36705b7f2efe62cd88f2efb6d58193e38b42f18a9750cf" },
    { "first_name": "Elin", "last_name": "Karvos", "age": 23, "gender": "Female", "fingerprint": "b55dad6722564db13587e30360b2195ff7a25db14601aa64bb04ed3778abc968" },
    { "first_name": "Malric", "last_name": "Tronn", "age": 36, "gender": "Male", "fingerprint": "92ed6e2651dfd225872de57cd19f7aeda86dbba6fcdf362da9acebf40bbdf88f" },
    { "first_name": "Lira", "last_name": "Sandell", "age": 28, "gender": "Female", "fingerprint": "9094864535144e0e22e8a91d3febfe3dcafbc78657afc76b12aac321e8a64a00" },
    { "first_name": "Sorren", "last_name": "Havik", "age": 57, "gender": "Male", "fingerprint": "a27a59a8d29066c1d606a876dc3fe8ada9049a3788c761a6629110512b011970" },
    { "first_name": "Talia", "last_name": "Rellis", "age": 39, "gender": "Female", "fingerprint": "f5cfd22df9fe34275a8bc4d082a45f4695b9c014cd45e5cba24e3c19ca1bbc15" },
    { "first_name": "Jorven", "last_name": "Mavren", "age": 41, "gender": "Male", "fingerprint": "762b6bb1f35914fe77be012a33d956f9dde584bb239cd1394e022d93b3a30f77" },
    { "first_name": "Serel", "last_name": "Davin", "age": 22, "gender": "Female", "fingerprint": "43098e5efc44afaee0adac58f5da0cba51263b56697ea9a870d2e156ab2a4dec" },
    { "first_name": "Rorik", "last_name": "Kelvar", "age": 30, "gender": "Male", "fingerprint": "82b2cee8c9f573a77f835245442ad931367afb6db52b0ddb5101e904aaf23b27" },
    { "first_name": "Maya", "last_name": "Fellin", "age": 26, "gender": "Female", "fingerprint": "6542967c0397341096dbec923e97768d79d2b3ec44c161951ae2ccf151dec3df" },
    { "first_name": "Damon", "last_name": "Brask", "age": 48, "gender": "Male", "fingerprint": "5031fbbddd65c0344c04bcc84dd3a4708711555e2e23802d080653eb2f8e47b9" },
    { "first_name": "Ilena", "last_name": "Verin", "age": 35, "gender": "Female", "fingerprint": "2ca52b2ddd05a52b85eb454234f736ed446a4fdd43acbe6b0b95a3aacd286a5e" },
    { "first_name": "Gavin", "last_name": "Tornell", "age": 29, "gender": "Male", "fingerprint": "ad7cea2bb499576d0d1e95b66df482d7ddaac28ad81a332647eedf4df89000a4" },
    { "first_name": "Sarae", "last_name": "Benlor", "age": 24, "gender": "Female", "fingerprint": "1282952e73d8035b878f3e487f91e30685cc3aee1396b841bae6308412aa23e1" },
    { "first_name": "Corvin", "last_name": "Mellor", "age": 54, "gender": "Male", "fingerprint": "1d0295114b1e0340c91c6aa89ff4e8d6adb3eaab6f9c10426515f4320f90804f" },
    { "first_name": "Vena", "last_name": "Solvar", "age": 33, "gender": "Female", "fingerprint": "5db1cee7a4cc5754d3d4f026e8d1b4235c8c3c6ffa0f259e4c8fd3909cadb163" },
    { "first_name": "Kerran", "last_name": "Delsor", "age": 27, "gender": "Male", "fingerprint": "8303948cf296923c568f363ab2eac07133a7659ee6119869f3527a6b34db389d" },
    { "first_name": "Nira", "last_name": "Stavel", "age": 31, "gender": "Female", "fingerprint": "214a10d88380ac36549db295832b6de749b75ad8c3698241706c9c20daa25087" },
    { "first_name": "Thalen", "last_name": "Verrick", "age": 28, "gender": "Male", "fingerprint": "c47df31eeb29c8cd976e0d991f9597f6d58e525c28db22c7cfa74b6eaeabf8de" },
    { "first_name": "Rina", "last_name": "Meldora", "age": 22, "gender": "Female", "fingerprint": "b8d005bcf3af696522b16bd28831b474e86936d700357f6e5ba3fc12abbc8acd" },
    { "first_name": "Jorik", "last_name": "Stanner", "age": 46, "gender": "Male", "fingerprint": "489c4423285f4ca70680a322180b2566df48c99d3c988c69cf12766a8c25fd8f" },
    { "first_name": "Eluna", "last_name": "Trevale", "age": 33, "gender": "Female", "fingerprint": "2dd11ad208d9db5e7d9093395543a932c2c5fb35538681a25b2a2e6ebe83b0f6" },
    { "first_name": "Varro", "last_name": "Kenvar", "age": 51, "gender": "Male", "fingerprint": "1d4e66225470897438afe1d73a677411373dd1a3cc8f18a09400243105b67ba0" },
    { "first_name": "Syla", "last_name": "Renmis", "age": 19, "gender": "Female", "fingerprint": "341f2da785c86ac67c0eb464355b161021d1465d619d1d697c03d6ec76e38658" },
    { "first_name": "Harrin", "last_name": "Bellthor", "age": 37, "gender": "Male", "fingerprint": "5691b9ab4dd0e52ef6e1dad173f4230abd9704a727428a6e9f6a4c05cc720c8e" },
    { "first_name": "Melesa", "last_name": "Dovren", "age": 26, "gender": "Female", "fingerprint": "662727e501bb2a36ddeddccd07c7ec9d191a00f65d4b4d3b9dadf698fd1e9eb0" },
    { "first_name": "Toran", "last_name": "Velkor", "age": 44, "gender": "Male", "fingerprint": "46c6a2b0d2b1efd1f6ea80dc7e1212c180270908107176799ae23fb26c07fc5a" },
    { "first_name": "Ylena", "last_name": "Sorrin", "age": 32, "gender": "Female", "fingerprint": "ebbec4683d23a03e8ccf679f05805e69e1cbd3fe4b6c91d7ade780e3bcfafd94" },
    { "first_name": "Garren", "last_name": "Molvik", "age": 29, "gender": "Male", "fingerprint": "5c0c85c78a726e53382a45835572d630baef89f6425cd22c1008f6e6128b48fb" },
    { "first_name": "Pela", "last_name": "Jorven", "age": 20, "gender": "Female", "fingerprint": "301356737d0519e8413d3370f41627cc96d4ee6c4d4e08293aea4a70c3e1ffbe" },
    { "first_name": "Darik", "last_name": "Fenlor", "age": 53, "gender": "Male", "fingerprint": "8e19fcfa608a24df83645fd185be99debf94165a9abbb369c2ed9c05b7abe328" },
    { "first_name": "Selma", "last_name": "Harrel", "age": 41, "gender": "Female", "fingerprint": "f68ec66497b5adc3904ba1fc64f981d1b92f201422a1d85af4b0b5ac7a617e62" },
    { "first_name": "Kellor", "last_name": "Vassel", "age": 34, "gender": "Male", "fingerprint": "ba7925dbc0103912ac88fab608c115ec10c61e4388596ad580528ee7dadaeb79" },
    { "first_name": "Eriya", "last_name": "Soltren", "age": 23, "gender": "Female", "fingerprint": "ca77be2ed2bbb0ead4d5aba15093555390e0bda01df76ad32384eadb42143cfc" },
    { "first_name": "Navik", "last_name": "Ulsten", "age": 36, "gender": "Male", "fingerprint": "2f553e48540c46315f6568aad02fe97f98fb1d72a7973658fc9b897586b20e7d" },
    { "first_name": "Tessara", "last_name": "Mivon", "age": 28, "gender": "Female", "fingerprint": "c798e1d559944ee7ca2e176f293ad21eeec4060ce7832e7d1f5403001f427fa4" },
    { "first_name": "Holver", "last_name": "Rendak", "age": 49, "gender": "Male", "fingerprint": "e8b121e6e4f0c87662782db555a3f070f13c16d3537e12192929b3a3890864f4" },
    { "first_name": "Yara", "last_name": "Kelmin", "age": 25, "gender": "Female", "fingerprint": "e0f3f0431cc4162d8b8e183bfbc3c44b49998d2b3735817abd8319cd5f1a4464" }
];

class Puzzle4 extends Phaser.Scene {
    static SESSION_DATA = null;

    constructor() {
        super('Puzzle4');

        this.panelWidth = 1100;
        this.panelHeight = 720;

        this.headerHeight = 70;
        this.footerHeight = 70;

        this.leftListItems = [];
        this.rightListItems = [];
        this.currentPassenger = null;
        this.currentRecord = null;

        this.scrollLeftY = 0;
        this.scrollRightY = 0;
        this.contentHeight = 0;

        this.pausedScenes = [];
        this.bgGraphics = null;

        this.passengers = [];
        this.database = [];
    }

    create() {
        this.leftListItems = [];
        this.rightListItems = [];
        this.passengers = [];
        this.database = [];
        this.currentPassenger = null;
        this.currentRecord = null;
        this.scrollLeftY = 0;
        this.scrollRightY = 0;

        this.scene.manager.getScenes(false).forEach(s => {
            if (s.scene.key !== this.scene.key && s.scene.isActive()) {
                s.scene.pause();
                this.pausedScenes.push(s.scene.key);
            }
        });

        this.input.keyboard.enabled = true;
        this.input.topOnly = true;

        this.updatePanelBounds();
        this.createBackground();
        this.createUI();

        this.generateData();
        this.createLeftPanel();
        this.createRightPanel();
        this.createCenterPanel();

        this.scale.on('resize', (gameSize) => {
            this.cameras.main.setViewport(0, 0, gameSize.width, gameSize.height);
            this.updatePanelBounds();
            this.rebuildBackground(gameSize.width, gameSize.height);
            this.repositionUI();
            this.createBackground();
        });

        this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
            const relX = pointer.x - this.panelX;
            if (relX > 0 && relX < 280) {
                this.scrollList('left', deltaY * 0.5);
            }
            if (relX > this.panelWidth - 280 && relX < this.panelWidth) {
                this.scrollList('right', deltaY * 0.5);
            }
        });

        if (this.passengers.length > 0) {
            this.selectPassenger(this.passengers[0], 0);
        }
    }

    handleClose() {
        if (this.pausedScenes.length > 0) {
            this.pausedScenes.forEach(key => {
                this.scene.resume(key);
            });
        }
        this.scene.stop();
    }

    updatePanelBounds() {
        this.panelX = (this.scale.width - this.panelWidth) / 2;
        this.panelY = (this.scale.height - this.panelHeight) / 2;
    }

    generateData() {
        if (Puzzle4.SESSION_DATA) {
            this.passengers = Puzzle4.SESSION_DATA.passengers;
            this.database = Puzzle4.SESSION_DATA.database;
            return;
        }

        const rawData = (window.RAW_PASSENGER_DATA && window.RAW_PASSENGER_DATA.length > 0)
            ? window.RAW_PASSENGER_DATA
            : DEFAULT_DATA;

        const shuffled = [...rawData].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 20);

        this.passengers = selected.map((p, i) => ({
            name: `${p.first_name.toUpperCase()} ${p.last_name.toUpperCase()}`,
            fingerprint: p.fingerprint,
            flight: "PH-742",
            gate: "A4",
            time: "14:30",
            origin: "LAX",
            dest: "FHL",
            seat: `${Math.floor(i / 6) + 1}${String.fromCharCode(65 + (i % 6))}`,
            id: `PAX-${1000 + i}`,
            isFlagged: false
        }));

        const mismatchIndices = new Set();
        while(mismatchIndices.size < 5) {
            mismatchIndices.add(Math.floor(Math.random() * 20));
        }

        this.database = this.passengers.map((p, i) => {
            const rec = { ...p };
            if (mismatchIndices.has(i)) {
                let fakeEntry;
                do {
                    fakeEntry = rawData[Math.floor(Math.random() * rawData.length)];
                } while(fakeEntry.fingerprint === p.fingerprint);

                rec.name = `${fakeEntry.first_name.toUpperCase()} ${fakeEntry.last_name.toUpperCase()}`;
            }
            return rec;
        });

        Puzzle4.SESSION_DATA = {
            passengers: this.passengers,
            database: this.database
        };
    }

    createBackground() {
        this.bgGraphics = this.add.graphics();
        this.rebuildBackground(this.scale.width, this.scale.height);

        if(this.grid) this.grid.destroy();
        this.grid = this.add.grid(
            this.scale.width / 2, this.scale.height / 2,
            this.panelWidth, this.panelHeight,
            40, 40, THEME_P5.BACKGROUND.DEFAULT, 0, THEME_P5.INTERNAL_HIGHLIGHT, 0.08
        );
    }

    rebuildBackground(w, h) {
        if (this.bgGraphics) {
            this.bgGraphics.clear();

            this.bgGraphics.fillStyle(THEME_P5.BACKGROUND.OVERLAY, 0.5);
            this.bgGraphics.fillRect(0, 0, w, h);
            this.bgGraphics.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);

            const r = 16;
            this.bgGraphics.fillStyle(THEME_P5.BACKGROUND.DEFAULT, 1);
            this.bgGraphics.fillRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.lineStyle(2, THEME_P5.ACCENTS.PRIMARY, 1);
            this.bgGraphics.strokeRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);
        }
    }

    createUI() {
        this.headerText = this.add.text(
            this.panelX + 30,
            this.panelY + 25,
            "IDENTITY VERIFICATION:\nMatch incoming passengers with database records via fingerprint.",
            {
                fontFamily: THEME_P5.FONT,
                fontSize: '16px',
                color: THEME_P5.TEXT.MUTED,
                lineSpacing: 6
            }
        ).setOrigin(0, 0);

        this.footerContainer = this.add.container(0, 0);
        this.footerDivider = this.add.rectangle(0, 0, this.panelWidth, 1, THEME_P5.INTERNAL_HIGHLIGHT).setOrigin(0.5);

        const btnY = this.footerHeight / 2;
        this.btnFlag = this.createButton("FLAG MISMATCH", 0, btnY, () => {
             this.toggleFlag();
        }, THEME_P5.LOGIC.DANGER);

        this.btnFlagText = this.btnFlag.list[1];

        this.btnClose = this.createButton("CLOSE", 0, btnY, () => this.handleClose());

        this.footerContainer.add([this.footerDivider, this.btnFlag, this.btnClose]);
        this.repositionUI();
    }

    repositionUI() {
        if(this.headerText) this.headerText.setPosition(this.panelX + 30, this.panelY + 25);

        const cx = this.scale.width / 2;
        const footerY = this.panelY + this.panelHeight - this.footerHeight;
        this.footerContainer.setPosition(cx, footerY);

        const spacing = 120;
        this.btnFlag.x = -spacing;
        this.btnClose.x = spacing;
    }

    createButton(label, x, y, callback, overrideColor = null) {
        const btn = this.add.container(x, y);
        const w = 160;
        const h = 40;
        const r = 10;

        const bg = this.add.graphics();

        const drawBtn = (mode) => {
            bg.clear();
            let fillColor, lineColor;
            const borderCol = overrideColor || THEME_P5.BUTTON.BORDER.COLOR_DEFAULT;

            if (mode === 'hover') {
                fillColor = THEME_P5.BUTTON.FILL.HOVER;
                lineColor = overrideColor || THEME_P5.BUTTON.BORDER.COLOR_HOVER;
            } else if (mode === 'down') {
                fillColor = THEME_P5.BUTTON.FILL.DOWN;
                lineColor = overrideColor || THEME_P5.BUTTON.BORDER.COLOR_DOWN;
            } else {
                fillColor = THEME_P5.BUTTON.FILL.DEFAULT;
                lineColor = borderCol;
            }

            bg.fillStyle(fillColor, 1);
            bg.lineStyle(2, lineColor);
            bg.strokeRoundedRect(-w/2, -h/2, w, h, r);
            bg.fillRoundedRect(-w/2, -h/2, w, h, r);
        };

        drawBtn('default');

        const text = this.add.text(0, 0, label, {
            fontFamily: THEME_P5.FONT,
            fontSize: '14px',
            fontStyle: 'bold',
            color: THEME_P5.BUTTON.TEXT.DEFAULT
        }).setOrigin(0.5);

        btn.add([bg, text]);
        btn.setSize(w, h);
        btn.setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => { drawBtn('hover'); });
        btn.on('pointerout', () => { drawBtn('default'); });
        btn.on('pointerdown', () => { drawBtn('down'); callback(); });
        btn.on('pointerup', () => { drawBtn('hover'); });

        return btn;
    }

    createLeftPanel() {
        const label = this.add.text(this.panelX + 30, this.panelY + 85, "INCOMING QUEUE", {
            fontFamily: THEME_P5.FONT, fontSize: '12px', color: THEME_P5.TEXT.MUTED, fontStyle: 'bold'
        });

        this.leftContainer = this.add.container(this.panelX + 30, this.panelY + 110);

        let yPos = 0;
        this.passengers.forEach((p, index) => {
            const item = this.createListItem(p, index, 'left');
            item.y = yPos;
            this.leftListItems.push({ container: item, bg: item.getData('bg'), dot: item.getData('dot'), data: p });
            this.leftContainer.add(item);
            yPos += 65;
        });

        this.contentHeight = yPos;

        this.leftMask = this.make.graphics();
        this.leftMask.fillStyle(0xffffff);
        this.leftMask.fillRect(this.panelX + 30, this.panelY + 110, 250, this.panelHeight - 200);
        this.leftContainer.setMask(this.leftMask.createGeometryMask());
    }

    createRightPanel() {
        const xOffset = this.panelWidth - 270;

        const label = this.add.text(this.panelX + xOffset, this.panelY + 85, "DATABASE RECORDS", {
            fontFamily: THEME_P5.FONT, fontSize: '12px', color: THEME_P5.TEXT.MUTED, fontStyle: 'bold'
        });

        this.rightContainer = this.add.container(this.panelX + xOffset, this.panelY + 110);

        let yPos = 0;
        this.database.forEach((p, index) => {
            const item = this.createListItem(p, index, 'right');
            item.y = yPos;
            this.rightListItems.push({ container: item, bg: item.getData('bg'), data: p });
            this.rightContainer.add(item);
            yPos += 65;
        });

        this.rightMask = this.make.graphics();
        this.rightMask.fillStyle(0xffffff);
        this.rightMask.fillRect(this.panelX + xOffset, this.panelY + 110, 250, this.panelHeight - 200);
        this.rightContainer.setMask(this.rightMask.createGeometryMask());
    }

    createListItem(p, index, side) {
        const w = 240;
        const h = 55;
        const container = this.add.container(0, 0);

        const bg = this.add.graphics();
        bg.fillStyle(THEME_P5.BACKGROUND.CONTAINER, 1);
        bg.lineStyle(1, THEME_P5.INTERNAL_HIGHLIGHT);
        bg.strokeRoundedRect(0, 0, w, h, 4);
        bg.fillRoundedRect(0, 0, w, h, 4);

        const nameStr = p.name;
        const subStr = `ID: ${p.id || 'DB-REC'}`;

        const name = this.add.text(10, 10, nameStr, {
            fontFamily: THEME_P5.FONT, fontSize: '14px', fontStyle: 'bold', color: THEME_P5.TEXT.PRIMARY
        });
        const sub = this.add.text(10, 30, subStr, {
            fontFamily: THEME_P5.FONT, fontSize: '11px', color: THEME_P5.TEXT.MUTED
        });

        let dot = null;
        if (side === 'left') {
            dot = this.add.graphics();
            dot.fillStyle(THEME_P5.LOGIC.DANGER, 1);
            dot.fillCircle(w - 20, h / 2, 6);
            dot.visible = false;
            container.add(dot);
        }

        container.add([bg, name, sub]);
        container.setData('bg', bg);
        container.setData('dot', dot);

        container.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);

        container.on('pointerdown', () => {
            if (side === 'left') {
                this.selectPassenger(p, index);
            }
        });

        return container;
    }

    scrollList(side, delta) {
        const visibleH = this.panelHeight - 200;
        const minScroll = Math.min(0, -(this.contentHeight - visibleH));

        if (side === 'left') {
            this.scrollLeftY -= delta;
            this.scrollLeftY = Phaser.Math.Clamp(this.scrollLeftY, minScroll, 0);
            this.leftContainer.y = (this.panelY + 110) + this.scrollLeftY;
        } else {
            this.scrollRightY -= delta;
            this.scrollRightY = Phaser.Math.Clamp(this.scrollRightY, minScroll, 0);
            this.rightContainer.y = (this.panelY + 110) + this.scrollRightY;
        }
    }

    createCenterPanel() {
        const centerX = this.panelX + this.panelWidth / 2;
        const topY = this.panelY + 110;
        this.centerLabel1 = this.add.text(centerX, topY - 25, "SCAN RESULT", {
             fontFamily: THEME_P5.FONT, fontSize: '12px', color: THEME_P5.ACCENTS.SECONDARY, fontStyle: 'bold'
        }).setOrigin(0.5);

        this.cardIncoming = this.createDetailCard(centerX, topY, "INCOMING");
        const midY = topY + 280;
        this.centerLabel2 = this.add.text(centerX, midY - 25, "MATCHED RECORD", {
             fontFamily: THEME_P5.FONT, fontSize: '12px', color: THEME_P5.ACCENTS.PRIMARY, fontStyle: 'bold'
        }).setOrigin(0.5);

        this.cardDatabase = this.createDetailCard(centerX, midY, "DATABASE");

        this.connector = this.add.graphics();
    }

    createDetailCard(x, y, type) {
        const w = 420;
        const h = 240;
        const container = this.add.container(x, y + h/2);

        const headerColor = THEME_P5.ACCENTS.PRIMARY;
        const bodyColor = 0x111115;
        const strokeColor = THEME_P5.ACCENTS.SECONDARY;

        const bg = this.add.graphics();
        bg.fillStyle(bodyColor, 1);
        bg.lineStyle(2, strokeColor);
        bg.fillRoundedRect(-w/2, -h/2, w, h, 16);
        bg.strokeRoundedRect(-w/2, -h/2, w, h, 16);

        const headerBg = this.add.graphics();
        headerBg.fillStyle(headerColor, 1);
        headerBg.fillRoundedRect(-w/2, -h/2, w, 60, { tl: 16, tr: 16, bl: 0, br: 0 });

        const lines = this.add.graphics();
        lines.lineStyle(1, THEME_P5.ACCENTS.SECONDARY, 0.5);
        lines.lineBetween(-w/2, -h/2 + 120, w/2, -h/2 + 120);
        lines.lineBetween(-w/2, -h/2 + 180, w/2, -h/2 + 180);

        const lblHeader = this.add.text(-w/2 + 20, -h/2 + 20, "BOARDING PASS", {
            fontFamily: THEME_P5.FONT, fontSize: '18px', color: '#000000', fontStyle: '900'
        });
        const valFlight = this.add.text(w/2 - 20, -h/2 + 20, "PH-742", {
            fontFamily: THEME_P5.FONT, fontSize: '18px', color: '#000000', fontStyle: '900'
        }).setOrigin(1, 0);

        const lblName = this.add.text(-w/2 + 20, -h/2 + 70, "PASSENGER NAME", {
            fontFamily: THEME_P5.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        });
        const valName = this.add.text(-w/2 + 20, -h/2 + 85, "---", {
            fontFamily: THEME_P5.FONT, fontSize: '24px', color: '#FFFFFF', fontStyle: 'bold'
        });

        const lblID = this.add.text(w/2 - 20, -h/2 + 70, "PASSENGER ID", {
            fontFamily: THEME_P5.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        }).setOrigin(1, 0);
        const valID = this.add.text(w/2 - 20, -h/2 + 85, "---", {
            fontFamily: THEME_P5.FONT, fontSize: '24px', color: '#FFFFFF', fontStyle: 'bold'
        }).setOrigin(1, 0);

        const lblOrigin = this.add.text(-w/2 + 20, -h/2 + 130, "ORIGIN", {
            fontFamily: THEME_P5.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        });
        const valOrigin = this.add.text(-w/2 + 20, -h/2 + 145, "---", {
            fontFamily: THEME_P5.FONT, fontSize: '22px', color: '#FFFFFF', fontStyle: 'bold'
        });

        const arrow = this.add.text(-w/2 + 110, -h/2 + 148, "►", {
            fontFamily: THEME_P5.FONT, fontSize: '14px', color: '#555566'
        });

        const lblDest = this.add.text(-w/2 + 150, -h/2 + 130, "DESTINATION", {
            fontFamily: THEME_P5.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        });
        const valDest = this.add.text(-w/2 + 150, -h/2 + 145, "---", {
            fontFamily: THEME_P5.FONT, fontSize: '22px', color: '#FFFFFF', fontStyle: 'bold'
        });

        const lblGate = this.add.text(w/2 - 60, -h/2 + 130, "GATE", {
            fontFamily: THEME_P5.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        }).setOrigin(0.5, 0);
        const valGate = this.add.text(w/2 - 60, -h/2 + 145, "---", {
            fontFamily: THEME_P5.FONT, fontSize: '22px', color: '#FFFFFF', fontStyle: 'bold'
        }).setOrigin(0.5, 0);

        const lblTime = this.add.text(-w/2 + 20, -h/2 + 190, "BOARDING TIME", {
            fontFamily: THEME_P5.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        });
        const valTime = this.add.text(-w/2 + 20, -h/2 + 205, "---", {
            fontFamily: THEME_P5.FONT, fontSize: '20px', color: '#FFFFFF', fontStyle: 'bold'
        });

        const lblSeat = this.add.text(w/2 - 20, -h/2 + 190, "SEAT", {
            fontFamily: THEME_P5.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        }).setOrigin(1, 0);
        const valSeat = this.add.text(w/2 - 20, -h/2 + 205, "---", {
            fontFamily: THEME_P5.FONT, fontSize: '20px', color: '#FFFFFF', fontStyle: 'bold'
        }).setOrigin(1, 0);

        container.add([bg, headerBg, lines]);
        container.add([lblHeader, valFlight]);
        container.add([lblName, valName, lblID, valID]);
        container.add([lblOrigin, valOrigin, arrow, lblDest, valDest, lblGate, valGate]);
        container.add([lblTime, valTime, lblSeat, valSeat]);

        const fields = {
            flight: valFlight,
            name: valName,
            id: valID,
            origin: valOrigin,
            dest: valDest,
            gate: valGate,
            time: valTime,
            seat: valSeat
        };

        container.setData('fields', fields);
        return container;
    }

    selectPassenger(p, index) {
        this.currentPassenger = p;
        this.leftListItems.forEach((item, i) => {
            this.updateListVisuals(item, this.passengers[i], i === index);
        });

        if (this.btnFlagText) {
            this.btnFlagText.setText(p.isFlagged ? "REMOVE FLAG" : "FLAG MISMATCH");
        }

        const matchRecord = this.database.find(r => r.fingerprint === p.fingerprint);
        this.currentRecord = matchRecord;
        const matchIndex = this.database.indexOf(matchRecord);

        if(matchIndex !== -1) {
            const targetY = -(matchIndex * 65) + 100;
            const visibleH = this.panelHeight - 200;
            const minScroll = Math.min(0, -(this.contentHeight - visibleH));
            this.scrollRightY = Phaser.Math.Clamp(targetY, minScroll, 0);
            this.tweens.add({
                targets: this.rightContainer,
                y: (this.panelY + 110) + this.scrollRightY,
                duration: 300,
                ease: 'Cubic.out'
            });
        }

        this.rightListItems.forEach((item, i) => {
            const isSel = i === matchIndex;
            const bg = item.bg;
            bg.clear();
            bg.fillStyle(isSel ? 0x2A2A38 : THEME_P5.BACKGROUND.CONTAINER, 1);
            bg.lineStyle(isSel ? 2 : 1, isSel ? THEME_P5.ACCENTS.PRIMARY : THEME_P5.INTERNAL_HIGHLIGHT);
            bg.strokeRoundedRect(0, 0, 240, 55, 4).fillRoundedRect(0, 0, 240, 55, 4);
        });

        this.updateCard(this.cardIncoming, p);
        this.updateCard(this.cardDatabase, matchRecord);
        this.drawConnection();
    }

    updateListVisuals(item, data, isSelected) {
        const bg = item.bg;
        bg.clear();

        let borderColor = THEME_P5.INTERNAL_HIGHLIGHT;
        let borderWidth = 1;
        let fillColor = THEME_P5.BACKGROUND.CONTAINER;

        if (data.isFlagged) {
            borderColor = THEME_P5.LOGIC.DANGER;
            borderWidth = 2;
        } else if (isSelected) {
            borderColor = THEME_P5.ACCENTS.SECONDARY;
            borderWidth = 2;
        }

        if (isSelected) {
            fillColor = 0x2A2A38;
        }

        bg.fillStyle(fillColor, 1);
        bg.lineStyle(borderWidth, borderColor);
        bg.strokeRoundedRect(0, 0, 240, 55, 4).fillRoundedRect(0, 0, 240, 55, 4);
    }

    updateCard(cardContainer, data) {
        const f = cardContainer.getData('fields');
        if (!data) {
            f.name.setText("NO MATCH FOUND");
            f.id.setText("---");
            f.flight.setText("---");
            f.origin.setText("---");
            f.dest.setText("---");
            f.gate.setText("---");
            f.time.setText("---");
            f.seat.setText("---");
            return;
        }

        f.name.setText(data.name);
        const shortID = data.fingerprint ? data.fingerprint.substring(0, 6).toUpperCase() : "---";
        f.id.setText(shortID);
        f.flight.setText(data.flight || "PH-742");
        f.origin.setText(data.origin);
        f.dest.setText(data.dest);
        f.gate.setText(data.gate || "A4");
        f.time.setText(data.time || "14:30");
        f.seat.setText(data.seat);
        cardContainer.setScale(0.95);
        this.tweens.add({ targets: cardContainer, scale: 1, duration: 150 });
    }

    drawConnection() {
        if(this.connector) this.connector.clear();
        const startX = this.cardIncoming.x;
        const startY = this.cardIncoming.y + 120;
        const endY = this.cardDatabase.y - 120;

        this.connector.lineStyle(2, THEME_P5.INTERNAL_HIGHLIGHT);
        this.connector.lineBetween(startX, startY, startX, endY);

        this.connector.lineStyle(2, THEME_P5.ACCENTS.PRIMARY);
        this.connector.lineBetween(startX, startY, startX, startY + (endY-startY)*0.5);
    }

    toggleFlag() {
        if (!this.currentPassenger) return;
        this.currentPassenger.isFlagged = !this.currentPassenger.isFlagged;
        const index = this.passengers.indexOf(this.currentPassenger);
        if (index !== -1 && this.leftListItems[index]) {
            const item = this.leftListItems[index];
            if (item.dot) {
                item.dot.visible = this.currentPassenger.isFlagged;
            }
            this.updateListVisuals(item, this.currentPassenger, true);
        }

        if (this.btnFlagText) {
            this.btnFlagText.setText(this.currentPassenger.isFlagged ? "REMOVE FLAG" : "FLAG MISMATCH");
        }
    }
}

window.Puzzle4 = Puzzle4;