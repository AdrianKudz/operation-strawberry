() => {
    const game = window.__test;
    const chapters = [];
    let previousX = 40;
    let stuck = 0;
    let started = 0;
    const sequence = ['jump','bark','jump','dash','bark'];

    // Drive the same actions as a player. All position changes come from the game.
    for (let steps = 0; steps < 18000; steps++) {
        const s = game.snapshot();
        if (s.dialog) {
            game.skip();
            continue;
        }
        if (s.idx > chapters.length || s.state === 'end') {
            chapters.push({chapter:chapters.length+1, seconds:+(s.runSeconds-started).toFixed(2)});
            started = s.runSeconds;
            previousX = 40;
            stuck = 0;
        }
        if (s.state === 'end') {
            return {passed:true, chapters, seconds:+s.runSeconds.toFixed(2), damage:s.damage, treats:s.treats};
        }
        if (s.assist) return {passed:false, reason:'assistance enabled', s, chapters};

        const level = game.level();
        const gate = level.gates[0];
        if (s.endingChoice) {
            game.action('bark');
            continue;
        }
        if (s.dance != null && !s.gate) {
            game.action(sequence[s.dance], true);
            game.step();
            continue;
        }

        game.move('right');
        if (!s.gate && Math.abs(s.x-gate.x)<88 && ['bark','dash'].includes(gate.kind)) game.action(gate.kind);
        if (!s.gate && gate.kind==='football') {
            const ball = game.ball();
            if (s.x<ball.x && ball.x-s.x<68 && ball.v<160) game.action('bark');
        }

        const boss = game.boss();
        if (boss?.hp>0 && s.x>boss.x-170) {
            game.move('');
            if (s.bossPhase===2) game.action('bark');
            if (s.bossPhase===1 && s.ground) game.action('jump', true);
        }

        stuck = Math.abs(s.x-previousX)<.15 ? stuck+1 : 0;
        previousX = s.x;
        const blocks = level.platforms.some(q=>!q.gone&&!q.floating&&q.x>s.x&&q.x-s.x<41&&s.y>q.y);
        const danger = level.hazards.some(h=>h.x>s.x-15&&h.x-s.x<54);
        if (s.ground && (blocks||danger||stuck>8)) game.action('jump', true);
        if (stuck>1300 && !boss?.introduced) return {passed:false, reason:'stalled', s, chapters};
        game.step();
    }
    return {passed:false, reason:'step budget', s:game.snapshot(), chapters};
}
