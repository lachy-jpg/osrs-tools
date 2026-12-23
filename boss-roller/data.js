/* Boss Roller data. item: [name, rolls per kill, numerator, denominator, flag ('p' pet, 'g' guaranteed, 's' no drop rate listed), label, note, source]
   entry: [name, wiki page, items, options {g: group, off: 1 for off by default, note}] */
(function () {
  var SIRE = 'Unsired 1/100 × 62/128 for any of the three pieces, split evenly';
  var NOX = 'The wiki lists 1/200 for a halberd piece, and you get the one you have least of';
  window.BR_RAW = [
    ['Zulrah', 'Zulrah', [['Tanzanite fang',2,1,1024],['Magic fang',2,1,1024],['Serpentine visage',2,1,1024],['Uncut onyx',2,1,1024],['Tanzanite mutagen',2,1,13107],['Magma mutagen',2,1,13107],['Zul-andra teleport',2,15,249],['Jar of Swamp',1,1,3000],["Zulrah's scales",1,1,1,'g','Always'],['Pet snakeling',1,1,4000,'p']]],
    ['Vorkath', 'Vorkath', [["Vorkath's head",1,1,50],['Dragonbone necklace',1,1,1000],['Draconic visage',1,1,5000],['Skeletal visage',1,1,5000],['Jar of Decay',1,1,3000],['Vorki',1,1,3000,'p']]],
    ['Giant Mole', 'Giant_Mole', [['Immaculate mole skin',1,1,50],['Mole claw',1,1,1,'g','Always'],['Mole skin',1,1,1,'g','Always'],['Baby Mole',1,1,3000,'p']]],
    ['Kalphite Queen', 'Kalphite_Queen', [['Dragon chainbody',1,1,128],['Dragon 2h sword',1,1,256],['Kq head',1,1,128],['Dragon pickaxe',1,1,400],['Jar of Sand',1,1,2000],['Kalphite Princess',1,1,3000,'p']]],
    ['Cerberus', 'Cerberus', [['Primordial crystal',1,1,520],['Pegasian crystal',1,1,520],['Eternal crystal',1,1,520],['Smouldering stone',1,1,520],['Jar of Souls',1,1,2000],['Key master teleport',1,2,130],['Hellpuppy',1,1,3000,'p']]],
    ['Abyssal Sire', 'Abyssal_Sire', [
      ['Unsired',1,1,100],
      ['Bludgeon claw',1,62,38400,'','1/206 (any piece)',SIRE],
      ['Bludgeon spine',1,62,38400,'','1/206 (any piece)',SIRE],
      ['Bludgeon axon',1,62,38400,'','1/206 (any piece)',SIRE],
      ['Abyssal dagger',1,1,492,'','','Unsired 1/100 × 26/128'],
      ['Jar of Miasma',1,1,984,'','','Unsired 1/100 × 13/128'],
      ['Abyssal whip',1,1,1066,'','','Unsired 1/100 × 12/128'],
      ['Abyssal head',1,1,1280,'','','Unsired 1/100 × 10/128'],
      ['Abyssal orphan',1,1,2560,'p','','Unsired 1/100 × 5/128']]],
    ['Alchemical Hydra', 'Alchemical_Hydra', [["Hydra's eye",1,1,181.1],["Hydra's fang",1,1,181.1],["Hydra's heart",1,1,181.1],['Hydra tail',1,1,513],['Hydra leather',1,1,514],["Hydra's claw",1,1,1001],['Dragon thrownaxe',1,1,2000],['Dragon knife',1,1,2001],['Jar of Chemicals',1,1,2000],['Alchemical hydra heads',1,1,256],['Ikkle Hydra',1,1,3000,'p']]],
    ['Grotesque Guardians', 'Grotesque_Guardians', [['Black tourmaline core',2,1,1000],['Granite gloves',2,1,500],['Granite ring',2,1,500],['Granite hammer',2,1,750],['Jar of Stone',1,1,5000],['Granite dust',1,1,1,'g','Always'],['Noon',1,1,3000,'p']]],
    ['Kraken', 'Kraken', [['Trident of the Seas (full)',1,1,512],['Kraken tentacle',1,1,400],['Jar of Dirt',1,1,1000],['Pet Kraken',1,1,3000,'p']]],
    ['Sarachnis', 'Sarachnis', [['Sarachnis cudgel',1,1,384],['Giant egg sac (full)',1,1,20],['Pristine spider silk',1,1,50],['Jar of Eyes',1,1,2000],['Sraracha',1,1,3000,'p']]],
    ['Hespori', 'Hespori', [['Bottomless compost bucket',1,1,35],['Attas seed',1,1,3],['Iasor seed',1,1,3],['Kronos seed',1,1,3]]],
    ['Skotizo', 'Skotizo', [['Dark claw',1,1,25],['Dark totem',1,1,128],['Uncut onyx',1,1,1000],['Jar of Darkness',1,1,200],['Ancient shard',1,1,1,'g','Always (1 to 5)'],['Skotos',1,1,65,'p']]],
    ['Scurrius', 'Scurrius', [["Scurrius' spine",1,1,33],['Scurry',1,1,3000,'p']]],
    ['Phantom Muspah', 'Phantom_Muspah', [['Venator shard',1,1,100],['Frozen cache',1,4,100],['Ancient icon',1,2,100],['Ancient essence',1,93,100,'','60/100, 23/100, 10/100','Three quantity rows; chance is their sum'],['Charged ice',1,1,1,'g','Always (kill under 3:00)'],['Muphin',1,1,2500,'p']]],
    ['Duke Sucellus', 'Duke_Sucellus', [['Magus vestige',1,1,720],['Eye of the Duke',1,1,720],['Chromium ingot',1,3,720],['Virtus mask',1,1,2160],['Virtus robe top',1,1,2160],['Virtus robe bottom',1,1,2160],['Frozen tablet',1,1,25.8],["Awakener's orb",1,1,48.5],['Ice quartz',1,1,206.6],['Baron',1,1,2500,'p']]],
    ['The Leviathan', 'The_Leviathan', [['Venator vestige',1,1,768],["Leviathan's lure",1,1,768],['Chromium ingot',1,3,768],['Virtus mask',1,1,2304],['Virtus robe top',1,1,2304],['Virtus robe bottom',1,1,2304],['Scarred tablet',1,1,25.8],["Awakener's orb",1,1,53.6],['Smoke quartz',1,1,206],["Lil'viathan",1,1,2500,'p']]],
    ['Vardorvis', 'Vardorvis', [['Ultor vestige',1,1,1088],["Executioner's axe head",1,1,1088],['Chromium ingot',1,3,1088],['Virtus mask',1,1,3264],['Virtus robe top',1,1,3264],['Virtus robe bottom',1,1,3264],['Strangled tablet',1,1,25.5],["Awakener's orb",1,1,80.6],['Blood quartz',1,1,204],['Butch',1,1,3000,'p']]],
    ['The Whisperer', 'The_Whisperer', [['Bellator vestige',1,1,512],["Siren's staff",1,1,512],['Chromium ingot',1,3,512],['Virtus mask',1,1,1536],['Virtus robe top',1,1,1536],['Virtus robe bottom',1,1,1536],['Sirenic tablet',1,1,26.2],["Awakener's orb",1,1,34.5],['Shadow quartz',1,1,209.3],['Wisp',1,1,2000,'p']]],
    ['Araxxor', 'Araxxor', [['Noxious point',1,1,600,'','1/200 (any piece)',NOX],['Noxious blade',1,1,600,'','1/200 (any piece)',NOX],['Noxious pommel',1,1,600,'','1/200 (any piece)',NOX],['Araxyte fang',1,1,600],['Araxyte head',1,1,250],['Jar of Venom',1,1,1500],['Spider cave teleport',1,8,115,'','~8/115'],['Araxyte venom sac',1,0.1234,1,'','About 1/8','My estimate: the sum of the ~1/16, ~5/115 and ~2/115 table chances the wiki lists'],['Coagulated venom',1,1,1,'g','Always (kill under 1:15)'],['Nid',1,1,3000,'p','1/3,000 (1/1,500 if the corpse is destroyed)']]],
    ['Amoxliatl', 'Amoxliatl', [['Glacial temotli',1,1,100],['Pendant of Ates (inert)',1,1,25],['Frozen tear',1,1,1,'g','Always (2 to 20)'],['Moxi',1,1,3000,'p']], { note: 'Post-quest rates. Huasca seed drops here too, but the wiki files it under The Hueycoatl, which is left out.' }],
    ['Barrows Chests', 'Chest_(Barrows)', [
      ["Ahrim's hood",7,1,2448],["Ahrim's staff",7,1,2448],["Ahrim's robetop",7,1,2448],["Ahrim's robeskirt",7,1,2448],
      ["Dharok's helm",7,1,2448],["Dharok's greataxe",7,1,2448],["Dharok's platebody",7,1,2448],["Dharok's platelegs",7,1,2448],
      ["Guthan's helm",7,1,2448],["Guthan's warspear",7,1,2448],["Guthan's platebody",7,1,2448],["Guthan's chainskirt",7,1,2448],
      ["Karil's coif",7,1,2448],["Karil's crossbow",7,1,2448],["Karil's leathertop",7,1,2448],["Karil's leatherskirt",7,1,2448],
      ["Torag's helm",7,1,2448],["Torag's hammers",7,1,2448],["Torag's platebody",7,1,2448],["Torag's platelegs",7,1,2448],
      ["Verac's helm",7,1,2448],["Verac's flail",7,1,2448],["Verac's brassard",7,1,2448],["Verac's plateskirt",7,1,2448],
      ['Bolt rack',7,125,1012,'','7 × 125/1,012','Needs 881 reward potential']], { note: 'Rates are from the Chest (Barrows) page for all six brothers killed and full reward potential (1,012): seven rolls per chest.' }],
    ['Brutus', 'Brutus', [['Bottomless milk bucket (empty)',1,4,150],['Cow slippers',1,1,150],['Mooleta',1,5,150],['Beef',1,1,1000,'p']]],
    ['Dagannoth Kings', 'Dagannoth_Kings', [['Mud battlestaff',1,1,128],['Seercull',1,1,128],['Seers ring',1,1,128],['Archers ring',1,1,128],['Warrior ring',1,1,128],['Berserker ring',1,1,128],['Dragon axe',3,1,128,'','3 × 1/128','Each of the three kings drops it at 1/128'],['Pet Dagannoth Supreme',1,1,5000,'p'],['Pet Dagannoth Prime',1,1,5000,'p'],['Pet Dagannoth Rex',1,1,5000,'p']], { note: 'Rates are per trip with all three kings killed. Each king has its own 1/128 table.' }],
    ['Deranged Archaeologist', 'Deranged_archaeologist', [['Steel ring',1,3,131]]],
    ['Doom of Mokhaiotl', 'Doom_of_Mokhaiotl', [
      ['Avernic treads',1,1,540,'','1/1,350 to 1/540','The wiki gives a range by delve depth; the best end is shown'],
      ['Eye of Ayak',1,1,540,'','1/2,000 to 1/540','The wiki gives a range by delve depth; the best end is shown'],
      ['Mokhaiotl cloth',1,1,540,'','1/2,500 to 1/540','The wiki gives a range by delve depth; the best end is shown'],
      ['Mokhaiotl waystone',1,7,104,'','7/104 (1 to 2)'],
      ['Demon tear',1,1,1,'g','Always (50)','Another 100 to 300 drop at 7/104'],
      ['Dom',1,1,250,'p','1/1,000 to 1/250']], { note: 'Deepest-delve rates, which are the best ends of the wiki ranges.' }],
    ['The Gauntlet (Corrupted)', 'Corrupted_Gauntlet', [['Crystal weapon seed',1,1,50],['Crystal armour seed',1,1,50],['Enhanced crystal weapon seed',1,1,400],['Gauntlet cape',1,1,1,'g','Always'],['Youngllef',1,1,800,'p']], { note: 'Corrupted mode rates. The normal Gauntlet is left out.' }],
    ['The Mad Angel', 'Mad_Angel', [['Hallowfell',1,1,127],['Ardeaglais teleport',1,1,25,'','1/25 (2 per drop)'],['Jar of Light',1,1,1000],['Granite dust',1,1,1,'g','Always (25 to 35)'],['Aggy',1,1,2000,'p']]],
    ['Maggot King', 'Maggot_King', [['Crimson kisten',1,1,520],['Elder venator fang',1,1,340],['Maggot marquess',1,1,3500,'p']], { note: 'Venator tooth and venator fang drop here too, but the wiki files them under the Slayer entry.' }],
    ['Moons of Peril', 'Lunar_Chest', [
      ['Blue Moon spear',1,1,224],['Blue Moon helm',1,1,224],['Blue Moon chestplate',1,1,224],['Blue Moon tassets',1,1,224],
      ['Eclipse atlatl',1,1,224],['Eclipse Moon helm',1,1,224],['Eclipse Moon chestplate',1,1,224],['Eclipse Moon tassets',1,1,224],
      ['Dual macuahuitl',1,1,224],['Blood Moon helm',1,1,224],['Blood Moon chestplate',1,1,224],['Blood Moon tassets',1,1,224],
      ['Atlatl dart',6,5,30,'','6 × 5/30','Standard loot, rolled only when no unique drops']], { note: 'Rates are from the Lunar Chest page with all three Moons defeated. The wiki says the 1/224 figures do not account for duplicate protection.' }],
    ["Phosani's Nightmare", 'Phosani%27s_Nightmare', [["Inquisitor's mace",1,31,35000],["Inquisitor's great helm",1,1,700],["Inquisitor's hauberk",1,1,700],["Inquisitor's plateskirt",1,1,700],['Nightmare staff',1,69,35000],['Harmonised orb',1,1,1600],['Volatile orb',1,1,1600],['Eldritch orb',1,1,1600],['Slepey tablet',1,1,25],['Parasitic egg',1,1,200],['Jar of Dreams',1,1,4000],['Little Nightmare',1,1,1400,'p']], { note: "Phosani's Nightmare (solo) rates, not the team Nightmare." }],
    ['Royal Titans', 'Royal_Titans', [['Fire element staff crown',1,1,75],['Ice element staff crown',1,1,75],['Mystic vigour prayer scroll',1,1,75,'','1/75','The wiki lists "1/75; Never", read as never once it is already unlocked'],['Deadeye prayer scroll',1,1,75,'','1/75','The wiki lists "1/75; Never", read as never once it is already unlocked'],['Giantsoul amulet',2,1,16,'','2 × 1/16','One 1/16 pre-roll from each titan'],['Desiccated page',1,1,1,'g','Always'],['Bran',1,1,3000,'p','1/3,000 or 1/1,500']]],
    ['Shellbane Gryphon', 'Shellbane_gryphon', [["Belle's folly (tarnished)",1,1,75],['Jar of Feathers',1,1,2000],['Gryphon feather',1,1,1,'g','Always (7 to 10)'],['Gull',1,1,3000,'p']]],
    ['Thermonuclear smoke devil', 'Thermonuclear_smoke_devil', [['Occult necklace',1,1,350],['Smoke battlestaff',1,1,512],['Dragon chainbody',1,1,2000],['Jar of Smoke',1,1,2000],['Pet Smoke Devil',1,1,3000,'p']]],
    ['Yama', 'Yama', [['Oathplate helm',1,1,600],['Oathplate chest',1,1,600],['Oathplate legs',1,1,600],['Soulflame horn',1,2,600],['Oathplate shards',1,1,17.07,'','1/17.07 (12 per drop)'],['Rite of vile transference',1,1,181.5,'','1/15 per Dossier','Calculated: Dossier at 1/12.1 times 1/15 from the Rite of vile transference page'],['Forgotten lockbox',1,1,33],['Dossier',1,1,12.1],['Barrel of demonic tallow (full)',1,5,95.11],['Chasm teleport scroll',1,4,95.11,'','4/95.11 (6 per drop)'],['Yami',1,1,2500,'p']], { note: 'Normal kill rates, not contract rewards.' }]
  ];
})();
