// Produce the reader's script from the same lines the game loads.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const context = vm.createContext({});
for (const file of ['levels.js', 'dialogue-art.js', 'chapters.js']) {
    vm.runInContext(read(file), context, {filename: file});
}
const {
    LEVELS, CHAPTER_STOPS, CAMERA_HANDOFF, IAN_JOKES, RETURN_ITEMS, NARRATIVE_REACTIONS,
    FLAT_CAREFUL_OUTRO, FLAT_DAMAGE_OUTRO, RACE_WIN_OUTRO, DANCE_RECOVERY, FOOTBALL_SKILLED,
    BOSS_INTRO, BEACH_DIALOGUE, INVOICE_DIALOGUE, IRONING_DIALOGUE,
    CHECKPOINT_RETRY, NIGHT_TITLE, CREDIT_SCENES, CREDIT_GAG, RALPH_MEET, RALPH_PLAY, RALPH_STAY,
} = vm.runInContext(`({
    LEVELS, CHAPTER_STOPS, CAMERA_HANDOFF, IAN_JOKES, RETURN_ITEMS, NARRATIVE_REACTIONS,
    FLAT_CAREFUL_OUTRO, FLAT_DAMAGE_OUTRO, RACE_WIN_OUTRO, DANCE_RECOVERY, FOOTBALL_SKILLED,
    BOSS_INTRO, BEACH_DIALOGUE, INVOICE_DIALOGUE, IRONING_DIALOGUE,
    CHECKPOINT_RETRY, NIGHT_TITLE, CREDIT_SCENES, CREDIT_GAG, RALPH_MEET, RALPH_PLAY, RALPH_STAY
})`, context);
const cast = JSON.parse(read('assets/approved_cast/runtime.json'));
const speakerLabel = name => ({
    Mum: 'Precious', Jake: 'Jake — thoughts', Ralph: 'Ralph — thoughts', 'Seagull King': 'Seagull King — squawks',
})[name] ?? name;
const output = [
    '# Operation Strawberry · The Dialogue Script',
    '',
    'Version 1.5 · Narrative Edition',
    '',
    'Jake and Ralph’s thoughts and the Seagull King’s squawks are interpreted for the player. The family hear animal sounds and respond to what the animals do.',
    '',
    'Short reactions are listed by trigger. Skipping or exploring can change which lines a player hears.',
    '',
];

function validate([speaker, words, mood]) {
    assert.ok(words?.length, `Missing words for ${speaker}`);
    assert.ok(cast[speaker.toLowerCase()] || speaker === 'Seagull King', `Unknown speaker ${speaker}`);
    if (mood) {
        assert.ok(cast[speaker.toLowerCase()]?.expressions[mood], `${speaker} has no ${mood} portrait in “${words}”`);
    }
}

function heading(level, words) { output.push(`${'#'.repeat(level)} ${words}`, ''); }

function lines(entries, cues = []) {
    for (let i = 0; i < entries.length; i++) {
        const line = entries[i];
        validate(line);
        const [speaker, words] = line;
        const cue = cues[i] ? ` *(${cues[i]})*` : '';
        output.push(`**${speakerLabel(speaker)}**${cue} — ${words}`, '');
    }
}

const triggers = {
    ironing: 'The ironing-board secret', basketball: 'TV Time', lightDamage: 'First breakage is modest',
    expensiveDamage: 'First breakage costs £250 or more', secondDamage: 'Second breakage',
    sandieDamage: 'Third breakage', knock: 'First bark at the curtains', keyboard: 'First note on the keyboard',
    vocal: 'First vocal take', encore: 'Platinum Recording Artist', trolley: 'Trolley starts moving',
    brickDog: 'The miniature brick dog secret', cardioRetry: 'A missed jump on the treadmill',
    gymPhoto: 'Absolute Unit', danceRetry: 'First missed performance input', sock: 'Jake picks up the sock',
    barking: 'Third bark by Mali', ralph: 'Ralph and Jake finish their greeting', remote: 'The remote-control secret',
    arena: 'The fight begins', firstHit: 'First successful hit', secondHit: 'Second successful hit',
    recovered: 'Jake physically recovers the toy',
};
const cameraSequence = [...CHAPTER_STOPS[4].filter(([id]) => id === 'camera')
    .map(([, , , , , speaker, words]) => [speaker, words, 'surprised']), CAMERA_HANDOFF];

