// Coordinates in a 240×180 side or front diagram. Joint order:
// head, shoulder, hip, knee, ankle, elbow, hand.
const standing = [[115,37],[115,58],[115,103],[115,129],[115,155],[116,88],[116,117]];
const seated = [[109,44],[109,65],[109,111],[143,111],[147,155],[110,94],[110,120]];
const lying = [[64,103],[84,108],[136,109],[162,123],[165,155],[95,84],[96,59]];
const hinged = [[149,69],[137,84],[96,104],[109,129],[109,155],[140,113],[142,142]];
const tallKneel = [[110,49],[110,70],[110,115],[110,153],[70,153],[110,101],[110,123]];
const hanging = [[117,64],[117,85],[117,123],[117,141],[117,162],[115,56],[115,27]];
const front = [[120,37],[140,57],[132,103],[135,130],[136,155],[143,88],[144,116]];
const pose = (base, edits) => base.map((point,i)=>edits[i] ?? point);
const track = (from,to,extra={}) => ({from,to,...extra});

const profiles = {
  bench:track(lying,pose(lying,{5:[104,121],6:[104,97]}),{prop:'bench',load:true}),
  incline:track(pose(lying,{0:[67,67],1:[82,82],5:[96,57],6:[101,31]}),pose(lying,{0:[67,67],1:[82,82],5:[109,87],6:[110,68]}),{prop:'incline',load:true}),
  chestMachine:track(pose(seated,{5:[122,76],6:[137,69]}),pose(seated,{5:[144,65],6:[175,65]}),{prop:'seat',lever:[75,111]}),
  fly:track(pose(front,{2:[132,110],5:[166,68],6:[202,63]}),pose(front,{2:[132,110],5:[149,65],6:[122,61]}),{front:true,load:true}),
  cableFly:track(pose(front,{5:[165,96],6:[189,125]}),pose(front,{5:[153,70],6:[122,56]}),{front:true,cable:[211,148]}),
  reverseFly:track(pose(front,{5:[148,67],6:[122,61]}),pose(front,{5:[171,62],6:[205,60]}),{front:true,load:true}),
  bentFly:track(pose(front,{0:[120,56],1:[139,73],5:[145,101],6:[144,125]}),pose(front,{0:[120,56],1:[139,73],5:[172,79],6:[201,79]}),{front:true,load:true}),
  pushup:track([[160,77],[147,88],[96,116],[71,133],[43,153],[147,120],[149,152]],[[169,118],[154,126],[97,135],[72,143],[43,153],[128,137],[149,152]]),
  pike:track([[152,86],[144,95],[101,58],[79,105],[51,155],[148,122],[151,155]],[[167,136],[152,126],[105,62],[80,106],[51,155],[131,136],[151,155]]),
  dip:track(pose(standing,{0:[125,29],1:[121,48],2:[112,92],3:[126,118],4:[105,133],5:[120,77],6:[121,102]}),[[137,57],[132,77],[118,113],[135,130],[115,146],[104,92],[121,102]],{prop:'dip'}),
  benchDip:track([[143,48],[137,65],[133,102],[164,115],[189,155],[135,88],[124,105]],[[151,68],[145,87],[142,126],[164,125],[189,155],[118,94],[124,105]],{prop:'dipBench'}),
  squat:track(standing,[[102,65],[99,85],[87,130],[134,130],[115,155],[111,99],[115,70]],{load:true}),
  split:track(pose(standing,{3:[138,127],4:[151,155],5:[108,90],6:[108,120]}),[[112,58],[109,78],[102,121],[147,126],[151,155],[105,107],[105,140]],{split:true,load:true}),
  lunge:track(pose(standing,{4:[151,155],3:[143,132]}),[[118,61],[115,82],[108,125],[146,127],[151,155],[111,109],[111,138]],{split:true,cable:[194,148]}),
  sissy:track(standing,[[78,61],[91,81],[116,119],[146,139],[121,153],[124,101],[159,104]],{prop:'support'}),
  squatMachine:track(pose(standing,{0:[97,32],1:[102,53],2:[117,98],4:[132,153],5:[113,67],6:[122,55]}),[[79,63],[88,84],[104,124],[147,120],[132,153],[106,98],[119,84]],{prop:'sled'}),
  rdl:track(pose(standing,{5:[120,85],6:[123,116]}),[[158,83],[143,94],[92,108],[112,130],[115,155],[145,119],[145,149]],{load:true}),
  deadlift:track([[139,78],[130,94],[94,117],[128,131],[115,155],[129,120],[129,151]],pose(standing,{5:[120,85],6:[124,115]}),{load:true}),
  sumo:track(pose(front,{0:[120,66],1:[140,83],2:[136,114],3:[158,130],4:[161,155],5:[133,112],6:[131,148]}),pose(front,{3:[154,128],4:[161,155],5:[134,87],6:[133,114]}),{front:true,load:true}),
  row:track(hinged,pose(hinged,{5:[108,104],6:[124,111]}),{load:true}),
  supportedRow:track(pose(hinged,{0:[150,52],1:[139,68],2:[96,104],5:[142,101],6:[143,130]}),pose(hinged,{0:[150,52],1:[139,68],2:[96,104],5:[111,83],6:[121,108]}),{prop:'rowBench',load:true}),
  seatedRow:track(pose(seated,{3:[154,127],4:[183,139],5:[141,81],6:[173,88]}),pose(seated,{3:[154,127],4:[183,139],5:[85,86],6:[118,92]}),{prop:'rowSeat',cable:[209,88]}),
  inverted:track([[155,91],[138,98],[99,117],[70,133],[42,153],[139,68],[139,42]],[[164,47],[146,57],[103,96],[77,120],[42,153],[110,55],[139,42]],{prop:'pullbar'}),
  pullup:track(hanging,pose(hanging,{0:[118,26],1:[117,53],2:[117,93],3:[117,120],4:[117,150],5:[136,66]}),{prop:'pullbar'}),
  pulldown:track(pose(seated,{5:[119,39],6:[122,16]}),pose(seated,{5:[127,93],6:[122,65]}),{prop:'seat',cable:[122,8]}),
  armPulldown:track(pose(standing,{0:[128,42],1:[124,63],5:[150,67],6:[177,62]}),pose(standing,{0:[128,42],1:[124,63],5:[125,92],6:[129,117]}),{cable:[207,19]}),
  pullover:track(pose(lying,{5:[85,79],6:[85,48]}),pose(lying,{5:[61,88],6:[34,91]}),{prop:'bench',load:true}),
  overhead:track(pose(standing,{5:[139,79],6:[140,54]}),pose(standing,{5:[121,34],6:[120,8]}),{load:true}),
  seatedOverhead:track(pose(seated,{5:[133,79],6:[133,55]}),pose(seated,{5:[116,38],6:[116,12]}),{prop:'seat',load:true}),
  arnold:track(pose(front,{0:[120,45],1:[140,65],2:[132,112],5:[131,90],6:[126,64]}),pose(front,{0:[120,45],1:[140,65],2:[132,112],5:[150,40],6:[146,12]}),{front:true,prop:'seat',load:true}),
  lateral:track(front,pose(front,{5:[169,61],6:[198,60]}),{front:true,load:true}),
  frontRaise:track(standing,pose(standing,{5:[144,63],6:[170,60]}),{cable:[75,151]}),
  facePull:track(pose(standing,{5:[151,61],6:[176,51]}),pose(standing,{5:[105,65],6:[129,51]}),{cable:[211,48]}),
  curl:track(standing,pose(standing,{5:[119,87],6:[131,61]}),{load:true}),
  inclineCurl:track(pose(seated,{0:[88,53],1:[99,72],5:[95,99],6:[94,125]}),pose(seated,{0:[88,53],1:[99,72],5:[95,99],6:[114,82]}),{prop:'seat',load:true}),
  preacher:track(pose(seated,{5:[145,90],6:[170,110]}),pose(seated,{5:[145,90],6:[135,62]}),{prop:'preacher',load:true}),
  concentration:track(pose(seated,{0:[139,62],1:[127,78],5:[141,112],6:[153,140]}),pose(seated,{0:[139,62],1:[127,78],5:[141,112],6:[151,84]}),{prop:'seat',load:true}),
  pushdown:track(pose(standing,{5:[122,88],6:[151,80]}),pose(standing,{5:[122,88],6:[126,117]}),{cable:[178,17]}),
  extension:track(pose(standing,{5:[119,34],6:[96,53]}),pose(standing,{5:[119,34],6:[120,8]}),{load:true}),
  bodyExtension:track(pose(hinged,{0:[155,73],1:[144,88],2:[107,112],3:[83,132],4:[64,155],5:[170,87],6:[187,77]}),[[180,60],[161,78],[111,109],[84,132],[64,155],[170,106],[187,77]],{prop:'extensionRail'}),
  skull:track(pose(lying,{5:[91,78],6:[93,50]}),pose(lying,{5:[91,78],6:[63,86]}),{prop:'bench',load:true}),
  kickback:track(pose(hinged,{5:[108,97],6:[112,124]}),pose(hinged,{5:[108,97],6:[81,103]}),{load:true}),
  legPress:track([[75,105],[87,116],[120,137],[150,89],[176,43],[115,125],[140,134]],[[75,105],[87,116],[120,137],[124,93],[159,66],[115,125],[140,134]],{prop:'legPress'}),
  legExtension:track(seated,pose(seated,{4:[183,113]}),{prop:'seat',lever:[143,111]}),
  seatedCurl:track(pose(seated,{4:[181,112]}),pose(seated,{4:[130,153]}),{prop:'seat',lever:[143,111]}),
  lyingCurl:track([[63,106],[83,112],[128,112],[154,113],[184,113],[76,126],[96,127]],[[63,106],[83,112],[128,112],[154,113],[145,85],[76,126],[96,127]],{prop:'bench',lever:[154,113]}),
  standingCurl:track(standing,pose(standing,{4:[89,127]}),{cable:[156,151],ankleCable:true}),
  slidingCurl:track([[52,140],[69,145],[107,123],[139,134],[174,155],[84,151],[105,155]],[[52,140],[69,145],[98,112],[125,111],[133,155],[84,151],[105,155]]),
  hipThrust:track([[63,90],[80,98],[120,139],[147,123],[153,155],[104,112],[120,131]],[[65,90],[80,98],[119,99],[147,99],[153,155],[104,92],[119,94]],{prop:'thrustBench',load:true}),
  kickbackCable:track(pose(standing,{0:[133,40],1:[126,63],5:[149,79],6:[164,60]}),pose(standing,{0:[133,40],1:[126,63],3:[91,120],4:[69,137],5:[149,79],6:[164,60]}),{cable:[174,152],ankleCable:true}),
  hipAbduction:track(front,pose(front,{3:[155,126],4:[176,145]}),{front:true,cable:[204,151],ankleCable:true}),
  abductionMachine:track(pose(front,{0:[120,50],1:[140,70],2:[132,113],3:[139,129],4:[139,154]}),pose(front,{0:[120,50],1:[140,70],2:[132,113],3:[161,126],4:[162,151]}),{front:true,prop:'seat'}),
  sideAbduction:track([[54,133],[73,139],[119,147],[151,150],[179,151],[72,151],[89,151]],[[54,133],[73,139],[119,147],[147,130],[171,116],[72,151],[89,151]]),
  calf:track(pose(standing,{4:[115,148]}),[[115,29],[115,50],[115,95],[115,121],[115,139],[116,80],[116,109]],{prop:'step'}),
  bentCalf:track([[119,44],[118,64],[102,106],[132,127],[117,148],[141,75],[166,71]],[[119,36],[118,56],[102,98],[132,119],[117,139],[141,67],[166,71]],{prop:'step'}),
  seatedCalf:track(pose(seated,{4:[148,148]}),pose(seated,{3:[143,101],4:[148,140]}),{prop:'seatStep'}),
  pressCalf:track([[75,105],[87,116],[120,137],[150,89],[176,49],[115,125],[140,134]],[[75,105],[87,116],[120,137],[151,87],[182,43],[115,125],[140,134]],{prop:'legPress'}),
  crunch:track(pose(tallKneel,{5:[127,84],6:[123,54]}),[[159,103],[144,105],[110,115],[110,153],[70,153],[155,127],[165,108]],{cable:[198,23]}),
  machineCrunch:track(pose(seated,{5:[128,85],6:[131,61]}),pose(seated,{0:[148,83],1:[134,92],5:[146,110],6:[144,85]}),{prop:'seat',lever:[96,85]}),
  reverseCrunch:track([[61,145],[78,150],[128,151],[130,118],[155,117],[89,151],[109,151]],[[61,145],[78,150],[118,134],[105,104],[130,97],[89,151],[109,151]]),
  kneeRaise:track(hanging,pose(hanging,{2:[119,120],3:[150,117],4:[151,142]}),{prop:'pullbar'}),
  legRaise:track(hanging,pose(hanging,{2:[119,119],3:[144,112],4:[171,107]}),{prop:'pullbar'}),
  woodchop:track(pose(front,{5:[160,52],6:[190,35]}),pose(front,{1:[130,60],5:[119,89],6:[86,110]}),{cable:[207,21]}),
  rollout:track(pose(tallKneel,{0:[138,89],1:[128,102],2:[100,114],5:[139,127],6:[148,145]}),[[159,119],[145,123],[111,130],[110,153],[70,153],[171,132],[192,145]],{prop:'wheel'}),
  plank:track([[152,107],[137,116],[94,128],[69,141],[44,153],[138,153],[163,153]],[[150,107],[135,116],[92,128],[69,141],[44,153],[138,153],[163,153]]),
  ghr:track([[79,110],[98,117],[139,118],[158,118],[190,121],[108,124],[116,112]],[[145,43],[149,63],[156,98],[158,118],[190,121],[134,81],[146,67]],{prop:'ghr'}),
  backExtension:track([[66,132],[79,127],[118,103],[146,127],[171,151],[93,126],[82,116]],[[68,57],[82,70],[118,103],[146,127],[171,151],[93,91],[80,81]],{prop:'backExtension'}),
  walk:track(pose(standing,{2:[115,103],3:[125,130],4:[134,155],5:[117,91],6:[119,119]}),pose(standing,{0:[115,33],1:[115,54],2:[115,100],3:[106,125],4:[94,151],5:[113,86],6:[111,115]}),{walk:true,load:true}),
};

