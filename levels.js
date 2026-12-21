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
      "Van keys. Right. I’ll put them somewhere they can’t get lost.",
      "attentive"
     ],
     [
      "Jake",
      "I give him till lunch.",
      "calm"
     ],
     [
      "Sandie",
      "He’s heading towards our flat. Paul, can we get a lift?",
      "gentle"
     ]
    ]
   }
  ],
  "intro": [
   [
    "Grandma",
    "Emma, would you lift him? The crease is in the shape of a dog.",
    "concerned"
   ],
   [
    "Emma",
    "He’s got three beds. I washed the covers on all of them yesterday.",
    "calm"
   ],
   [
    "Jake",
    "And I appreciate the effort.",
    "calm"
   ],
   [
    "Paul",
    "Has anyone seen my tape measure?",
    "attentive"
   ],
   [
    "Emma",
    "Were you using it to see how big his fourth bed needed to be?",
    "laughing"
   ],
   [
    "Sandie",
    "Where’s Jakey?",
    "happy"
   ],
   [
    "Jake",
    "Right. Everyone else can carry on.",
    "excited"
   ],
   [
    "Jake",
    "That’s a very confident walk for someone on my patio."
   ],
   [
    "Jake",
    "Excuse me. You’ve picked up the wrong strawberry.",
    "surprised"
   ],
   [
    "Sandie",
    "Oh, Jakey. I heard it squeak. I saw him take it.",
    "surprised"
   ],
   [
    "Paul",
    "Right, I’ll get the van. Who’s moved my keys?",
    "concerned"
   ],
   [
    "Grandma",
    "Where did you leave them?",
    "calm"
   ],
   [
    "Paul",
    "I’ve already had this conversation with myself. It didn’t help.",
    "unimpressed"
   ],
   [
    "Emma",
    "Try the toolbox. I laid the van keys beside it yesterday.",
    "happy"
   ],
   [
    "Sandie",
    "Come on, my old man. We’ll have a look together.",
    "gentle"
   ]
  ],
  "outro": [
   [
    "Paul",
    "There’s a clean seat. I’d like there to still be a clean seat when we get there.",
    "unimpressed"
   ],
   [
    "Jake",
    "I won’t be using the seat. I’ll be using Paul.",
    "happy"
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
    563,
    34,
    58,
    "sidetable"
   ],
   [
    722,
    24,
    76,
    "toolbox"
   ],
   [
    810,
    35,
    65,
    "footstool"
   ],
   [
    1260,
    26,
    58,
    "laundry"
   ],
   [
    1500,
    24,
    100,
    "sideboard"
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
    "That pile’s for people with drawers."
   ],
   [
    1250,
    "Jake",
    "It’s got a cable. It can’t go far."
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
      "That’s Josh out on the course. He might be able to keep up with it.",
      "happy"
     ],
     [
      "Jake",
      "I’ll let him try.",
      "excited"
     ]
    ]
   }
  ],
  "intro": [
   [
    "Adrian",
    "Shoes off. He can keep his on. I’ve given up.",
    "unimpressed"
   ],
   [
    "Sandie",
    "There he is. Look at his face.",
    "gentle"
   ],
   [
    "Adrian",
    "Look at the size of him. Big boy.",
    "happy"
   ],
   [
    "Sandie",
    "Hey, he’s fluffy!",
    "happy"
   ],
   [
    "Jake",
    "Finally, a witness.",
    "calm"
   ],
   [
    "Sandie",
    "The gull’s out back. That’s his strawberry you can hear.",
    "concerned"
   ],
   [
    "Adrian",
    "Right. Can we do this with the same number of vases we started with?",
    "concerned"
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
    458,
    42,
    70,
    "lowcabinet"
   ],
   [
    535,
    28,
    56,
    "sidetable"
   ],
   [
    685,
    26,
    62,
    "sidetable"
   ],
   [
    747,
    12,
    84,
    "rug",
    "oneway"
   ],
   [
    980,
    108,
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
    1021,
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
    "Bark by the fan, then steer towards the top shelf."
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
    "All right? You look like you’re about to report a crime.",
    "happy"
   ],
   [
    "Josh",
    "I saw the bird cut across the course. I’ll show you where he went.",
    "smirk"
   ],
   [
    "Jake",
    "Good. I’ve been running into the wind to make it fair.",
    "calm"
   ],
   [
    "Josh",
    "One run. You bark, I’ll start the countdown.",
    "happy"
   ]
  ],
  "outro": [
   [
    "Josh",
    "I had you on the straights. All right, there weren’t many straights.",
    "smirk"
   ],
   [
    "Jake",
    "I was saving my legs for something I actually want.",
    "calm"
   ],
   [
    "Josh",
    "He went towards Brendan’s. If the curtains are shut, he’s in.",
    "happy"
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
    2299,
    24,
    65,
    "tyre"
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
   29,
   "Four-Paw Drive"
  ],
  "objects": [],
  "hazardLayout": [],
  "clueLayout": [],
  "events": [
   [
    610,
    "Josh",
    "Let the ramp do the jump."
   ],
   [
    1000,
    "Jake",
    "He brought a motorbike. That’s quite sweet, really."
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
      "I put the squeak right after your bark. Listen.",
      "happy"
     ],
     [
      "Brendan",
      "That’s annoying. It’s going to be in my head all day.",
      "unimpressed"
     ],
     [
      "Jake",
      "I’d like a copy for the van.",
      "happy"
     ]
    ]
   }
  ],
  "intro": [
   [
    "Brendan",
    "I thought you were the bloke with the microphone stand.",
    "concerned"
   ],
   [
    "Brendan",
    "Actually, I’m one noise short. Fancy making it?",
    "calm"
   ],
   [
    "Jake",
    "Depends what you’re offering.",
    "calm"
   ],
   [
    "Brendan",
    "Biscuit? Right. We’ll call it a session fee.",
    "happy"
   ]
  ],
  "outro": [
   [
    "Brendan",
    "Dave’s got a camera on the garden. Try him.",
    "calm"
   ],
   [
    "Brendan",
    "If anyone asks, we agreed one biscuit and no interviews.",
    "happy"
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
    405,
    58,
    80,
    "acoustic",
    "decor"
   ],
   [
    580,
    28,
    62,
    "keyboard"
   ],
   [
    739,
    45,
    84,
    "electric",
    "decor"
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
    "bass",
    "decor"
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
    "Come round to the mic when you’ve finished playing the keys."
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
      "Hold that end down, Dad. I’m putting the red one in.",
      "calm"
     ],
     [
      "Ian",
      "With the instructions the right way up, I’m surprised you still need me.",
      "cheeky"
     ],
     [
      "Dave",
      "Your end’s the one that keeps lifting.",
      "concerned"
     ],
     [
      "Ian",
      "There. That’s a lovely bit of work, Dave.",
      "proud"
     ]
    ]
   }
  ],
  "intro": [
   [
    "Ian",
    "The wheel’s missing a hole. I don’t think that’s on me.",
    "puzzled"
   ],
   [
    "Dave",
    "You’re trying to put it on the roof.",
    "concerned"
   ],
   [
    "Ian",
    "Oh good. It looked high, even for a four-by-four.",
    "cheeky"
   ],
   [
    "Ian",
    "Look who’s here. He normally brings his strawberry.",
    "friendly"
   ],
   [
    "Dave",
    "The bird might be on my garden camera. It’s across the workshop.",
    "calm"
   ],
   [
    "Dave",
    "I need three bricks for the bridge. Blue one first, on the lift.",
    "happy"
   ]
  ],
  "outro": [
   [
    "Dave",
    "We could make it fold away next time.",
    "happy"
   ],
   [
    "Ian",
    "Let’s wait till he’s off it before we start taking notes.",
    "friendly"
   ]
  ],
  "layout": [
   [
    260,
    24,
    75,
    "brick_car"
   ],
   [
    375,
    45,
    80,
    "castle"
   ],
   [
    550,
    29,
    100,
    "brick",
    "move"
   ],
   [
    912,
    29,
    85,
    "trail"
   ],
   [
    1017,
    31,
    77,
    "brick_bin"
   ],
   [
    1190,
    48,
    80,
    "castle"
   ],
   [
    1585,
    24,
    95,
    "brick",
    "bridge"
   ],
   [
    1777,
    24,
    95,
    "brick",
    "bridge"
   ],
   [
    1942,
    23,
    65,
    "brick_car"
   ]
  ],
  "secret": [
   1230,
   50,
   "Piece of Cake"
  ],
  "objects": [],
  "hazardLayout": [],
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
      "The weights are foam. I tell people that after they’ve helped me move them.",
      "laughing"
     ],
     [
      "Jake",
      "I’d like to log that as someone else’s workout.",
      "calm"
     ]
    ]
   }
  ],
  "intro": [
   [
    "Dev",
    "Go on, have a sniff. It’s an exercise ball. It isn’t food.",
    "confident"
   ],
   [
    "Jake",
    "He could’ve led with that.",
    "calm"
   ],
   [
    "Dev",
    "You can have a go on the treadmill. Nobody’s touching the sweets.",
    "determined"
   ],
   [
    "Jake",
    "I’d like to hear the other membership options.",
    "concerned"
   ]
  ],
  "outro": [
   [
    "Dev",
    "Those aren’t for sharing. Not even with other birds.",
    "surprised"
   ],
   [
    "Dev",
    "He’s taken them towards the theatre. Go on. I’ll save your place on the belt.",
    "determined"
   ]
  ],
  "layout": [
   [
    180,
    20,
    120,
    "treadmill",
    "belt"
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
    "belt"
   ],
   [
    950,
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
    1615,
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
    "That’s the warm-up. Yes, the warm-up."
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
      "You hit every cue. I can’t get people to do that.",
      "happy"
     ],
     [
      "Katie",
      "Keep that bit where he stands there waiting to be applauded.",
      "gentle"
     ],
     [
      "Jake",
      "That’s the bit I worked on.",
      "happy"
     ]
    ]
   }
  ],
  "intro": [
   [
    "George",
    "Could you stand on that mark? I’m rehearsing the entrance.",
    "happy"
   ],
   [
    "Katie",
    "You mean the mark he’s just licked?",
    "gentle"
   ],
   [
    "George",
    "Yes. I’m willing to work with that. Jump on the light and I’ll count you in.",
    "focused"
   ],
   [
    "Jake",
    "I’ll do one rehearsal. I don’t want to lose the spontaneity.",
    "calm"
   ],
   [
    "George",
    "Was that a squeak in the rig? Never mind. From the top.",
    "surprised"
   ]
  ],
  "outro": [
   [
    "George",
    "That feather’s come down through the lights. Ask Mali if she heard anything.",
    "focused"
   ],
   [
    "Katie",
    "Come on, then. I’ve got my finger on the page.",
    "gentle"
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
    382,
    42,
    85,
    "stagebox"
   ],
   [
    575,
    26,
    70,
    "stagebox"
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
    "Watch the cue. I’ll leave room for your entrance."
   ]
  ],
  "tip": "Dance with George"
 },
 {
  "name": "Who Let the Dog In?",
  "place": "MALI & PRECIOUS’S HOUSE",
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
      "Take the feather. The gull was heading for the park when I filmed it.",
      "unimpressed"
     ],
     [
      "Jake",
      "Excellent. Surveillance and a willing informant.",
      "happy"
     ],
     [
      "Mali",
      "Go on, then. I won’t tell anyone you came asking for help.",
      "amused"
     ]
    ]
   }
  ],
  "intro": [
   [
    "Mali",
    "Move your nose. I’m trying to type.",
    "unimpressed"
   ],
   [
    "Jake",
    "It’ll be quicker if I come in.",
    "calm"
   ],
   [
    "Mum",
    "Mali, is the dog in there? Can you keep him that side of the door?",
    "frightened"
   ],
   [
    "Mali",
    "Yeah. Stay there, Mum. He’s busy looking important.",
    "smirk"
   ],
   [
    "Jake",
    "At last, my reputation precedes me.",
    "happy"
   ],
   [
    "Mum",
    "Thank you, love. He can look as important as he likes from over there.",
    "happy"
   ],
   [
    "Mali",
    "I caught the squeak on my phone. Over there. Try not to unlock it with your tongue.",
    "unimpressed"
   ]
  ],
  "outro": [
   [
    "Mum",
    "Has he gone?",
    "concerned"
   ],
   [
    "Mali",
    "Yeah. He’s probably taken it as permission to come back.",
    "smirk"
   ],
   [
    "Jake",
    "I’ll go back when she’s had a chance to miss me.",
    "happy"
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
    "bed"
   ],
   [
    570,
    26,
    65,
    "footstool"
   ],
   [
    790,
    26,
    86,
    "lowcabinet"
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
   350,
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
    "That’s the clean side of the rug, if you were wondering."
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
      "It went in! Did you see, Dad?",
      "excited"
     ],
     [
      "Adam",
      "I did. He’s the only one here who’s passed to you all afternoon.",
      "happy"
     ],
     [
      "Bob",
      "We could do with him at Pompey. That gull’s been sitting on my roof, by the way.",
      "amused"
     ],
     [
      "Bob",
      "Bark by the flag down the path. Then I’ll show you where he goes.",
      "confused"
     ]
    ]
   }
  ],
  "intro": [
   [
    "Louisa",
    "Hello, Jake. Ralph, just say hello. We’re not stopping.",
    "happy"
   ],
   [
    "Amaya",
    "Dog!",
    "happy"
   ],
   [
    "Jake",
    "Ralph looks like a dog who knows where the good smells are.",
    "calm"
   ],
   [
    "Louisa",
    "We’re stopping, then.",
    "laughing"
   ]
  ],
  "outro": [
   [
    "Adam",
    "One more match before you’re taking penalties in Australia?",
    "enthusiastic"
   ],
   [
    "Franklin",
    "Can he be on my team next time?",
    "excited"
   ],
   [
    "Louisa",
    "Ralph, this way. You can both tell me what happened when you see each other later.",
    "happy"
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
    427,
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
    869,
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
    821,
    "squirrel"
   ]
  ],
  "clueLayout": [],
  "events": [
   [
    1200,
    "Franklin",
    "Dad, let him take it. He won’t put it over the hedge."
   ],
   [
    1260,
    "Adam",
    "I did that once, and there was a wind."
   ],
   [
    1320,
    "Bob",
    "Pompey could do with a bit of wind, then."
   ],
   [
    1380,
    "Franklin",
    "Bark by the ball to have a shot. I’ll get it if you miss."
   ],
   [
    1440,
    "Jake",
    "I’m appointing him my assistant."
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
      "The scarf. Of course. I put it over the lenses so I wouldn’t lose them.",
      "happy"
     ],
     [
      "Bob",
      "There he is. On the pier. See the little red thing?",
      "surprised"
     ],
     [
      "Bob",
      "Those are my spare binoculars beside it. He’s got a better system than I have.",
      "amused"
     ],
     [
      "Bob",
      "Come on, round the back. You’re all right, Jake. I know the way.",
      "happy"
     ]
    ]
   }
  ],
  "intro": [
   [
    "Bob",
    "Come in. There’s a clear run down the middle if you turn sideways.",
    "happy"
   ],
   [
    "Jake",
    "Finally. A room built to my dimensions.",
    "calm"
   ],
   [
    "Bob",
    "I can usually see the gull’s nest from here. There’s a pair of binoculars by the old telly.",
    "confused"
   ],
   [
    "Bob",
    "No, that’s where I keep the things I need to find. Try the boxes.",
    "amused"
   ],
   [
    "Bob",
    "The telly’s staying. I’ve still got the remote somewhere.",
    "happy"
   ]
  ],
  "outro": [
   [
    "Sandie",
    "Let me see. Is it all right?",
    "gentle"
   ],
   [
    "Jake",
    "It’s had a fright. I’d better carry it.",
    "concerned"
   ],
   [
    "Sandie",
    "Go on, then. Home, my old man?",
    "gentle"
   ]
  ],
  "layout": [
   [
    180,
    25,
    80,
    "books"
   ],
   [
    320,
    42,
    90,
    "box_stack"
   ],
   [
    480,
    40,
    75,
    "games"
   ],
   [
    650,
    32,
    76,
    "books"
   ],
   [
    805,
    30,
    100,
    "dollhouse"
   ],
   [
    996,
    38,
    85,
    "rocking_chair"
   ],
   [
    1190,
    27,
    74,
    "exercise_bike"
   ],
   [
    1640,
    29,
    90,
    "box_stack"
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
   38,
   "Might Come in Handy"
  ],
  "objects": [],
  "hazardLayout": [],
  "clueLayout": [],
  "events": [
   [
    570,
    "Bob",
    "That box is Christmas. Any Christmas, really."
   ],
   [
    760,
    "Bob",
    "Don’t put that down anywhere you might remember."
   ]
  ],
  "tip": "Find Bob’s binoculars"
 }
];
