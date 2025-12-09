/**
 * @class Puzzle6
 * @extends Phaser.Scene
 *
 * @summary
 * Fingerprint Analysis & Identification Puzzle.
 * Matches collected prints against the Passenger Database.
 * Visuals updated to match Puzzle 1 (Unified Dark Panel style).
 * Features:
 * - Session Persistence (Remembers progress/solved state).
 * - Live Scanning Percentage.
 */

const PASSENGERS_DATA = [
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

const p7_fingerprintSVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160" viewBox="0 0 120 160">
    <defs>
        <filter id="p7blur">
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.5" />
        </filter>
    </defs>
    <g fill="none" stroke="#ffffff" stroke-width="2" opacity="0.9" filter="url(#p7blur)" stroke-linecap="round">
        <path d="M 60,30 Q 30,30 30,80 Q 30,130 60,140 Q 90,130 90,80 Q 90,30 60,30" />
        <path d="M 60,40 Q 40,40 40,80 Q 40,120 60,130 Q 80,120 80,80 Q 80,40 60,40" />
        <path d="M 60,50 Q 50,50 50,80 Q 50,110 60,120 Q 70,110 70,80 Q 70,50 60,50" />
        <path d="M 20,60 Q 10,80 20,100" opacity="0.6"/>
        <path d="M 100,60 Q 110,80 100,100" opacity="0.6"/>
    </g>
</svg>`;

const p7_blobToImg = (svgString) => {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    return URL.createObjectURL(blob);
};

const THEME_P7 = {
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
        MUTED: '#e5e5e5ff'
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

class Puzzle6 extends Phaser.Scene {
    static SESSION_DATA = null;

    constructor() {
        super('Puzzle6');

        this.panelWidth = 900;
        this.panelHeight = 550;
        this.footerHeight = 70;
        this.pausedScenes = [];
    }

    preload() {
        this.load.svg('p7_print', p7_blobToImg(p7_fingerprintSVG), { width: 120, height: 160 });
        const gfx = this.make.graphics({x:0, y:0, add:false});
        gfx.lineStyle(2, THEME_P7.ACCENTS.SECONDARY);
        gfx.strokeRect(0,0, 140, 180);
        gfx.fillStyle(THEME_P7.ACCENTS.SECONDARY, 0.2);
        gfx.fillRect(0,0, 140, 10);
        gfx.generateTexture('scanner_frame', 140, 180);
    }

    create() {
        this.pausedScenes = [];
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

        this.initializeSession();
        this.createSuspectSlots();

        this.instructionText = this.add.text(
            this.panelX + 30,
            this.panelY + 30,
            "",
            {
                fontFamily: THEME_P7.FONT,
                fontSize: '16px',
                color: THEME_P7.TEXT.MUTED,
                padding: { x: 0, y: 0 },
            }
        ).setDepth(10);

        if (Puzzle6.SESSION_DATA.completed) {
            this.instructionText.setText("ALL SUBJECTS IDENTIFIED. CASE FILE UPDATED.");
            this.instructionText.setColor(THEME_P7.LOGIC.SUCCESS_STR);
        } else {
            this.instructionText.setText("BIOMETRIC DATABASE // MATCHING SEQUENCE\nDrag Scanner over fingerprints to identify suspects.");
            this.createScannerTool();
        }

        this.scale.on('resize', (gameSize) => {
            this.cameras.main.setViewport(0, 0, gameSize.width, gameSize.height);
            this.updatePanelBounds();
            this.rebuildBackground(gameSize.width, gameSize.height);
            this.repositionUI();
        });
    }

    initializeSession() {
        if (!Puzzle6.SESSION_DATA) {
            const selected = Phaser.Utils.Array.Shuffle([...PASSENGERS_DATA]).slice(0, 3);
            Puzzle6.SESSION_DATA = {
                suspects: selected.map(s => ({...s, isIdentified: false})),
                completed: false
            };
        }
        this.suspectsData = Puzzle6.SESSION_DATA.suspects;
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

    createBackground() {
        this.bgGraphics = this.add.graphics();
        this.rebuildBackground(this.scale.width, this.scale.height);
        this.grid = this.add.grid(
            this.scale.width / 2, this.scale.height / 2,
            this.panelWidth, this.panelHeight,
            50, 50, THEME_P7.BACKGROUND.DEFAULT, 0, THEME_P7.INTERNAL_HIGHLIGHT, 0.1
        );

        this.noise = this.add.rectangle(
            this.scale.width / 2, this.scale.height / 2,
            this.panelWidth, this.panelHeight,
            0xffffff, 0.03
        );
        this.noise.setBlendMode(Phaser.BlendModes.ADD);

        this.time.addEvent({
            delay: 80, loop: true,
            callback: () => {
                if(this.noise && this.noise.scene) {
                    this.noise.setAlpha(Phaser.Math.FloatBetween(0.01, 0.04));
                }
            }
        });
    }

    rebuildBackground(w, h) {
        if(this.bgGraphics) {
            this.bgGraphics.clear();

            this.bgGraphics.fillStyle(THEME_P7.BACKGROUND.OVERLAY, 0.5);
            this.bgGraphics.fillRect(0, 0, w, h);
            this.bgGraphics.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);

            const r = 16;
            this.bgGraphics.fillStyle(THEME_P7.BACKGROUND.DEFAULT, 1);
            this.bgGraphics.fillRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.lineStyle(2, THEME_P7.ACCENTS.PRIMARY, 1);
            this.bgGraphics.strokeRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.fillStyle(THEME_P7.BACKGROUND.CONTAINER, 0.3);
            this.bgGraphics.fillCircle(w/2, h/2, this.panelHeight * 0.6);
        }

        if(this.noise && this.noise.scene) {
            this.noise.setPosition(w/2, h/2);
        }

        if(this.grid && this.grid.scene) {
            this.grid.setPosition(w/2, h/2);
        }
    }

    createUI() {
        this.footerContainer = this.add.container(0, 0);

        this.footerDivider = this.add.rectangle(0, 0, this.panelWidth, 1, THEME_P7.INTERNAL_HIGHLIGHT).setOrigin(0.5);

        const btnY = this.footerHeight / 2;
        this.btnClose = this.createButton("CLOSE", 0, btnY, () => this.handleClose());

        this.footerContainer.add([this.footerDivider, this.btnClose]);
        this.footerContainer.setDepth(100);

        this.repositionUI();
    }

    repositionUI() {
        const cx = this.scale.width / 2;
        const footerY = this.panelY + this.panelHeight - this.footerHeight;
        this.footerContainer.setPosition(cx, footerY);

        if(this.footerDivider) {
            this.footerDivider.setPosition(0, 0);
        }
        this.btnClose.x = 0;
    }

    createButton(label, x, y, callback) {
        const btn = this.add.container(x, y);
        const w = 130;
        const h = 40;
        const r = THEME_P7.BUTTON.RADIUS;

        const bg = this.add.graphics();

        const drawBtn = (mode) => {
            bg.clear();
            let fillColor, lineColor, lineWidth, alpha;

            if (mode === 'hover') {
                fillColor = THEME_P7.BUTTON.FILL.HOVER;
                lineColor = THEME_P7.BUTTON.BORDER.COLOR_HOVER;
                lineWidth = THEME_P7.BUTTON.BORDER.WIDTH_HOVER;
                alpha = THEME_P7.BUTTON.FILL.ALPHA_DEFAULT;
            } else if (mode === 'down') {
                fillColor = THEME_P7.BUTTON.FILL.DOWN;
                lineColor = THEME_P7.BUTTON.BORDER.COLOR_DOWN;
                lineWidth = THEME_P7.BUTTON.BORDER.WIDTH_DOWN;
                alpha = THEME_P7.BUTTON.FILL.ALPHA_DOWN;
            } else {
                fillColor = THEME_P7.BUTTON.FILL.DEFAULT;
                lineColor = THEME_P7.BUTTON.BORDER.COLOR_DEFAULT;
                lineWidth = THEME_P7.BUTTON.BORDER.WIDTH_DEFAULT;
                alpha = THEME_P7.BUTTON.FILL.ALPHA_DEFAULT;
            }

            bg.fillStyle(fillColor, alpha);
            bg.lineStyle(lineWidth, lineColor);
            bg.strokeRoundedRect(-w/2, -h/2, w, h, r);
            bg.fillRoundedRect(-w/2, -h/2, w, h, r);
        };

        drawBtn('default');

        const text = this.add.text(0, 0, label, {
            fontFamily: THEME_P7.FONT, fontSize: '14px', fontStyle: 'bold', color: THEME_P7.BUTTON.TEXT.DEFAULT
        }).setOrigin(0.5);

        btn.add([bg, text]);
        btn.setSize(w, h);
        btn.setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => {
            drawBtn('hover');
            text.setColor(THEME_P7.BUTTON.TEXT.HOVER);
            this.tweens.add({ targets: btn, scale: THEME_P7.BUTTON.SCALE_HOVER, duration: 100 });
        });

        btn.on('pointerout', () => {
            drawBtn('default');
            text.setColor(THEME_P7.BUTTON.TEXT.DEFAULT);
            this.tweens.add({ targets: btn, scale: 1, duration: 100 });
        });

        btn.on('pointerdown', () => {
            drawBtn('down');
            this.tweens.add({ targets: btn, scale: THEME_P7.BUTTON.SCALE_DOWN, duration: 50 });
            this.time.delayedCall(100, () => { if(callback) callback(); });
        });

        btn.on('pointerup', () => {
            drawBtn('hover');
            this.tweens.add({ targets: btn, scale: THEME_P7.BUTTON.SCALE_HOVER, duration: 50 });
        });

        return btn;
    }

    createSuspectSlots() {
        this.slots = [];
        const slotW = 200;
        const slotH = 280;
        const gap = 30;

        const totalW = (slotW * 3) + (gap * 2);
        const startX = (this.scale.width / 2) - (totalW / 2) + (slotW / 2);
        const y = this.panelY + (this.panelHeight * 0.55);

        this.suspectsData.forEach((suspect, index) => {
            const x = startX + (index * (slotW + gap));
            const container = this.add.container(x, y);
            const box = this.add.graphics();
            const drawBox = (state) => {
                box.clear();
                box.fillStyle(THEME_P7.BACKGROUND.CONTAINER, 1);
                box.fillRoundedRect(-slotW/2, -slotH/2, slotW, slotH, 8);
                if (state === 'success') {
                    box.lineStyle(2, THEME_P7.LOGIC.SUCCESS, 1);
                } else if (state === 'scanning') {
                    box.lineStyle(2, THEME_P7.ACCENTS.SECONDARY, 1);
                } else {
                    box.lineStyle(1, THEME_P7.INTERNAL_HIGHLIGHT, 1);
                }
                box.strokeRoundedRect(-slotW/2, -slotH/2, slotW, slotH, 8);
                const barColor = state === 'success' ? THEME_P7.LOGIC.SUCCESS : THEME_P7.ACCENTS.PRIMARY;
                box.fillStyle(barColor, 1);
                box.fillRect(-slotW/2, -slotH/2, slotW, 4);
            };

            const isDone = suspect.isIdentified;
            drawBox(isDone ? 'success' : 'default');
            const print = this.add.sprite(0, -30, 'p7_print').setScale(1.2);
            if (isDone) {
                print.setTint(THEME_P7.LOGIC.SUCCESS);
                print.setAlpha(0.3);
            } else {
                print.setAlpha(0.6);
            }

            const infoText = this.add.text(0, 60, "MATCHING...", {
                fontFamily: 'Monospace', fontSize: '14px', color: '#ffffff', align: 'center'
            }).setOrigin(0.5);

            const nameText = this.add.text(0, 90, "UNKNOWN", {
                fontFamily: THEME_P7.FONT, fontSize: '20px', color: THEME_P7.TEXT.PRIMARY, fontStyle: 'bold'
            }).setOrigin(0.5);

            if (isDone) {
                const fpId = suspect.fingerprint.substring(0, 6).toUpperCase();
                nameText.setText(`ID: ${fpId}`).setVisible(true);
                infoText.setText("MATCH CONFIRMED").setColor(THEME_P7.LOGIC.SUCCESS_STR).setVisible(true);
            } else {
                nameText.setVisible(false);
                infoText.setVisible(false);
            }

            container.add([box, print, infoText, nameText]);

            this.slots.push({
                container,
                box,
                drawBox,
                print,
                infoText,
                nameText,
                data: suspect,
                scanned: isDone ? 100 : 0,
                complete: isDone,
                bounds: new Phaser.Geom.Rectangle(x - slotW/2, y - slotH/2, slotW, slotH)
            });
        });
    }

    createScannerTool() {
        this.scanner = this.add.sprite(0, 0, 'scanner_frame').setOrigin(0.5);
        this.scanner.setAlpha(0);
        this.scanner.setDepth(50);

        this.tweens.add({
            targets: this.scanner,
            alpha: { from: 0.5, to: 1 },
            duration: 500,
            yoyo: true,
            repeat: -1
        });

        this.input.on('pointermove', (pointer) => {
            this.scanner.setPosition(pointer.x, pointer.y);
            this.scanner.setAlpha(0.8);
            this.checkScanning(pointer.x, pointer.y);
        });
    }

    checkScanning(x, y) {
        let isScanningAny = false;

        this.slots.forEach(slot => {
            if (slot.complete) return;

            if (slot.bounds.contains(x, y)) {
                isScanningAny = true;
                slot.scanned += 1.5;

                slot.drawBox('scanning');
                slot.print.setTint(THEME_P7.ACCENTS.SECONDARY);

                if (!slot.infoText.visible) slot.infoText.setVisible(true);
                slot.infoText.setText(`ANALYZING: ${Math.floor(slot.scanned)}%`);

                if (slot.scanned >= 100) {
                    this.revealSuspect(slot);
                }
            } else {
                if (!slot.complete) {
                    slot.drawBox('default');
                    slot.print.clearTint();
                    slot.infoText.setVisible(false);
                }
            }
        });

        if (isScanningAny) {
            this.input.setDefaultCursor('none');
        } else {
            this.input.setDefaultCursor('default');
            this.scanner.setAlpha(0.3);
        }
    }

    revealSuspect(slot) {
        slot.complete = true;
        slot.scanned = 100;

        slot.drawBox('success');
        slot.print.setTint(THEME_P7.LOGIC.SUCCESS);
        this.tweens.add({
            targets: slot.print,
            alpha: 0.3,
            duration: 300
        });

        slot.infoText.setVisible(true);
        slot.infoText.setText("MATCH CONFIRMED").setColor(THEME_P7.LOGIC.SUCCESS_STR);
        const fpId = slot.data.fingerprint.substring(0, 6).toUpperCase();

        slot.nameText.setVisible(true);
        slot.nameText.setText(`ID: ${fpId}`);
        slot.data.isIdentified = true;

        const allDone = this.suspectsData.every(s => s.isIdentified);
        if (allDone) {
            Puzzle6.SESSION_DATA.completed = true;
            this.instructionText.setText("ALL SUBJECTS IDENTIFIED. CASE FILE UPDATED.");
            this.instructionText.setColor(THEME_P7.LOGIC.SUCCESS_STR);
            if (this.scanner) this.scanner.setVisible(false);
            this.input.setDefaultCursor('default');
        }
    }
}

window.Puzzle6 = Puzzle6;