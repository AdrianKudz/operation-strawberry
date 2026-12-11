// Direction for the existing script. Indices are zero-based within each scene.
// A blank entry uses the approved portrait. Runtime-only scenes carry moods
// directly in their dialogue tuples.
const SCENE_MOODS = [
 {intro:['concerned','concerned','sleepy','attentive',null,'happy','excited',null,'excited','surprised','unimpressed','surprised','attentive','unimpressed','gentle'], gate:['attentive',null,'happy'], outro:['unimpressed','happy']},
 {intro:[null,'unimpressed','unimpressed','surprised','surprised','gentle','unimpressed'],gate:['surprised',null]},
 {intro:['happy','smirk','happy',null,'smirk'],outro:['happy',null,'smirk']},
 {intro:[null,null,'unimpressed','surprised','happy'],gate:['unimpressed','happy'],outro:['unimpressed']},
 {intro:['concerned','surprised','surprised','concerned','happy',null,'happy'],gate:['happy','laughing'],outro:['surprised','happy','happy']},
 {intro:['confident',null,'confident','laughing','determined'],gate:['confident','sleepy'],outro:['surprised','determined']},
 {intro:['happy','laughing','happy','gentle','surprised','focused'],gate:['happy','laughing','sleepy'],outro:['happy']},
 {intro:['unimpressed','unimpressed','annoyed','frightened','smirk','frightened','unimpressed','happy','annoyed'],gate:['smirk','unimpressed','amused'],outro:['amused','frightened','smirk','frightened']},
 {intro:['happy','happy',null,'laughing'],gate:['excited','happy','surprised','surprised','amused','happy'],outro:['enthusiastic','excited','happy']},
 {intro:[null,null,null,'confused','surprised',null,'amused','confused'],gate:['happy','surprised','surprised','amused'],outro:['gentle','happy','laughing','sleepy','gentle']},
];

const PORTRAIT_MOODS = new WeakMap([
 [FINALE,['happy','amused','surprised','happy','happy','happy',null,'excited','amused','unimpressed','unimpressed','unimpressed','gentle','happy','concerned','laughing']],
]);
LEVELS.forEach((level,i)=>{
 const direction=SCENE_MOODS[i];
 for(const [lines,moods] of [[level.intro,direction.intro],[level.gates[0].speech,direction.gate],[level.outro,direction.outro]])
  if(lines&&moods) PORTRAIT_MOODS.set(lines,moods);
});
