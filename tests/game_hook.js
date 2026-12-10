// Included only in an explicit test build.
window.__test = {
    snapshot: () => ({
        state, idx, x:p?.x, y:p?.y, vx:p?.vx, vy:p?.vy, ground:p?.ground,
        cam, gate:gate?.done, dialog:!!dialog, line:dialog?.i, paused, dance:dance?.i,
        boss:boss?.hp, bossPhase:boss?.phase, bossIntroduced:boss?.introduced, damage, treats,
        checkpoint, clueCount, runSeconds, endingChoice, failed, assist,
        rate:frameRate(), options:{...options}, secrets:[...secrets], achievements:[...achievements],
        input:[...keys.values(), ...held.values()], bubble:dialogueBubble?.line,
    }),
    skip: finishDialogue,
    load: loadLevel,
    next: nextLine,
    level: () => world,
    ball: () => ball,
    boss: () => boss,
    action: (kind, hold=false) => {
        if (kind==='jump') testJump=hold;
        action(kind);
    },
    move: (dir) => {
        if (dir) keys.set('test',dir);
        else keys.delete('test');
    },
    step: (count=1) => {
        for (let i=0;i<count;i++) update(STEP);
    },
    place: (x,y=FLOOR,vx=0,vy=0) => {
        Object.assign(p,{x,y,vx,vy,ground:y===FLOOR,support:null,inv:0,dash:0,dashCD:0,bark:0,coyote:0,jumpBuffer:0});
        cam=clamp(x-156,0,world.length-W);
        snapRender();
    },
    draw: () => renderFrame(1),
    fail: resetPlayer,
    save: saveProgress,
    frame: tickFrame,
    resetClock: () => {resetClock();automaticRate=60;},
    audio: () => AUDIO.status(),
};
