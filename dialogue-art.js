/* Conditional scenes and short reactions. Speaker tuples carry portrait moods
   explicitly. Staging and sound use scene identity instead of dialogue wording. */
const FLAT_DAMAGE_OUTRO = [
 ['Adrian','I’ll send him the invoice. Presumably you deal with his post.','unimpressed'],
 ['Sandie','Can you imagine how upset he’d have to be to do all that?','gentle'],
 ['Adrian','Yes. I’ve itemised it.','concerned'],
 ['Sandie','Go on, Jakey. I’ll talk to him.','happy'],
];
const FLAT_CAREFUL_OUTRO = [
 ['Adrian','Nothing broken. I’d cleared a whole column for you.','surprised'],
 ['Sandie','You can use it for an apology.','happy'],
];
const RACE_WIN_OUTRO = [
 ['Josh','If Brendan asks, that was a warm-up.','smirk'],
 ['Jake','It’s generous of him to let me win by exactly that much.','happy'],
 ['Josh','Go on. That’s his place past the finish. Don’t tell him what you beat.','happy'],
];
const DANCE_RECOVERY = [
 ['George','I like the bit where we both pretended that was the cue.','laughing'],
 ['Katie','You got back in together. That’s the bit worth keeping.','gentle'],
 ['Jake','I’ll make it look accidental again tomorrow.','calm'],
];
const FOOTBALL_SKILLED = [
 ['Franklin','Dad, he got it in from back there!','excited'],
 ['Adam','I saw. Give him a minute before you ask him for lessons.','happy'],
 ['Bob','We could do with him at Pompey. That gull’s been sitting on my roof, by the way.','amused'],
 ['Bob','Bark by the flag down the path. Then I’ll show you where he goes.','confused'],
];
const BOSS_INTRO = [
 ['Seagull King','I claim everything the tide brings in. Also everything I bring in.'],
 ['Jake','It’s got my teeth marks in it. I can show you the ones they came from.','concerned'],
 ['Seagull King','The squeaker is my seal of office.'],
 ['Sandie','Jakey. Let him come down. You don’t need to go in the water.','gentle'],
 ['Jake','I wasn’t going in the water. I’ve got a whole other plan.','excited'],
];
const BEACH_DIALOGUE = [
 ['Franklin','He got it! Can I see? I won’t squeak it.','excited'],
 ['Sandie','Let him keep it for a minute, love.','gentle'],
 ['Paul','Anyone seen a tape measure? Don’t answer if it’s another bird.','attentive'],
 ['Bob','I’ll have a look. I know one or two places it could be.','amused'],
 ['Brendan','I got that last squeak. I’ll clear it with his agent.','happy'],
 ['Mali','Good luck. He doesn’t take calls. He licks the screen.','smirk'],
 ['Dave','You know the bridge didn’t even bend when he ran across?','happy'],
 ['Ian','Course it didn’t. You built it.','proud'],
 ['Katie','He did. I’ll witness that, if it comes to it.','gentle'],
 ['George','If there’s a next show, I’d quite like him back.','happy'],
 ['Sandie','Ask him tomorrow. Look at him. He’s nearly asleep standing up.','gentle'],
 ['Jake','I’m keeping one eye open. I’m fairly sure it’s this one.','calm'],
];
const INVOICE_DIALOGUE = [
 ['Adrian','I’ve done the invoice. There’s a column for everything.','unimpressed'],
 ['Sandie','And what does he owe you?','gentle'],
 ['Adrian','Nothing. I just wanted someone to see how nicely it all lined up.','happy'],
];
const IRONING_DIALOGUE = [
 ['Grandma','Would you look at that. He’s gone and found the warm pile again.','laughing'],
 ['Sandie','Leave him for a bit. He’s had a long day.','gentle'],
 ['Jake','So has the strawberry.','happy'],
];
const FINALE = [...BEACH_DIALOGUE,...INVOICE_DIALOGUE,...IRONING_DIALOGUE];