for (const [index, chapter] of LEVELS.entries()) {
    heading(2, `${index + 1}. ${chapter.name}`);
    heading(3, index === 0 ? 'Opening cinematic' : 'Arrival');
    const opening = [];
    opening[0] = 'Grandma irons';
    opening[5] = 'Sandie greets Jake';
    opening[7] = 'Jake sees the gull taking the toy';
    opening[9] = 'Title reveal';
    opening[12] = 'Paul checks his hands';
    lines(chapter.intro, index === 0 ? opening : []);
    const actions = [
        ...CHAPTER_STOPS[index].map(([id, x, , instruction, , name, words]) => ({
            x: id === 'feed' ? 1120 : x, instruction, id, lines: id === 'camera' ? cameraSequence : [[name, words]],
        })),
        ...chapter.events.map(([x, name, words]) => ({x, instruction: 'Passing comment', lines: [[name, words]]})),
        ...chapter.gates.filter(gate => gate.speech?.length).map((gate) => ({
            x: gate.x, instruction: `Objective · ${gate.label}`, lines: gate.speech, id: 'gate',
        })),
    ];
    heading(3, 'Objectives and passing comments');
    for (const action of actions.sort((a, b) => a.x - b.x)) {
        output.push(`*${action.instruction}*`, '');
        lines(action.lines);
        if (action.id === 'ralph') lines(RALPH_MEET);
        if (action.id === 'goodbye') lines(RALPH_STAY);
        if (action.id === 'gate' && index === 6) {
            output.push('*If Jake misses a cue and finishes the performance*', '');
            lines(DANCE_RECOVERY);
        }
        if (action.id === 'gate' && index === 8) {
            output.push('*If Jake scores with a skilful shot*', '');
            lines(FOOTBALL_SKILLED);
        }
    }
    if (index === 4) {
        heading(3, 'Ian’s optional jokes');
        IAN_JOKES.forEach((joke, i) => {
            output.push(`*Conversation ${i + 1}*`, '');
            lines(joke);
        });
    }
    if (index === 9) {
        heading(3, 'The Seagull King');
        lines(BOSS_INTRO);
    }
    const reactions = Object.entries(NARRATIVE_REACTIONS[index + 1] ?? {});
    if (reactions.length) heading(3, 'Optional and conditional reactions');
    for (const [key, reaction] of reactions) {
        assert.ok(triggers[key], key);
        lines([reaction], [triggers[key]]);
    }
    if (index === 8) {
        heading(3, 'Optional greeting by the bench');
        lines(RALPH_PLAY);
    }
    if (index === 9) {
        for (const {label, speaker, words} of RETURN_ITEMS) lines([[speaker, words]], [label]);
    }
    heading(3, 'Departure');
    if (index === 1) {
        output.push('*If Jake breaks something*', '');
        lines(FLAT_DAMAGE_OUTRO);
        output.push('*If Jake leaves without causing damage*', '');
        lines(FLAT_CAREFUL_OUTRO);
    } else if (index === 2) {
        output.push('*Josh wins*', '');
        lines(chapter.outro);
        output.push('*Jake wins*', '');
        lines(RACE_WIN_OUTRO);
    } else {
        lines(chapter.outro);
    }
}

heading(2, 'Checkpoint recovery');
lines([CHECKPOINT_RETRY], ['First time Jake runs out of hearts in a chapter']);

heading(2, 'Epilogue');
heading(3, 'Beach reunion');
lines(BEACH_DIALOGUE);
heading(3, 'The invoice');
lines(INVOICE_DIALOGUE);
heading(3, 'Back at House 44');
lines(IRONING_DIALOGUE);
heading(3, 'Bedtime and Operation Complete');
output.push(`*Jake sleeps beside the strawberry. On screen* — ${NIGHT_TITLE}`, '');
const html = read('index.template.html');
const [results] = html.match(/<p>One strawberry[^<]*<\/p>/) ?? [];
assert.ok(results, 'Missing Operation Complete copy');
output.push(`*Results* — ${results.slice(3, -4)}`, '');
output.push(`*All secrets found* — ${html.match(/id="bonusEnd" hidden>([^<]*)/)[1]}`, '');
heading(3, 'Credits');
for (const credit of CREDIT_SCENES) {
    validate(credit);
    output.push(`**${credit[0] === 'Mum' ? 'Precious' : credit[0]}** — ${credit[1]}`, '');
}
output.push(`**${CREDIT_GAG[0]}** — ${CREDIT_GAG[1]}`, '');
process.stdout.write(output.join('\n'));