// Each catalog ID resolves to a motion profile and, where needed, a distinct setup.
const groups = {
  bench:'bench db-bench close-grip-bench',
  incline:'incline-bench incline-db-press smith-incline-press',
  chestMachine:'machine-press incline-machine hammer-chest-press',
  fly:'flat-db-fly db-fly pec-deck',
  cableFly:'cable-fly',
  reverseFly:'reverse-fly cable-reverse-fly',
  bentFly:'db-reverse-fly',
  pushup:'pushup weighted-pushup deficit-pushup',
  pike:'pike-pushup',
  dip:'weighted-chest-dip machine-triceps-dip',
  benchDip:'weighted-bench-dip',
  squat:'squat goblet-squat front-squat',
  split:'split-squat bodyweight-split',
  lunge:'cable-lunge',
  sissy:'sissy-squat',
  squatMachine:'hack-squat pendulum-squat',
  rdl:'deadlift db-rdl pull-through',
  deadlift:'conventional-deadlift',
  sumo:'sumo-deadlift',
  row:'row barbell-row close-barbell-row',
  supportedRow:'supported-row t-bar-row',
  seatedRow:'single-cable-row seated-cable-row',
  inverted:'inverted-row',
  pullup:'pull-up weighted-pullup chinup',
  pulldown:'lat-pulldown cable-pulldown wide-pulldown close-pulldown',
  armPulldown:'straight-arm-pulldown',
  pullover:'db-pullover',
  overhead:'press barbell-ohp',
  seatedOverhead:'seated-db-shoulder-press machine-shoulder',
  arnold:'arnold-press',
  lateral:'lateral-raise machine-lateral cable-lateral behind-body-lateral',
  frontRaise:'cable-front-raise',
  facePull:'rope-face-pull',
  curl:'curl reverse-curl cable-curl hammer-curl cable-reverse-curl barbell-curl ez-curl bayesian-curl',
  inclineCurl:'incline-curl',
  preacher:'preacher-curl',
  concentration:'concentration-curl',
  pushdown:'pushdown bar-pushdown',
  extension:'overhead-extension db-overhead-extension',
  bodyExtension:'bodyweight-extension',
  skull:'ez-skull-crusher',
  kickback:'db-kickback',
  legPress:'leg-press',
  legExtension:'leg-extension',
  seatedCurl:'seated-leg-curl',
  lyingCurl:'lying-leg-curl',
  standingCurl:'standing-leg-curl',
  slidingCurl:'sliding-curl',
  hipThrust:'hip-thrust',
  kickbackCable:'cable-glute-kickback',
  hipAbduction:'hip-abduction',
  abductionMachine:'abduction-machine',
  sideAbduction:'side-lying-abduction',
  calf:'standing-calf db-calf bodyweight-calf',
  bentCalf:'bodyweight-bent-calf',
  seatedCalf:'seated-calf db-seated-calf',
  pressCalf:'leg-press-calf',
  crunch:'cable-crunch',
  machineCrunch:'machine-crunch',
  reverseCrunch:'reverse-crunch',
  kneeRaise:'hanging-knee-raise',
  legRaise:'hanging-leg-raise',
  woodchop:'cable-woodchop',
  rollout:'ab-wheel',
  plank:'plank',
  ghr:'glute-ham-raise',
  backExtension:'back-extension-45',
  walk:'farmers-walk',
};
export const motionProfiles=Object.fromEntries(Object.entries(groups).flatMap(([profile,ids])=>
  ids.split(' ').map(id=>[id,{...profiles[profile],profile}])));