const CAMERA_HANDOFF = ['Ian','That’s Dev’s place. If there are sweets out, he’ll know exactly how many.','cheeky'];
const RALPH_MEET=[
 ['Ralph','Run with me. I’ve just run round that tree six times.','excited'],
 ['Jake','I’m looking for my strawberry. Try to stay focused.','concerned'],
 ['Ralph','All right. Which tree’s it behind?','surprised'],
];
const RALPH_PLAY=[
 ['Ralph','Race you to that leaf. Oh, it’s gone. Race you to the next one.','excited'],
 ['Jake','You do realise you can just let a leaf go?','concerned'],
 ['Ralph','I let the first one go. Keep up.','laughing'],
];
const RALPH_STAY=[
 ['Ralph','We get another go? Can we go the long way?','excited'],
 ['Jake','We’re going straight to the gate. You can run round me if it helps.','calm'],
];
const CHECKPOINT_RETRY = ['Jake','If anyone asks, I’ve just come back to check something.'];
const NIGHT_TITLE = 'Safe and sound.';
const CREDIT_GAG = ['One last visitor…','The gull lands outside. Jake growls in his sleep, and off it goes.'];

const NARRATIVE_REACTIONS = {
 1: {
  ironing:['Grandma','A minute ago, that was folded.'],
 },
 2: {
  basketball:['Adrian','Leave that on. I was recording it. How did you even get to it?'],
  lightDamage:['Adrian','I heard that. I’m having a little think before I turn round.'],
  expensiveDamage:['Adrian','Please tell me that was the box it came in.'],
  secondDamage:['Adrian','Right. I’m going to need the receipts.'],
  sandieDamage:['Sandie','He’s trying very hard, Adrian. Just in a different direction.'],
 },
 4: {
  knock:['Brendan','Was that the door or the track? Do it again.'],
  keyboard:['Brendan','That’s live. Carry on. I want to hear where you’re going with it.'],
  vocal:['Brendan','One more for the vocals. This time like you mean it.'],
  encore:['Brendan','Three takes. Suddenly he’s got opinions about the mix.'],
 },
 5: {
  trolley:['Dave','Follow the trolley. Please don’t make it go any faster.'],
  brickDog:['Jake','I see you’ve done me to scale. Wrong scale.'],
 },
 6: {
  cardioRetry:['Dev','Wait till the foam’s at your feet. Then jump. There’s no rush.'],
  gymPhoto:['Dev','That’s the pose. Hold it like you’ve just opened the fridge.'],
 },
 7: {
  danceRetry:['George','Hold it. Watch the cue first. We’ll take it from there.'],
 },
 8: {
  sock:['Mali','I’ve got the other one. You can keep that if you promise never to show me.'],
  barking:['Mali','I heard the first two.'],
 },
 9: {
 },
 10: {
  remote:['Bob','There it is. Try it. It might start working out of embarrassment.'],
  arena:['Sandie','I’m right here, Jakey. Watch his wings.'],
  firstHit:['Seagull King','That was a ceremonial landing.'],
  secondHit:['Sandie','He’s heading out. Use your Zoomies, then bark!'],
  recovered:['Jake','Hello. I’ve been looking everywhere for you.'],
 },
};
const CREDIT_SCENES = [
 ['Jake','Starring as the dog in charge.'],
 ['Sandie','Found him. Usually by following the noise.'],
 ['Adrian','All invoices settled in full at £0.'],
 ['Josh','Would like the race footage taken from the other angle.'],
 ['Brendan','Recorded Jake live, in as few takes as Jake would allow.'],
 ['Dave','Built the bridge. The roof is still waiting for its wheels.'],
 ['Ian','Helped with the bridge. Provided commentary without being asked.'],
 ['Dev','Rest day pending. Sweets under review.'],
 ['George','Still holding a spot on the mark.'],
 ['Mali','Would prefer the dog’s visit to stay off the record.'],
 ['Paul','Last seen choosing a safe place for his keys.'],
 ['Emma','Finally sat down with a Coke.'],
 ['Grandma','Would like her ironing board back.'],
 ['Bob','There’s room for the nest if you move the telly.'],
 ['Katie','Stayed for the bow. Found her page.'],
 ['Mum','Enjoying a perfectly reasonable amount of personal space.'],
 ['Adam','Has already picked the teams for the next match.'],
 ['Franklin','Called first go.'],
 ['Louisa','Completed a ten-minute walk. It took considerably longer.'],
 ['Amaya','Dog!'],
 ['Ralph','Available for the next walk immediately.'],
];
