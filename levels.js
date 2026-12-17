// Original scripted fictional dialogue. The agreed character descriptions are unchanged in GAME_DESIGN.md.
const CAST={
 Jake:{skin:'#e6c5a0',hair:'#f7efe3',shirt:'#efe3cc'},Sandie:{skin:'#efc2a8',hair:'#9d7952',shirt:'#77394e',style:'long'},Adrian:{skin:'#ad7958',hair:'#302a29',shirt:'#485b76',style:'suit',glasses:true},Josh:{skin:'#e8b699',hair:'#323438',shirt:'#303740',style:'helmet'},Brendan:{skin:'#edb89b',hair:'#715647',shirt:'#6a776e',style:'headphones'},Dave:{skin:'#f1c4ac',hair:'#97704f',shirt:'#75a8bf',style:'brick'},George:{skin:'#eac1a3',hair:'#bd9766',shirt:'#343c58',style:'stage'},Dev:{skin:'#eac09d',hair:'#5c4237',shirt:'#d7a67d',style:'muscle'},Mali:{skin:'#a97157',hair:'#292533',shirt:'#32313a',style:'braids'},Paul:{skin:'#e4b99c',hair:'#a7a7a0',shirt:'#456e9e',style:'tools'},Emma:{skin:'#e8b79a',hair:'#8b735e',shirt:'#588966',style:'long'},Grandma:{skin:'#edbcaa',hair:'#d4b781',shirt:'#e85b94',style:'bob',glasses:true},Katie:{skin:'#ebbfaa',hair:'#a88e73',shirt:'#468fa3',style:'bob'},Mum:{skin:'#a56c4e',hair:'#29232b',shirt:'#b85d57',style:'twists'},Adam:{skin:'#a8785b',hair:'#332d2b',shirt:'#235da0',style:'football'},Louisa:{skin:'#f0c1aa',hair:'#4a3330',shirt:'#d5d5cc',style:'long'},Amaya:{skin:'#c08b6a',hair:'#654437',shirt:'#39945d',style:'child'},Franklin:{skin:'#c89777',hair:'#654839',shirt:'#2460aa',style:'child'},Ralph:{skin:'#80533d',hair:'#6f4837',shirt:'#76503c',style:'dog'},Bob:{skin:'#e1b09a',hair:'#99958f',shirt:'#2f68b4',style:'football'},'Seagull King':{skin:'#ffffff',hair:'#bfc7c8',shirt:'#d7ac38',style:'gull'}
};
const LEVELS=[
 {
  "name": "Escape from House 44",
  "place": "HOUSE 44",
  "theme": "house",
  "length": 2100,
  "cast": [
   "Emma",
   "Grandma",
   "Paul",
   "Sandie"
  ],
  "gates": [
   {
    "x": 1030,
    "kind": "bark",
    "label": "Find Paul’s van keys",
    "speech": [
     [
      "Paul",
      "How on earth did they get there?"
     ],
     [
      "Jake",
      "No idea."
     ],
     [
      "Sandie",
      "That gull’s heading towards ours. Paul, can you drop us off?"
     ]
    ]
   }
  ],
  "intro": [
   [
    "Grandma",
    "Emma, can you move him? I’ve ironed these twice now."
   ],
   [
    "Emma",
    "Jake. You’ve got your own bed."
   ],
   [
    "Jake",
    "This one’s warm."
   ],
   [
    "Paul",
    "Anyone seen my tape measure?"
   ],
   [
    "Emma",
    "Where you left it, Paul."
   ],
   [
    "Sandie",
    "Where’s my baby?!"
   ],
   [
    "Jake",
    "SANDIE!"
   ],
   [
    "Jake",
    "Oi."
   ],
   [
    "Jake",
    "OI!"
   ],
   [
    "Sandie",
    "Oh, Jake! Has that bird got your strawberry?"
   ],
   [
    "Paul",
    "What’s he kicking off about now?"
   ],
   [
    "Emma",
    "A seagull’s nicked his toy."
   ],
   [
    "Paul",
    "Right. Has anyone seen my keys?"
   ],
   [
    "Paul",
    "Can’t go anywhere until I find those keys."
   ],
   [
    "Sandie",
    "Come on, Jake. Let’s have a look."
   ]
  ],
  "outro": [
   [
    "Paul",
    "Oh. You’re coming as well, are you?"
   ],
   [
    "Jake",
    "Shotgun."
   ]
  ],
  "layout": [
   [
    210,
    24,
    80,
    "sofa",
    "bounce"
   ],
   [
    340,
    20,
    65,
    "cushion",
    "bounce"
   ],
   [
    460,
    36,
    66,
    "lowcabinet"
   ],
   [
    555,
    52,
    58,
    "shelf",
    "oneway"
   ],
   [
    720,
    24,
    76,
    "box"
   ],
   [
    835,
    35,
    65,
    "footstool"
   ],
   [
    1260,
    26,
    58,
    "lowcabinet"
   ],
   [
    1500,
    24,
    100,
    "lowcabinet"
   ],
   [
    1730,
    29,
    60,
    "planter"
   ]
  ],
  "secret": [
   496,
   36,
   "Quality Control"
  ],
  "objects": [
   [
    360,
    "Pillow",
    0
   ],
   [
    760,
    "Paul’s toolbox",
    0
   ]
  ],
  "hazardLayout": [
   [
    1450,
    "vacuum",
    "chase"
   ]
  ],
  "clueLayout": [],
  "events": [
   [
    390,
    "Grandma",
    "Don’t even think about it."
   ],
   [
    1250,
    "Jake",
    "Run."
   ]
  ],
  "tip": "Find Paul’s van keys"
 },
 {
  "name": "Home Sweet Chaos",
  "place": "ADRIAN & SANDIE’S",
  "theme": "lounge",
  "length": 2200,
  "cast": [
   "Adrian",
   "Sandie"
  ],
  "gates": [
   {
    "x": 1430,
    "kind": "bark",
    "label": "Investigate the patio window",
    "speech": [
     [
      "Sandie",
      "Is that Josh?"
     ],
     [
      "Jake",
      "Need to be faster."
     ]
    ]
   }
  ],
  "intro": [
   [
    "Adrian",
    "Shoes off, please."
   ],
   [
    "Adrian",
    "Not you. Obviously."
   ],
   [
    "Adrian",
    "Brilliant."
   ],
   [
    "Sandie",
    "That’s the bird! It’s got his strawberry."
   ],
   [
    "Adrian",
    "A seagull?"
   ],
   [
    "Sandie",
    "He’s really upset."
   ],
   [
    "Adrian",
    "So I can see."
   ]
  ],
  "outro": [],
  "layout": [
   [
    180,
    34,
    118,
    "sofa",
    "bounce"
   ],
   [
    350,
    26,
    55,
    "footstool"
   ],
   [
    470,
    42,
    70,
    "lowcabinet"
   ],
   [
    528,
    65,
    55,
    "bookshelf",
    "oneway"
   ],
   [
    685,
    26,
    62,
    "lowcabinet"
   ],
   [
    830,
    12,
    84,
    "lowcabinet",
    "fan"
   ],
   [
    990,
    40,
    62,
    "bookshelf",
    "fanShelf"
   ],
   [
    1160,
    32,
    85,
    "tv"
   ],
   [
    1670,
    23,
    70,
    "footstool"
   ]
  ],
  "secret": [
   1188,
   57,
   "TV Time"
  ],
  "objects": [
   [
    320,
    "Dining table decoration",
    15
   ],
   [
    645,
    "Flower vase",
    25
   ],
   [
    750,
    "Bookshelf contents",
    20
   ],
   [
    1190,
    "Television",
    450
   ],
   [
    1920,
    "Lexus paintwork",
    250
   ]
  ],
  "hazardLayout": [],
  "clueLayout": [],
  "events": [
   [
    825,
    "Sandie",
    "Try barking at the fan."
   ]
  ],
  "tip": "Investigate the patio window"
 },
 {
  "name": "Wheelie Bad Decisions",
  "place": "CLOSED STUNT COURSE",
  "theme": "bike",
  "length": 2750,
  "cast": [
   "Josh"
  ],
  "gates": [
   {
    "x": 1510,
    "kind": "dash",
    "label": "Zoomies through the foam barrier",
    "speech": []
   }
  ],
  "intro": [
   [
    "Josh",
    "Alright, Jake?"
   ],
   [
    "Josh",
    "You chasing that bird?"
   ],
   [
    "Josh",
    "Come on, then. Let’s see what you’ve got."
   ],
   [
    "Jake",
    "Right. Ears back."
   ],
   [
    "Josh",
    "Bet you can’t keep up."
   ]
  ],
  "outro": [
   [
    "Josh",
    "Not bad for an old boy."
   ],
   [
    "Jake",
    "Could’ve gone faster."
   ],
   [
    "Josh",
    "Go on. See if Brendan’s actually awake."
   ]
  ],
  "layout": [
   [
    230,
    22,
    100,
    "ramp",
    "bounce"
   ],
   [
    390,
    31,
    54,
    "tyre"
   ],
   [
    550,
    37,
    100,
    "ramp",
    "bounce"
   ],
   [
    700,
    68,
    90,
    "lowwall",
    "oneway"
   ],
   [
    920,
    24,
    85,
    "ramp",
    "boost"
   ],
   [
    1120,
    30,
    50,
    "tyre"
   ],
   [
    1300,
    24,
    98,
    "ramp",
    "bounce"
   ],
   [
    1770,
    29,
    70,
    "tyre"
   ],
   [
    1980,
    38,
    105,
    "ramp",
    "boost"
   ],
   [
    2250,
    24,
    65,
    "tyre",
    "oneway"
   ],
   [
    2430,
    31,
    80,
    "ramp",
    "bounce"
   ]
  ],
  "secret": [
   742,
   72,
   "Four-Paw Drive"
  ],
  "objects": [],
  "hazardLayout": [],
  "clueLayout": [],
  "events": [
   [
    610,
    "Josh",
    "Keep to the ramps, mate."
   ],
   [
    1000,
    "Jake",
    "Four-paw drive."
   ]
  ],
  "tip": "Zoomies through the foam barrier"
 },
 {
  "name": "Bark to the Beat",
  "place": "BRENDAN’S STUDIO",
  "theme": "studio",
  "length": 2100,
  "cast": [
   "Brendan"
  ],
  "gates": [
   {
    "x": 1450,
    "kind": "bark",
    "label": "Collect three samples, then bark",
    "speech": [
     [
      "Brendan",
      "Alright, mate. You’re not doing the vocals twice."
     ],
     [
      "Brendan",
      "There he goes. Dave’s got all sorts of gadgets. Try him."
     ]
    ]
   }
  ],
  "intro": [
   [
    "Brendan",
    "Oh, is that daylight under the curtains?"
   ],
   [
    "Brendan",
    "Nearly noon, is it?"
   ],
   [
    "Brendan",
    "Horrible."
   ],
   [
    "Brendan",
    "Give me a couple of barks so I know where you are."
   ],
   [
    "Brendan",
    "If you’re staying, you’re doing backing vocals."
   ]
  ],
  "outro": [
   [
    "Brendan",
    "Shut the curtains on your way out."
   ]
  ],
  "layout": [
   [
    240,
    32,
    75,
    "speaker",
    "beat"
   ],
   [
    380,
    58,
    80,
    "speaker",
    "oneway"
   ],
   [
    580,
    28,
    62,
    "keyboard"
   ],
   [
    745,
    45,
    84,
    "junk",
    "oneway"
   ],
   [
    985,
    34,
    76,
    "speaker",
    "beat"
   ],
   [
    1160,
    30,
    85,
    "keyboard"
   ],
   [
    1710,
    32,
    66,
    "speaker",
    "beat"
   ]
  ],
  "secret": [
   1460,
   0,
   "Platinum Recording Artist"
  ],
  "objects": [],
  "hazardLayout": [
   [
    1760,
    "wave"
   ]
  ],
  "clueLayout": [
   [
    337,
    13
   ],
   [
    870,
    13
   ],
   [
    1265,
    13
   ]
  ],
  "events": [
   [
    600,
    "Brendan",
    "Come round to the mic when you’re ready."
   ]
  ],
  "tip": "Collect three samples, then bark"
 },
 {
  "name": "Dave and Ian’s Brick Kingdom",
  "place": "DAVE’S GAMING ROOM",
  "theme": "brick",
  "length": 2200,
  "cast": [
   "Dave",
   "Ian"
  ],
  "gates": [
   {
    "x": 1480,
    "kind": "bark",
    "label": "Collect three building bricks",
    "speech": [
     [
      "Dave",
      "Blue first. Dad, press that red one down.",
      "calm"
     ],
     [
      "Ian",
      "I used to build bridges. Couldn’t get over it.",
      "laughing"
     ],
     [
      "Dave",
      "There. That should hold.",
      "happy"
     ],
     [
      "Ian",
      "Look at that, Dave. You’ve made it work. Nice one, son.",
      "proud"
     ]
    ]
   }
  ],
  "intro": [
   [
    "Ian",
    "This wheel won’t go on. I’m following the instructions and everything.",
    "puzzled"
   ],
   [
    "Dave",
    "Dad. They’re upside down.",
    "concerned"
   ],
   [
    "Ian",
    "So’s the car. I planned that.",
    "cheeky"
   ],
   [
    "Ian",
    "Oh! All right, Jake? Where’s your strawberry?",
    "surprised"
   ],
   [
    "Jake",
    "A seagull nicked it.",
    "concerned"
   ],
   [
    "Ian",
    "Hang on, Dave. What about your garden camera?",
    "friendly"
   ],
   [
    "Dave",
    "It might’ve caught him. It’s on the other side of the bridge.",
    "calm"
   ],
   [
    "Dave",
    "Find three bricks and we’ll finish it. Blue one’s on the lift.",
    "happy"
   ]
  ],
  "outro": [
   [
    "Dave",
    "Think he liked the bridge, Dad?",
    "happy"
   ],
   [
    "Ian",
    "Well, he crossed it. That’s a glowing review from Jake.",
    "cheeky"
   ]
  ],
  "layout": [
   [
    230,
    24,
    75,
    "brick"
   ],
   [
    370,
    45,
    80,
    "brick",
    "oneway"
   ],
   [
    550,
    29,
    100,
    "brick",
    "move"
   ],
   [
    790,
    29,
    85,
    "controller",
    "boost"
   ],
   [
    1030,
    31,
    77,
    "brick"
   ],
   [
    1190,
    48,
    80,
    "brick",
    "oneway"
   ],
   [
    1630,
    32,
    90,
    "brick",
    "bridge"
   ],
   [
    1760,
    37,
    95,
    "brick",
    "bridge"
   ],
   [
    1920,
    23,
    65,
    "brick"
   ]
  ],
  "secret": [
   1230,
   50,
   "Piece of Cake"
  ],
  "objects": [],
  "hazardLayout": [
   [
    1850,
    "robot"
   ]
  ],
  "clueLayout": [
   [
    325,
    13
   ],
   [
    690,
    13
   ],
   [
    1130,
    13
   ]
  ],
  "events": [],
  "tip": "Collect three building bricks"
 },
 {
  "name": "Dev’s Cheat Day",
  "place": "THE GYM",
  "theme": "gym",
  "length": 2000,
  "cast": [
   "Dev"
  ],
  "gates": [
   {
    "x": 1280,
    "kind": "dash",
    "label": "Dash through the foam weights",
    "speech": [
     [
      "Dev",
      "Absolute unit."
     ],
     [
      "Jake",
      "Finished."
     ]
    ]
   }
  ],
  "intro": [
   [
    "Dev",
    "What do you reckon, mate?"
   ],
   [
    "Jake",
    "Needs a haircut."
   ],
   [
    "Dev",
    "Nah, not for you."
   ],
   [
    "Dev",
    "These are for bulking."
   ],
   [
    "Dev",
    "Come on, let’s see your cardio."
   ]
  ],
  "outro": [
   [
    "Dev",
    "Oi! That was a full bag!"
   ],
   [
    "Dev",
    "Go get him."
   ]
  ],
  "layout": [
   [
    180,
    20,
    120,
    "treadmill",
    "boost"
   ],
   [
    365,
    30,
    68,
    "ball",
    "bounce"
   ],
   [
    530,
    42,
    100,
    "bench"
   ],
   [
    745,
    26,
    90,
    "treadmill",
    "move"
   ],
   [
    930,
    28,
    65,
    "weight"
   ],
   [
    1070,
    20,
    74,
    "ball",
    "bounce"
   ],
   [
    1510,
    28,
    85,
    "weight"
   ],
   [
    1690,
    35,
    78,
    "bench"
   ]
  ],
  "secret": [
   880,
   0,
   "Absolute Unit"
  ],
  "objects": [],
  "hazardLayout": [],
  "clueLayout": [],
  "events": [
   [
    815,
    "Dev",
    "That’s a proper warm-up."
   ]
  ],
  "tip": "Dash through the foam weights"
 },
 {
  "name": "Dancing with Jake",
  "place": "THEATRE",
  "theme": "stage",
  "length": 1700,
  "cast": [
   "George",
   "Katie"
  ],
  "gates": [
   {
    "x": 1050,
    "kind": "dance",
    "label": "Dance with George",
    "speech": [
     [
      "George",
      "That was actually quite good!"
     ],
     [
      "George",
      "Right, that was the warm-up."
     ],
     [
      "Jake",
      "That was the show."
     ]
    ]
   }
  ],
  "intro": [
   [
    "George",
    "Hello, mate! You joining in?"
   ],
   [
    "George",
    "Come on. Even you can do that."
   ],
   [
    "George",
    "Start on the light. I’ll count you in."
   ],
   [
    "Katie",
    "I’ll mark my page for this."
   ],
   [
    "George",
    "What’s up there?"
   ],
   [
    "George",
    "Oh! Well, let’s get his attention."
   ]
  ],
  "outro": [
   [
    "George",
    "Cheers for that, then!"
   ]
  ],
  "layout": [
   [
    210,
    24,
    90,
    "stagebox"
   ],
   [
    390,
    42,
    85,
    "stagebox",
    "move"
   ],
   [
    560,
    26,
    70,
    "stagebox",
    "beat"
   ],
   [
    710,
    45,
    100,
    "stage",
    "oneway"
   ],
   [
    1320,
    24,
    80,
    "stage"
   ]
  ],
  "secret": [
   1050,
   0,
   "Natural Performer"
  ],
  "objects": [],
  "hazardLayout": [],
  "clueLayout": [],
  "events": [
   [
    660,
    "George",
    "Copy me, Jake."
   ]
  ],
  "tip": "Dance with George"
 },
 {
  "name": "Who Let the Dog In?",
  "place": "MALI & MUM’S HOUSE",
  "theme": "teen",
  "length": 1850,
  "cast": [
   "Mali",
   "Mum"
  ],
  "gates": [
   {
    "x": 1210,
    "kind": "bark",
    "label": "Find the seagull’s feather",
    "speech": [
     [
      "Mali",
      "Is this what you’re looking for?"
     ],
     [
      "Mali",
      "It’s a feather. Calm down."
     ],
     [
      "Mali",
      "Go on, then."
     ]
    ]
   }
  ],
  "intro": [
   [
    "Mali",
    "No."
   ],
   [
    "Mali",
    "Still no."
   ],
   [
    "Mali",
    "What do you want?"
   ],
   [
    "Mum",
    "Mali? Is that a dog?"
   ],
   [
    "Mali",
    "Unfortunately."
   ],
   [
    "Mum",
    "Mali, please get him away from my feet!"
   ],
   [
    "Mali",
    "Mum, he’s literally the size of a cushion."
   ],
   [
    "Jake",
    "Finally."
   ],
   [
    "Mali",
    "Don’t touch my stuff."
   ]
  ],
  "outro": [
   [
    "Mali",
    "Idiot."
   ],
   [
    "Mum",
    "Has he gone?"
   ],
   [
    "Mali",
    "Yeah, Mum."
   ],
   [
    "Mum",
    "MALI!"
   ]
  ],
  "layout": [
   [
    190,
    27,
    100,
    "pillow",
    "bounce"
   ],
   [
    350,
    48,
    110,
    "shelf",
    "oneway"
   ],
   [
    570,
    26,
    65,
    "laundry"
   ],
   [
    760,
    31,
    105,
    "pillow",
    "bounce"
   ],
   [
    950,
    42,
    85,
    "lowcabinet"
   ],
   [
    1420,
    22,
    75,
    "laundry"
   ]
  ],
  "secret": [
   405,
   0,
   "Lost Property"
  ],
  "objects": [],
  "hazardLayout": [],
  "clueLayout": [],
  "events": [
   [
    350,
    "Mali",
    "They’re clean."
   ]
  ],
  "tip": "Find the seagull’s feather"
 },
 {
  "name": "Walkies & Play Up Pompey",
  "place": "THE PARK",
  "theme": "park",
  "length": 2350,
  "cast": [
   "Louisa",
   "Amaya",
   "Ralph",
   "Adam",
   "Franklin",
   "Bob"
  ],
  "gates": [
   {
    "x": 1740,
    "kind": "football",
    "label": "Nose the football into the goal",
    "speech": [
     [
      "Franklin",
      "GOAL!"
     ],
     [
      "Bob",
      "Get him signed for Pompey!"
     ],
     [
      "Bob",
      "That bird was on my roof earlier."
     ],
     [
      "Adam",
      "Back again, is it?"
     ],
     [
      "Bob",
      "Left something down the path."
     ],
     [
      "Bob",
      "Come on. I know where that bird’s been going."
     ]
    ]
   }
  ],
  "intro": [
   [
    "Louisa",
    "Oh, hello, Jake!"
   ],
   [
    "Amaya",
    "Jake!"
   ],
   [
    "Jake",
    "Bit busy, mate."
   ],
   [
    "Louisa",
    "There they go."
   ]
  ],
  "outro": [
   [
    "Adam",
    "We’ll have to get another game in before Australia."
   ],
   [
    "Franklin",
    "With Jake as well!"
   ],
   [
    "Louisa",
    "Come on, Ralph. Leave Jake to it."
   ]
  ],
  "layout": [
   [
    240,
    25,
    80,
    "log"
   ],
   [
    430,
    18,
    80,
    "shelf",
    "splash"
   ],
   [
    650,
    36,
    105,
    "bench"
   ],
   [
    880,
    23,
    70,
    "log"
   ],
   [
    1120,
    18,
    80,
    "shelf",
    "splash"
   ],
   [
    2020,
    24,
    75,
    "bench"
   ]
  ],
  "secret": [
   1480,
   0,
   "Pompey’s New Signing"
  ],
  "objects": [],
  "hazardLayout": [
   [
    970,
    "squirrel"
   ]
  ],
  "clueLayout": [],
  "events": [
   [
    1200,
    "Franklin",
    "Jake! Come and play!"
   ],
   [
    1260,
    "Adam",
    "Get him in goal."
   ],
   [
    1320,
    "Bob",
    "Go on, boy!"
   ],
   [
    1380,
    "Franklin",
    "You can take the penalty!"
   ],
   [
    1440,
    "Jake",
    "Right."
   ]
  ],
  "tip": "Nose the football into the goal"
 },
 {
  "name": "Bob’s Lost Kingdom & The Seagull King",
  "place": "BOB’S HOUSE & THE BEACH",
  "theme": "beach",
  "length": 3100,
  "cast": [
   "Bob",
   "Sandie",
   "Seagull King"
  ],
  "gates": [
   {
    "x": 1380,
    "kind": "bark",
    "label": "Find Bob’s binoculars",
    "speech": [
     [
      "Bob",
      "There they are! Exactly where I thought they were."
     ],
     [
      "Bob",
      "Well, that’s a bloody cheek."
     ],
     [
      "Bob",
      "That’s my other pair of binoculars!"
     ],
     [
      "Bob",
      "Come on. Through the back, down to the seafront."
     ]
    ]
   }
  ],
  "intro": [
   [
    "Bob",
    "Come in. Mind that box."
   ],
   [
    "Bob",
    "And that one."
   ],
   [
    "Jake",
    "Good grief."
   ],
   [
    "Bob",
    "I’ve got some binoculars somewhere. We’ll be able to see where that bird’s nesting."
   ],
   [
    "Bob",
    "Have a look round the old telly."
   ],
   [
    "Bob",
    "It packed up years ago."
   ],
   [
    "Bob",
    "I kept the remote, mind."
   ],
   [
    "Bob",
    "Have a look over there, Jake. They’re probably underneath something."
   ]
  ],
  "outro": [
   [
    "Sandie",
    "You silly old boy. All that for your strawberry."
   ],
   [
    "Sandie",
    "Oh, is that for me?"
   ],
   [
    "Sandie",
    "Apparently not."
   ],
   [
    "Jake",
    "Home now?"
   ],
   [
    "Sandie",
    "Come on, baby. You’ve had enough adventures for today."
   ]
  ],
  "layout": [
   [
    180,
    25,
    80,
    "box"
   ],
   [
    320,
    42,
    90,
    "crate",
    "crumble"
   ],
   [
    480,
    55,
    75,
    "junk",
    "oneway"
   ],
   [
    650,
    32,
    76,
    "box",
    "crumble"
   ],
   [
    810,
    30,
    100,
    "cushion",
    "bounce"
   ],
   [
    1020,
    38,
    85,
    "junk"
   ],
   [
    1200,
    27,
    74,
    "crate"
   ],
   [
    1660,
    29,
    90,
    "crate",
    "crumble"
   ],
   [
    1880,
    25,
    75,
    "log"
   ],
   [
    2080,
    28,
    78,
    "lowwall"
   ]
  ],
  "secret": [
   520,
   58,
   "Might Come in Handy"
  ],
  "objects": [],
  "hazardLayout": [],
  "clueLayout": [],
  "events": [
   [
    570,
    "Bob",
    "Careful! There’s good stuff in there."
   ],
   [
    760,
    "Bob",
    "Put that by the others, would you?"
   ]
  ],
  "tip": "Find Bob’s binoculars"
 }
];
const BEACH_DIALOGUE=[
 ['Paul','There it is! I’ve bought another one now.','happy'],['Bob','I’ll have that one, then.','amused'],
 ['Dev','He’s eaten all the good ones.','surprised'],['Brendan','That’s a decent sound, actually.','happy'],
 ['George','Still got it!','happy'],['Ian','That routine was brilliant, George. I’d have put my back out.','proud'],
 ['Dave','Look. I made you.','happy'],['Jake','Bit small.'],
 ['Ian','Well, Jake. That was a fruitful adventure.','cheeky'],['Katie','Ian.','concerned'],
 ['Franklin','Come on, Jake!','excited'],['Mali','You’re actually quite cute when you’re quiet.','amused'],
 ['Mali','Never mind.','unimpressed']
];
const INVOICE_DIALOGUE=[
 ['Adrian','Right. I’ve finished the calculations.','unimpressed'],['Adrian','That does not include my time.','unimpressed'],
 ['Sandie','Adrian.','gentle'],['Adrian','I’ll put it through as a loss.','happy']
];
const FINALE=[...BEACH_DIALOGUE,...INVOICE_DIALOGUE,['Grandma','Emma.','concerned'],['Grandma','He’s on my ironing again.','laughing']];