const setups={
  bench:{loadSpan:18}, 'close-grip-bench':{loadSpan:11},
  squat:{loadJoint:1,loadOffset:[-7,-6]},
  'front-squat':{loadJoint:1,loadOffset:[11,-1]},
  'goblet-squat':{loadJoint:1,loadOffset:[16,12]},
  'hip-thrust':{loadJoint:2,loadOffset:[1,-8]},
  'smith-incline-press':{smith:true,load:true,loadSpan:18},
  'incline-machine':{seatAngle:true},'hammer-chest-press':{lever:[73,85]},
  'pec-deck':{load:false,lever:[140,92],prop:'seat'},
  'reverse-fly':{load:false,lever:[143,90],prop:'seat'},
  'cable-reverse-fly':{load:false,cable:[123,67]},
  'cable-lateral':{load:false,cable:[105,148],single:true},
  'behind-body-lateral':{load:false,cable:[84,149],single:true},
  'machine-lateral':{load:false,lever:[137,71],prop:'seat'},
  'bayesian-curl':{load:false,cable:[75,151],behind:true},
  'cable-curl':{load:false,cable:[162,151]},
  'cable-reverse-curl':{load:false,cable:[162,151]},
  'cable-lunge':{split:true},
  'overhead-extension':{load:false,cable:[77,148]},
  'pull-through':{load:false,cable:[62,150],pullThrough:true},
  't-bar-row':{load:false,lever:[84,151]},
  row:{prop:'rowBench',single:true},
  'single-cable-row':{single:true},
  'wide-pulldown':{grip:24},'close-pulldown':{grip:7},'cable-pulldown':{grip:10},'lat-pulldown':{grip:20},
  'weighted-chest-dip':{wear:'belt'},'weighted-bench-dip':{wear:'lap'},'weighted-pushup':{wear:'vest'},
  'deficit-pushup':{prop:'blocks',raiseHands:9},
  'machine-triceps-dip':{prop:'seat',lever:[85,128],assistedDip:true},
  'machine-shoulder':{load:false,lever:[85,93]},
  'standing-calf':{prop:'calfMachine'},'db-calf':{load:true},'seated-calf':{lever:[86,120]},'db-seated-calf':{load:true,loadJoint:3,loadOffset:[-7,-8]},
  'leg-press-calf':{prop:'legPress'},
  'bodyweight-split':{load:false},'split-squat':{rearElevated:true},
  'pendulum-squat':{prop:'pendulum'},
  'hip-abduction':{single:true},
  'hammer-curl':{verticalGrip:true},
  'bar-pushdown':{grip:12},pushdown:{rope:true},'rope-face-pull':{rope:true},
  'db-fly':{inclineFly:true,flyBench:true},
  'flat-db-fly':{flyBench:true},
  'chinup':{grip:8},'pull-up':{grip:19},
  'weighted-pullup':{wear:'belt',grip:19},
  'close-barbell-row':{loadSpan:8},'barbell-row':{loadSpan:18},
};
const mix=(a,b,p)=>a+(b-a)*p;
export function movementPose(id, phase) {
  const motion=motionProfiles[id];
  if(!motion) return null;
  const setup={...motion,...setups[id]};
  const joints=motion.from.map(([x,y],i)=>[mix(x,motion.to[i][0],phase),mix(y,motion.to[i][1],phase)]);
  if(setup.raiseHands) {
    joints[6][1]-=setup.raiseHands;
    joints[5][1]-=setup.raiseHands*.65;
    joints[1][1]-=setup.raiseHands*.35;
  }
  if(setup.behind) {
    joints[5][0]-=9;
    joints[6][0]-=8*(1-phase);
  }
  if(setup.pullThrough) {
    joints[6][0]-=18*phase;
    joints[5][0]-=13*phase;
  }
  if(setup.seatAngle) {
    for(const [i,dx,dy] of [[0,-12,-8],[1,-10,-5],[5,-4,-4],[6,-4,-8]]) {
      joints[i][0]+=dx;
      joints[i][1]+=dy;
    }
  }
  if(setup.assistedDip) {
    for(const [i,x,y] of [[0,116,52],[1,115,72],[2,116,113],[3,148,113],[4,153,154]]) joints[i]=[x,y];
    joints[5]=[110,91];
    joints[6]=[125-7*phase,83+36*phase];
  }
  if(setup.inclineFly) joints[0][1]-=8;
  return {joints,setup};
}

