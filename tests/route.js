() => {
    const game = window.__test;
    const chapters = [];
    let previousX = 40;
    let stuck = 0;
    let started = 0, dialoguesSkipped = 0;
    const visited = [];
    let skippedDanceSecret=false;

    // Drive the same actions as a player. All position changes come from the game.
    for (let steps = 0; steps < 18000; steps++) {
        const s = game.snapshot();
        if (s.dialog) {
            dialoguesSkipped++;
            game.skip();
            continue;
        }
        visited[s.idx]=s.stops.length;
        if (s.idx > chapters.length || s.state === 'end') {
            chapters.push({chapter:chapters.length+1, seconds:+(s.runSeconds-started).toFixed(2)});
            started = s.runSeconds;
            previousX = 40;
            stuck = 0;
        }
        if (s.state === 'end') {
            return {passed:true, chapters, stops:visited, dialoguesSkipped, secrets:s.secrets, seconds:+s.runSeconds.toFixed(2), damage:s.damage, treats:s.treats};
        }
        if (s.assist) return {passed:false, reason:'assistance enabled', s, chapters};

        const level = game.level();
        const gate = level.gates[0];
        if (s.endingChoice) {
            game.action('bark');
            continue;
        }
        if (s.dance != null && !s.gate) {
            if(!skippedDanceSecret){
                game.action(s.danceAction==='bark'?'dash':'bark');
                skippedDanceSecret=true;
            }
            if (!s.danceCue) game.action(s.danceAction, true);
            game.step();
            continue;
        }

        if (level.cardio) {
            const until=2.35-(level.cardio.elapsed%2.35);
            if(until<.31&&level.cardio.height===0) game.action('jump');
            game.step();
            continue;
        }
        game.move('right');
        if (s.nextStop) {
            const [id,x,mode]=s.nextStop;
            const distance=x-s.x;
            if(distance < -18) game.move('left');
            if ((mode==='bark'||mode==='barkTwice')&&Math.abs(distance)<48) game.action('bark');
            if (mode==='switch') {
                if (Math.abs(distance)<52&&!level.trolley) game.action('bark');
                if (level.trolley?.active) game.move(s.x<level.trolley.goal-9?'right':'');
            }
            if (mode==='dash'&&Math.abs(distance)<46) game.action('dash');
            if (s.ground&&['bounce','land','jump','aerial','cardio'].includes(mode)&&Math.abs(distance)<100) {
                if (Math.abs(distance)<28) game.move('');
                game.action('jump',true);
            }
            if (mode==='floor'&&s.y<226&&distance<45) game.move('right');
        }
        if (!s.gate && Math.abs(s.x-gate.x)<88 && ['bark','dash'].includes(gate.kind)) game.action(gate.kind);
        if (!s.gate && gate.kind==='football') {
            const ball = game.ball();
            if (s.x<ball.x && ball.x-s.x<68 && ball.v<160) game.action('bark');
        }

        const boss = game.boss();
        if (s.toy && s.x>boss.x-80) { if (s.x>s.toy.x+14) game.move('left'); if(Math.abs(s.toy.x-s.x)<28) game.action('bark'); }
        if (boss?.hp>0 && s.x>boss.x-175) {
            if (boss.hp===1) {
                if(s.x>=s.king.x+20) game.move('left');
                else if(s.x>s.king.x-26) game.move('');
                else if(s.bossPhase===1&&s.king.x-s.x>45) game.action('dash');
                if(Math.abs(s.x-s.king.x)<72) game.action('bark');
            } else {
                game.move(s.x>boss.x-113?'left':s.x<boss.x-136?'right':'');
                if (s.bossPhase===2) game.action('bark');
                if (boss.hp===3&&s.bossPhase===1&&s.ground) game.action('jump', true);
            }
        }

        stuck = Math.abs(s.x-previousX)<.15 ? stuck+1 : 0;
        previousX = s.x;
        const blocks = level.platforms.some(q=>!q.gone&&!q.floating&&q.x>s.x&&q.x-s.x<41&&s.y>q.y);
        const gapAhead=level.gaps.some(([a,b])=>
            s.x>=a-24&&s.x<=b-10);
        const danger = level.hazards.some(h=>h.x>s.x-15&&h.x-s.x<54);
        if (s.ground && (blocks||gapAhead||danger||stuck>8)&&!(s.nextStop?.[2]==='floor'&&Math.abs(s.x-s.nextStop[1])<148)) game.action('jump', true);
        if (stuck>1300 && !boss?.introduced) return {passed:false, reason:'stalled', s, chapters};
        game.step();
    }
    return {passed:false, reason:'step budget', s:game.snapshot(), chapters};
}
