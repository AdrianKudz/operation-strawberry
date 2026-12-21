settings => {
    function* plan() {
        const {allSecrets=false,readDialogue=false,missCrossing=false,trophyStyle=null}=settings??{};
        const chapters = [];
        let previousX = 40;
        let stuck = 0;
        let started = 0, dialoguesSkipped = 0;
        const visited = [];
        let skippedDanceSecret=false;
        let playedPages=0, intentionalFalls=0;
        let previousHearts=3, previousFailures=0;

        // Drive the same actions as a player. All position changes come from the game.
        for (let steps = 0; steps < 18000; steps++) {
            const s = game.snapshot();
            if (s.dialog) {
                if(readDialogue){
                    playedPages++;
                    yield ['next'];
                }else{
                    dialoguesSkipped++;
                    yield ['skip'];
                }
                continue;
            }
            if (s.state === 'goodnight') {
                yield ['move',''];
                yield ['step'];
                continue;
            }
            if(missCrossing&&s.idx===8&&s.x<570&&
                (s.health<previousHearts||s.failed>previousFailures)) intentionalFalls++;
            previousHearts=s.health;
            previousFailures=s.failed;
            visited[s.idx]=s.stops.length;
            if (s.idx > chapters.length || s.state === 'end') {
                chapters.push({chapter:chapters.length+1, seconds:+(s.runSeconds-started).toFixed(2)});
                started = s.runSeconds;
                previousX = 40;
                stuck = 0;
            }
            if (s.state === 'end') {
                return {passed:true, chapters, stops:visited, dialoguesSkipped, playedPages, intentionalFalls,
                    secrets:s.secrets, seconds:+s.runSeconds.toFixed(2), damage:s.damage, treats:s.treats,
                    ...(trophyStyle?{trophies:s.trophies,jokes:s.jokes}:{} )};
            }
            if (s.assist) return {passed:false, reason:'assistance enabled', s, chapters};

            const level = game.level();
            const gate = level.gates[0];
            if (s.endingChoice) {
                yield ['action','bark'];
                continue;
            }
            if (s.dance != null && !s.gate) {
                if(!allSecrets&&!skippedDanceSecret){
                    yield ['action',s.danceAction==='bark'?'dash':'bark'];
                    skippedDanceSecret=true;
                }
                if (!s.danceCue) yield ['action',s.danceAction, true];
                yield ['step'];
                continue;
            }

            if (level.cardio) {
                const until=2.35-(level.cardio.elapsed%2.35);
                if(until<.31&&level.cardio.height===0) yield ['action','jump'];
                yield ['step'];
                continue;
            }
            if(trophyStyle&&s.idx===4&&s.jokes<3&&s.x>145&&s.x<250){
                yield ['move',''];
                if(!level.ianNextJokeAt||level.ianNextJokeAt<=levelTime) yield ['action','bark'];
                yield ['step'];
                continue;
            }
            if(trophyStyle&&s.idx===8&&s.gate&&!s.trophies.includes('mans-best-friend')&&s.x>2472&&s.x<2550){
                yield ['move',''];
                if(!level.ralphGreetingAt) yield ['action','bark'];
                yield ['step'];
                continue;
            }
            if(allSecrets&&s.idx===7&&s.stops.includes('underbed')&&s.x<420&&!s.secrets.includes('Lost Property')){
                const distance=level.secret[0]-s.x;
                yield ['move',Math.abs(distance)<12?'':distance>0?'right':'left'];
                if(Math.abs(distance)<22&&!level.sockRevealed) yield ['action','bark'];
                yield ['step'];
                continue;
            }
            if(trophyStyle&&s.idx===7&&s.x>93&&s.x<150&&!s.trophies.includes('literally-nobody-asked')){
                for(let i=0;i<3;i++) yield ['action','bark'];
            }
            yield ['move','right'];
            if(trophyStyle==='careful'&&s.idx===1&&s.ground&&s.x>=548&&s.x<555){
                // Jump off the bookshelf edge instead of dropping into the spill.
                // The extra height carries Jake past the fragile vase.
                yield ['action','jump',true];
            }
            if(trophyStyle==='damage'&&s.idx===1){
                const tv=level.props.find(p=>p.name==='Television');
                if(!tv.hit&&s.x>=1165&&s.x<1214){
                    if(s.ground&&Math.abs(s.x-tv.x)<23&&s.dashCooldown===0) yield ['action','dash'];
                    else yield ['move',s.ground&&s.x<tv.x-22?'right':''];
                    yield ['step'];
                    continue;
                }
                if(level.props.some(p=>p.name==='Lexus paintwork'&&!p.hit&&Math.abs(s.x-p.x)<35)&&
                    s.y>=182&&s.dashCooldown===0) yield ['action','dash'];
            }
            if (s.nextStop) {
                const [id,x,mode]=s.nextStop;
                const distance=x-s.x;
                if(distance < -18) yield ['move','left'];
                if(mode==='fan'&&s.ground&&s.y>FLOOR-50&&Math.abs(s.x-FLAT_FAN_X)<15){
                    yield ['move','right'];yield ['action','bark'];
                }
                if(mode==='power'){
                    if(Math.abs(distance)<28){yield ['move',''];yield ['action','bark'];}
                    else yield ['move',distance<0?'left':'right'];
                }
                if ((mode==='bark'||mode==='barkTwice')&&Math.abs(distance)<48) yield ['action','bark'];
                if (mode==='switch') {
                    if (Math.abs(distance)<52&&!level.trolley) yield ['action','bark'];
                    if (level.trolley?.active) yield ['move',s.x<level.trolley.goal-9?'right':''];
                }
                if (mode==='dash'&&Math.abs(distance)<46) yield ['action','dash'];
                if (s.ground&&['bounce','land','jump','aerial','cardio'].includes(mode)&&Math.abs(distance)<100) {
                    if (Math.abs(distance)<28) yield ['move',''];
                    yield ['action','jump',true];
                }
                if (mode==='floor'&&s.y<226&&distance<45) yield ['move','right'];
            }
            if (!s.gate && Math.abs(s.x-gate.x)<88 && ['bark','dash'].includes(gate.kind)) yield ['action',gate.kind];
            if (!s.gate && gate.kind==='football') {
                const ball = game.ball();
                if (s.x<ball.x && ball.x-s.x<68 && ball.v<160) {
                    if(allSecrets&&ball.x<ball.goal-280) yield ['action','dash'];
                    yield ['action','bark'];
                }
            }
            if(allSecrets&&!s.secrets.includes(level.secret[2])){
                const [x,height]=level.secret;
                const distance=x-s.x;
                if([0,2,4,9].includes(s.idx)&&distance>-30&&distance<75){
                    if(s.ground&&distance>28) yield ['action','jump',true];
                    if(s.idx===2){
                        if(Math.abs(distance)<29&&Math.abs(s.y-(226-height))<34) yield ['action','dash'];
                    }else if(Math.abs(distance)<42&&s.y<201) yield ['action','bark'];
                }else if([1,3,5,7].includes(s.idx)&&Math.abs(distance)<40){
                    if(s.idx!==3||s.gate){
                        yield ['action','bark'];
                        if([1,3].includes(s.idx)){
                            yield ['action','bark'];
                            yield ['action','bark'];
                        }
                    }
                }
            }

            const boss = game.boss();
            if (s.toy && s.x>boss.x-80) { if (s.x>s.toy.x+14) yield ['move','left']; if(Math.abs(s.toy.x-s.x)<28) yield ['action','bark']; }
            if (boss?.hp>0 && s.x>boss.x-175) {
                if (boss.hp===1) {
                    if(s.x>=s.king.x+20) yield ['move','left'];
                    else if(s.x>s.king.x-26) yield ['move',''];
                    else if(s.bossPhase===1&&s.king.x-s.x>45) yield ['action','dash'];
                    if(Math.abs(s.x-s.king.x)<72) yield ['action','bark'];
                } else {
                    yield ['move',s.x>boss.x-113?'left':s.x<boss.x-136?'right':''];
                    if (s.bossPhase===2) yield ['action','bark'];
                    if (boss.hp===3&&s.bossPhase===1&&s.ground) yield ['action','jump', true];
                }
            }

            if(s.idx===1&&s.x>2137&&s.x<2210&&s.dashCooldown===0)
                yield ['action','dash'];
            if(s.idx===1&&s.x>2130&&s.x<2430) {yield ['step'];continue;}
            if(s.idx===4&&s.nextStop?.[0]==='feed'&&s.ground&&level.platforms.some(q=>!q.floating&&q.x<s.x&&s.x-(q.x+q.w)<39&&s.y>q.y))
                yield ['action','jump',true];
            stuck = Math.abs(s.x-previousX)<.15 ? stuck+1 : 0;
            previousX = s.x;
            const blocks = level.platforms.some(q=>!q.gone&&!q.floating&&q.x>s.x&&q.x-s.x<41&&s.y>q.y);
            const gapAhead=level.gaps.some(([a,b])=>
                s.x>=a-24&&s.x<=b-10);
            const danger = level.hazards.some(h=>h.x>s.x-15&&h.x-s.x<54);
            const deliberateMiss=missCrossing&&s.idx===8&&s.x>372&&s.x<509&&intentionalFalls<3;
            if (s.ground && (blocks||gapAhead||danger||stuck>8)&&!deliberateMiss&&
                !(s.nextStop?.[2]==='floor'&&Math.abs(s.x-s.nextStop[1])<148)) yield ['action','jump', true];
            if (stuck>1300 && !boss?.introduced) return {passed:false, reason:'stalled', s, chapters};
            yield ['step'];
        }
        return {passed:false, reason:'step budget', s:game.snapshot(), chapters};
    }

    const game = window.__test, commands = plan();
    if (!settings?.trustedInput) {
        let command = commands.next();
        while (!command.done) {
            const [method, ...args] = command.value;
            game[method](...args);
            command = commands.next();
        }
        return command.value;
    }

    // The browser driver owns input. Only advance the simulation clock here,
    // after the requested trusted key events have been delivered.
    let movement = '';
    let pendingStep = false;
    game.nextRouteInput = () => {
        for (;;) {
            if (pendingStep) {
                const snapshot = game.snapshot();
                const intended = snapshot.dialog ? '' : movement;
                const pressed = snapshot.input.find(kind => kind==='left' || kind==='right') ?? '';
                if (intended!==pressed) return {command:'move', direction:intended};
                game.step();
                pendingStep = false;
            }
            const command = commands.next();
            if (command.done) return {result:command.value};
            const [method, ...args] = command.value;
            if (method==='move') movement = args[0];
            else if (method==='step') pendingStep = true;
            else return {command:method, action:args[0], hold:args[1]};
        }
    };
}
