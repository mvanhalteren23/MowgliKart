// Writes a script for karttest that plays whole races from the start to the results: highlights and podium too, with 1 to 4 players and every way of racing.
//   node native/tools/dev/whole.mjs yeti robot3 seasky > whole.txt && karttest native/assets/ out/ whole.txt | grep -E "SCRIPT|AT|=="
const ids = process.argv.slice(2), out = ['size 640 360', 'pad 0', 'pad 1', 'pad 2', 'pad 3', 'run 0.05'];
ids.forEach((id, i) => { const mode = ['single', 'knock', 'single', 'single'][i % 4], n = [2, 4, 3, 1][i % 4], mirror = i % 4 === 2;
  out.push(`js N.log("== ${id} ${mode} ${n}${mirror ? ' mirror' : ''}");T.quick("${id}",{mode:"${mode}",players:${n},bot:1,show:1,mirror:${mirror},driver:${(i * 3) % 23}});for(let i=0;i<460&&!["replay","podium","results"].includes(T.G.screen);i++){T.skip(1);T.S().draw&&T.S().draw()};N.log("AT "+T.G.screen+" t "+T.G.race.time.toFixed(0))`, 'run 0.35', `shot ${id}_a`,
    'js for(let i=0;i<1800&&T.G.screen==="replay";i++){T.skip(1/60);T.S().draw()};N.log("AT "+T.G.screen)', 'run 0.2', 'js if(T.view.pod)T.view.pod.time=4', 'run 0.2', `shot ${id}_b`, 'js for(let i=0;i<200;i++){T.S().draw();if(i%9==0)T.key(["x","ok","y","left"][i%4],i%3)};T.key("back");N.log("AT "+T.G.screen)'); });
console.log(out.join('\n'));