const graph={
  bench:[[[59,118],[152,118]],[[79,120],[79,155]],[[137,120],[137,155]]],
  incline:[[[62,78],[132,120],[159,120]],[[132,120],[132,155]],[[79,91],[79,155]]],
  seat:[[[96,56],[96,119],[146,119]],[[112,120],[112,156]]],
  rowBench:[[[102,104],[139,77]],[[111,101],[111,155]],[[94,125],[131,125]]],
  rowSeat:[[[93,118],[135,118]],[[109,118],[109,155]],[[189,125],[181,144]]],
  preacher:[[[98,119],[137,119]],[[124,78],[160,108]],[[145,99],[145,156]]],
  dip:[[[86,103],[157,103]],[[97,104],[97,156]],[[150,104],[150,156]]],
  dipBench:[[[75,108],[128,108]],[[86,109],[86,157]],[[111,109],[111,157]]],
  support:[[[161,83],[161,156]],[[145,104],[174,104]]],
  sled:[[[64,55],[133,151]],[[82,43],[151,139]],[[112,156],[151,156]]],
  pendulum:[[[65,27],[78,75],[104,122]],[[65,27],[95,27]],[[107,155],[149,155]]],
  pullbar:[[[83,26],[153,26]],[[83,16],[83,28]],[[153,16],[153,28]]],
  legPress:[[[56,115],[110,144],[140,144]],[[152,74],[192,38]],[[101,145],[101,156]]],
  step:[[[104,156],[129,156],[129,151],[145,151],[145,156]]],
  seatStep:[[[101,119],[145,119]],[[116,119],[116,155]],[[145,153],[165,153]]],
  calfMachine:[[[91,157],[91,41],[131,41]],[[103,156],[131,156],[131,151],[145,151]]],
  thrustBench:[[[45,107],[85,107]],[[53,107],[53,156]],[[77,107],[77,156]]],
  ghr:[[[142,126],[183,126]],[[163,126],[163,156]],[[186,111],[186,131]]],
  backExtension:[[[107,108],[128,118]],[[120,114],[144,153]],[[164,151],[185,151]]],
  blocks:[[[135,144],[159,144],[159,156],[135,156],[135,144]]],
  extensionRail:[[[181,80],[200,80]],[[195,80],[195,156]]],
  wheel:[],
};
function drawMovement(ctx,id,exercise,phase) {
  const {joints,setup}=movementPose(id,phase);
  const [head,shoulder,hip,knee,ankle,elbow,hand]=joints;
  function line(points,color,width) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for(const point of points.slice(1)) ctx.lineTo(...point);
    ctx.lineCap='round';
    ctx.lineJoin='round';
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.stroke();
  }
  function circle([x,y],radius,color) {
    ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
  }
  ctx.clearRect(0,0,240,180);
  line([[20,158],[221,158]],'#4d5850',2);
  for(const segment of graph[setup.prop] ?? []) line(segment,'#738076',3);
  if(setup.prop==='legPress') line([[ankle[0]-11,ankle[1]+7],[ankle[0]+13,ankle[1]-8]],'#98aa9d',5);
  if(setup.flyBench) line([[101,113],[139,113]],'#738076',5);
  if(setup.smith) for(const x of [92,119]) line([[x,18],[x,148]],'#738076',2);
  if(setup.split) {
    const rear=setup.rearElevated?[64,120]:[66,154];
    line([hip,[88,136],rear],'#78847d',7);
    if(setup.rearElevated) line([[49,123],[78,123]],'#738076',4);
  }
  if(setup.walk) line([hip,[230-knee[0],knee[1]],[230-ankle[0],ankle[1]]],'#78847d',7);
  if(setup.cable) {
    const endpoint=setup.ankleCable?ankle:hand;
    line([setup.cable,endpoint],'#d9fa52',1.4);
    circle(setup.cable,4,'#d9fa52');
  }
  if(setup.lever) line([setup.lever,(exercise.group==='legs'?ankle:hand)],'#8b9b82',2);
  const mirror=([x,y])=>[240-x,y];
  if(setup.front) {
    const otherHand=setup.single?[91,104]:mirror(hand);
    line([mirror(shoulder),mirror(elbow),otherHand],'#bdc9bd',7);
    if(setup.ankleCable && setup.single) line([mirror(hip),[105,130],[105,155]],'#bdc9bd',8);
    else line([mirror(hip),mirror(knee),mirror(ankle)],'#bdc9bd',8);
    line([mirror(shoulder),shoulder],'#bdc9bd',9);
  }
  const primary=exercise.primary;
  const legActive=primary.some(key=>['quad','ham','glutes','calf','adductors','hip-flexor'].includes(key));
  const trunkActive=primary.some(key=>['abs','erectors','lats','trap'].includes(key));
  line([head,shoulder,hip],trunkActive?'#f28a58':'#bdc9bd',10);
  line([hip,knee,ankle,[ankle[0]+11,Math.min(155,ankle[1]+4)]],legActive?'#f28a58':'#bdc9bd',8);
  line([shoulder,elbow,hand],legActive||trunkActive?'#bdc9bd':'#f28a58',7);
  circle(head,9,'#cbd5ca');
  if(setup.grip) line([[hand[0]-setup.grip,hand[1]],[hand[0]+setup.grip,hand[1]]],'#d9fa52',3);
  if(setup.rope) line([[hand[0]-6,hand[1]+5],hand,[hand[0]+6,hand[1]+5]],'#d9fa52',2);
  if(setup.load && (['barbell','dumbbell'].includes(exercise.equipment)||setup.smith)) {
    const joint=joints[setup.loadJoint??6];
    const [dx,dy]=setup.loadOffset??[0,0];
    const x=joint[0]+dx,y=joint[1]+dy,span=setup.loadSpan??(exercise.equipment==='barbell'?13:8);
    if(setup.verticalGrip) line([[x,y-9],[x,y+9]],'#d9fa52',5);
    else {
      line([[x-span,y],[x+span,y]],'#d9fa52',3);
      for(const j of [-1,1]) line([[x+j*(span-2),y-5],[x+j*(span-2),y+5]],'#d9fa52',4);
    }
  }
  if(setup.wear==='vest') line([shoulder,[mix(shoulder[0],hip[0],.36),mix(shoulder[1],hip[1],.36)]],'#d9fa52',5);
  if(setup.wear==='lap') circle([hip[0]+10,hip[1]-8],6,'#d9fa52');
  if(setup.wear==='belt') {
    line([hip,[hip[0],hip[1]+16]],'#d9fa52',2);
    circle([hip[0],hip[1]+18],5,'#d9fa52');
  }
  if(setup.prop==='wheel') circle([hand[0],151],6,'#d9fa52');
}
export function move(canvas,exercise) {
  const context=canvas.getContext('2d');
  const viewer=canvas.closest('.viewer');
  let progress=0,last=0,frame=null;
  function draw(now) {
    frame=null;
    if(!canvas.isConnected || viewer.dataset.play!=='true') {last=0;return;}
    if(last && viewer.dataset.play==='true') progress+=Math.min(now-last,50)*Number(viewer.dataset.speed)/2700;
    last=now;
    drawMovement(context,exercise.id,exercise,(1-Math.cos(progress*2*Math.PI))/2);
    frame=requestAnimationFrame(draw);
  }
  function stop() {
    observer.disconnect();
    if(frame!==null) cancelAnimationFrame(frame);
    frame=null;
  }
  function sync() {
    if(!canvas.isConnected) {stop();return;}
    if(viewer.dataset.play==='true') {
      if(frame===null) frame=requestAnimationFrame(draw);
    } else if(frame!==null) {
      cancelAnimationFrame(frame);frame=null;last=0;
      drawMovement(context,exercise.id,exercise,(1-Math.cos(progress*2*Math.PI))/2);
    }
  }
  const observer=new MutationObserver(sync);
  observer.observe(viewer,{attributes:true,attributeFilter:['data-play','data-speed']});
  drawMovement(context,exercise.id,exercise,0);
  return stop;
}
