/* guide.js: what each exercise is, how to do it well, and what it asks of the body.
   Written for the LEFT side; {left} and {right} swap when she does the other side.
     kind    strength, stretch, mobility, balance or rest       pos   stand, kneel or floor        kit  needs dumbbells   brisk  gets warm quickly, not for easing pain
     level   1 gentle, 2 medium, 3 stronger                     slots what it covers in a session
     work / assist / stretch   muscles lit up on the figure
     one     the side a muscle works on, when it is only one side
     load    how much it asks of an area: 1 light, 2 medium, 3 a lot      help  how much it eases an area: 1 to 3
     no      health conditions that rule it out                 tips  a change to make for a condition
     reps or hold   [easier, normal, stronger]                  steps [text, key position]
     wrong   the first one is the mistake the figure can show */
(function () {
  'use strict';
  const Y = globalThis.Y;
  const G = Y.Guide = {};
  const add = (id, name, sk, o) => { G[id] = { id, name, sk, work: [], assist: [], stretch: [], one: {}, load: {}, help: {}, no: [], tips: {}, ...o }; };

  // ------------------------------------------------------------------ warm-up, breath and gentle movement
  add('breath', 'Standing breath', 'Pranayama', {
    kind: 'rest', pos: 'stand', level: 1, slots: ['open', 'close'], assist: ['abs'], hold: [40, 50, 60],
    help: { neck: 1, shoulder: 1, belly: 1, chest: 1 },
    steps: [['Stand tall, feet hip-width apart. Rest one hand on your belly and one on your chest.', 0], ['Breathe in through your nose for four counts. Feel your belly rise into your hand.', 0], ['Breathe out slowly for six counts and let your shoulders drop.', 0]],
    form: ['The hand on your belly moves more than the hand on your chest', 'Your out-breath is longer than your in-breath', 'Jaw, neck and shoulders stay soft'],
    wrong: ['Forcing big breaths, which can make you light-headed'], feel: 'Slow movement in your belly, and your shoulders letting go',
    easy: 'Breathe at your own pace without counting.', hard: 'Lengthen the out-breath to eight counts.'
  });
  add('neckstretch', 'Neck side stretch', 'Griva Sanchalana', {
    kind: 'stretch', pos: 'stand', level: 1, slots: ['neck', 'shoulders'], stretch: ['neck', 'traps'], hold: [16, 24, 30], one: { neck: 'R', traps: 'R' },
    load: { neck: 1 }, help: { neck: 3, shoulder: 2, upperback: 1 },
    steps: [['Stand tall and let both shoulders sink.', 0], ['Tip your {left} ear toward your {left} shoulder until the {right} side of your neck pulls gently.', 1], ['Now turn your nose a little toward your {left} armpit and hold again.', 2], ['Lift your head slowly back to the middle.', 0]],
    form: ['Both shoulders stay low and level', 'Only the weight of your head does the stretching', 'Your breathing stays slow'],
    wrong: ['Leaning the whole body and hiking the shoulder up', 'Pulling on your head with your hand'], feel: 'A mild pull from below your {right} ear to the shoulder',
    easy: 'Tilt only halfway.', hard: 'Reach your {right} fingertips toward the floor.'
  });
  add('catcow', 'Cat and cow', 'Marjaryasana–Bitilasana', {
    kind: 'mobility', pos: 'kneel', level: 1, slots: ['warm', 'spine'], assist: ['abs'], stretch: ['lowback', 'upperback'], reps: [6, 8, 10], loop: [1, 2], pace: [2.6, 0.6],
    load: { wrist: 2, knee: 2, lowback: 1, upperback: 1 }, help: { lowback: 3, upperback: 3, neck: 1, belly: 1 }, no: ['bones', 'knees', 'wrists'],
    steps: [['Come onto your hands and knees: wrists under shoulders, knees under hips.', 0], ['Breathe in. Let your belly soften, and lift your chest and tailbone.', 1], ['Breathe out. Press the floor away and round your back toward the ceiling.', 2]],
    form: ['Elbows stay soft, not locked', 'Your spine moves one piece at a time', 'Your neck follows the line of your back'],
    wrong: ['Cranking the head back and sinking into the shoulders', 'Rocking forward and back instead of bending the spine'], feel: 'Your whole back moving, with no pinching',
    easy: 'Make the movement smaller.', hard: 'Pause for a full breath in each shape.'
  });
  add('pelvictilt', 'Pelvic tilts', 'Supta Kati', {
    kind: 'mobility', pos: 'floor', level: 1, slots: ['spine'], work: ['abs'], assist: ['glutes'], stretch: ['lowback'], reps: [8, 10, 12], pace: [1.8, 1.6],
    load: { belly: 1 }, help: { lowback: 3, hip: 1, belly: 1 },
    steps: [['Lie on your back, knees bent, feet flat. Notice the small gap under your lower back.', 0], ['Breathe out, draw your belly in and press your lower back gently into the mat.', 1], ['Breathe in and let the small gap come back.', 0]],
    form: ['Your buttocks stay on the mat', 'It is only a small rock of the pelvis', 'Jaw, neck and shoulders stay relaxed'],
    wrong: ['Pushing hard with your legs', 'Holding your breath'], feel: 'Your lower belly working and your lower back easing',
    easy: 'Make the movement tiny.', hard: 'Hold the press for five counts each time.'
  });
  add('wipers', 'Knee drops', 'Supta Matsyendrasana, moving', {
    kind: 'mobility', pos: 'floor', level: 1, slots: ['twist', 'warm', 'cool'], assist: ['obliques'], stretch: ['lowback', 'abductors'], reps: [5, 6, 8], loop: [1, 0, 2, 0], pace: [2.2, 0.4],
    load: { hip: 1 }, help: { lowback: 3, hip: 3, buttock: 1 }, no: ['hips'],
    steps: [['Lie on your back, feet wider than your hips, arms out to the sides.', 0], ['Breathe out and let both knees drop slowly to one side.', 1], ['Breathe in as they come back up through the middle.', 0], ['Breathe out and let them drop to the other side.', 2]],
    form: ['Both shoulders stay on the mat', 'Go only as far as feels easy', 'Let your feet roll onto their edges'],
    wrong: ['Letting the knees crash down quickly'], feel: 'A gentle rocking through your lower back and hips',
    easy: 'Move only a few inches each way.', hard: 'Pause for a breath on each side.'
  });
  add('wrists', 'Wrist and forearm stretch', 'Manibandha', {
    kind: 'stretch', pos: 'stand', level: 1, slots: ['wrist'], stretch: ['forearms'], hold: [20, 30, 40],
    load: { wrist: 1 }, help: { wrist: 3, arm: 2 },
    steps: [['Stand tall and press your palms together in front of your chest.', 0], ['Keep your palms together and lower your hands until you feel a stretch.', 1], ['Turn your fingers down, backs of the hands together, and hold again.', 2]],
    form: ['Elbows wide, shoulders low', 'The heels of your hands stay touching', 'The stretch stays mild'],
    wrong: ['Pushing on through pain, tingling or numbness'], feel: 'A light stretch along the inside, then the outside, of your forearms',
    easy: 'Lower your hands less.', hard: 'Hold each position for a few more breaths.'
  });
  add('rest', 'Final rest', 'Savasana', {
    kind: 'rest', pos: 'floor', level: 1, slots: ['close'], hold: [60, 90, 120], help: { neck: 1, shoulder: 1, upperback: 1, lowback: 2, hip: 1 },
    steps: [['Lie on your back with a pillow under your knees, arms away from your sides, palms up.', 0], ['Close your eyes. Feel your belly rise and fall, and let the floor hold you.', 0], ['To get up, roll onto your side first, then push up with your hands.', 0]],
    form: ['Your lower back rests comfortably', 'A small pillow under your head is fine', 'Keep warm with a blanket or socks'],
    wrong: ['Jumping straight up, which can make you dizzy'], feel: 'Heavy, warm and quiet',
    easy: 'Rest on your bed instead.', hard: 'Stay for five minutes.'
  });

  // ------------------------------------------------------------------ stretches
  add('kneeschest', 'Knees to chest', 'Apanasana', {
    kind: 'stretch', pos: 'floor', level: 1, slots: ['spine', 'cool', 'hips'], stretch: ['lowback', 'glutes'], hold: [24, 32, 40],
    load: { hip: 1, knee: 1 }, help: { lowback: 3, buttock: 2, hip: 1 }, no: ['hips', 'bones'], tips: { knees: 'Hold behind your thighs instead of your shins.' },
    steps: [['Lie on your back with your knees bent.', 0], ['Bring one knee in, then the other. Hold your shins, or behind your thighs.', 1], ['Breathe slowly and let your lower back widen on the mat.', 1], ['To finish, lower one foot at a time.', 0]],
    form: ['Your head and shoulders rest on the mat', 'Your tailbone stays heavy', 'Your arms do the holding while your legs relax'],
    wrong: ['Lifting the head and straining the neck', 'Yanking the knees in'], feel: 'Your lower back letting go',
    easy: 'Hold one knee at a time.', hard: 'Rock gently from side to side.'
  });
  add('child', 'Child’s pose', 'Balasana', {
    kind: 'stretch', pos: 'kneel', level: 1, slots: ['spine', 'cool', 'shoulders'], stretch: ['lowback', 'lats', 'glutes'], hold: [24, 36, 50],
    load: { knee: 3, hip: 1, foot: 1, shoulder: 1 }, help: { lowback: 3, upperback: 2, shoulder: 1, buttock: 1 }, no: ['knees', 'hips', 'eyes', 'bones'],
    steps: [['Start on your hands and knees. Take your knees a little wider than your hips.', 0], ['Sit your hips back toward your heels and walk your hands forward.', 1], ['Rest your forehead on the mat or a cushion and breathe into your back.', 1]],
    form: ['Hips sink toward your heels', 'Arms are long, shoulders soft', 'Your forehead is supported, so your neck can let go'],
    wrong: ['Forcing the hips down when the knees pinch'], feel: 'A wide, soft stretch down your back',
    easy: 'Put a folded blanket between your hips and heels.', hard: 'Walk both hands to one side, then the other.'
  });
  add('sphinx', 'Sphinx', 'Salamba Bhujangasana', {
    kind: 'stretch', pos: 'floor', level: 1, slots: ['back', 'front', 'chest'], work: ['lowback'], assist: ['upperback'], stretch: ['abs', 'pecs'], hold: [16, 24, 36],
    load: { lowback: 1, shoulder: 1, neck: 1, belly: 1 }, help: { lowback: 2, upperback: 2, belly: 2 },
    steps: [['Lie on your front with your legs long behind you.', 0], ['Slide your elbows under your shoulders, forearms flat.', 1], ['Press down through your forearms and lift your chest. Your hips stay on the mat.', 1]],
    form: ['Elbows sit right under your shoulders', 'Neck long, eyes looking down and ahead', 'Buttocks soft, with no pinching in the lower back'],
    wrong: ['Straightening the arms, hunching the shoulders and throwing the head back', 'Pushing up into pain in the lower back'], feel: 'Your belly lengthening and your upper back waking up',
    easy: 'Slide your elbows further forward to lower your chest.', hard: 'Draw your elbows back toward your ribs without moving them.'
  });
  add('thread', 'Thread the needle', 'Parsva Balasana', {
    kind: 'stretch', pos: 'kneel', level: 1, slots: ['twist', 'shoulders', 'cool'], stretch: ['upperback', 'delts'], hold: [16, 24, 30], one: { upperback: 'L', delts: 'L' },
    load: { knee: 2, shoulder: 1, wrist: 1, neck: 1, upperback: 1 }, help: { upperback: 3, shoulder: 3, neck: 1 }, no: ['knees', 'bones', 'eyes', 'wrists'],
    steps: [['Start on your hands and knees.', 0], ['Slide your {left} arm under your chest toward the {right}, palm up.', 1], ['Rest your {left} shoulder and the side of your head on the mat. Press lightly into your {right} hand.', 1]],
    form: ['Your hips stay above your knees', 'Your shoulder carries the weight, not your neck', 'You breathe into the space between your shoulder blades'],
    wrong: ['Dropping your weight onto your neck'], feel: 'A deep stretch behind your {left} shoulder',
    easy: 'Rest your head on a cushion.', hard: 'Reach your {right} arm forward along the mat.'
  });
  add('suptwist', 'Lying twist', 'Supta Matsyendrasana', {
    kind: 'stretch', pos: 'floor', level: 1, slots: ['twist', 'cool'], stretch: ['obliques', 'glutes', 'lowback', 'pecs'], hold: [20, 30, 40], one: { obliques: 'L', glutes: 'L', pecs: 'L' },
    load: { lowback: 1, hip: 1, shoulder: 1 }, help: { lowback: 2, upperback: 2, buttock: 2, chest: 1 }, no: ['bones', 'hips'],
    steps: [['Lie on your back, knees bent, arms out to the sides.', 0], ['Let both knees come slowly down to the {right}, onto a cushion if they don’t reach the floor.', 1], ['Turn your head to the {left} if your neck likes that. Breathe and let your legs get heavy.', 1]],
    form: ['Both shoulders stay heavy on the mat', 'Your knees stay stacked', 'Every breath out softens the twist'],
    wrong: ['Pushing the knees down with your hand'], feel: 'A long stretch from your {left} hip up through your side',
    easy: 'Use a thicker cushion under your knees.', hard: 'Straighten your top leg a little.'
  });
  add('hamstrap', 'Lying hamstring stretch', 'Supta Padangusthasana', {
    kind: 'stretch', pos: 'floor', level: 1, slots: ['hams', 'cool'], stretch: ['hamstrings', 'calves'], hold: [24, 30, 45], one: { hamstrings: 'L', calves: 'L' },
    load: { thighB: 1, calf: 1 }, help: { thighB: 3, lowback: 2, calf: 2, buttock: 1 },
    steps: [['Lie on your back. Loop a strap, towel or scarf around your {left} foot.', 0], ['Slowly straighten that leg toward the ceiling until you feel a pull behind the thigh.', 1], ['Keep your {right} foot flat and your lower back relaxed. Hold and breathe.', 1]],
    form: ['Your hips stay level on the mat', 'A slightly bent knee is fine', 'Your head and shoulders stay down'],
    wrong: ['Lifting the head and shoulders to drag the leg closer', 'Bouncing the leg'], feel: 'The middle of the back of your {left} thigh',
    easy: 'Keep the knee bent and hold behind your thigh.', hard: 'Slide your other leg out straight along the mat.'
  });
  add('fig4', 'Lying figure four', 'Supta Kapotasana', {
    kind: 'stretch', pos: 'floor', level: 1, slots: ['hips', 'cool'], stretch: ['glutes', 'abductors'], hold: [24, 30, 45], one: { glutes: 'L', abductors: 'L' },
    load: { hip: 1, knee: 1 }, help: { buttock: 3, hip: 3, lowback: 2 }, no: ['hips'],
    steps: [['Lie on your back, knees bent. Rest your {left} ankle on your {right} thigh, just above the knee.', 0], ['Reach through and hold behind your {right} thigh. Draw it gently toward you.', 1], ['Keep your head and shoulders down and breathe into the stretch.', 1]],
    form: ['Your {left} foot stays flexed to protect the knee', 'Your tailbone stays on the mat', 'Your arms do the pulling, not your neck'],
    wrong: ['Pushing down on the bent knee'], feel: 'Deep in your {left} buttock, never in the knee',
    easy: 'Stay in the first position. That may be plenty.', hard: 'Draw the thigh a little closer on each breath out.'
  });
  add('butterfly', 'Butterfly', 'Baddha Konasana', {
    kind: 'stretch', pos: 'floor', level: 1, slots: ['hips', 'inner'], stretch: ['adductors'], assist: ['lowback'], hold: [24, 36, 50],
    load: { groin: 1, knee: 1, hip: 1 }, help: { groin: 3, hip: 2 }, no: ['hips'],
    steps: [['Sit on a cushion, soles of your feet together, knees out to the sides.', 0], ['Sit up tall with your hands on your legs.', 0], ['Hold your ankles and tip forward a little from your hips, chest leading.', 1]],
    form: ['You sit on the front edge of the cushion', 'Your back stays long', 'Your knees drop by their own weight'],
    wrong: ['Rounding the back and pushing the knees down', 'Bouncing the knees'], feel: 'Along your inner thighs',
    easy: 'Slide your feet further away, or put cushions under your knees.', hard: 'Bring your heels closer to you.'
  });
  add('recbutterfly', 'Reclined butterfly', 'Supta Baddha Konasana', {
    kind: 'stretch', pos: 'floor', level: 1, slots: ['inner', 'cool', 'hips'], stretch: ['adductors'], hold: [40, 50, 70],
    load: { groin: 1 }, help: { groin: 3, hip: 2, lowback: 1, belly: 1 }, no: ['hips'],
    steps: [['Lie on your back with a cushion ready on each side.', 0], ['Bring the soles of your feet together and let your knees open onto the cushions.', 1], ['Rest your hands on your belly and feel it rise and fall.', 1]],
    form: ['The cushions hold the full weight of your legs', 'Your lower back feels comfortable', 'You don’t push anything'],
    wrong: ['Letting the knees hang without support'], feel: 'A very light opening of your inner thighs',
    easy: 'Use thicker cushions.', hard: 'Use thinner cushions.'
  });
  add('lowlunge', 'Low lunge', 'Anjaneyasana', {
    kind: 'stretch', pos: 'kneel', level: 2, slots: ['front'], stretch: ['hipflexors'], work: ['glutes'], assist: ['quads'], hold: [16, 24, 32], one: { hipflexors: 'R', glutes: 'R', quads: 'L' },
    load: { knee: 3, hip: 1, thighF: 1, buttock: 1 }, help: { hip: 3, thighF: 2, lowback: 1 }, no: ['knees', 'balance'],
    steps: [['Kneel on a cushion and step your {left} foot forward, knee above ankle.', 0], ['Tuck your tailbone gently under and stand tall through your body.', 0], ['Slide your hips forward until the front of your {right} hip stretches.', 1]],
    form: ['Your front knee stays above the ankle', 'Your body stays upright, ribs over hips', 'You tuck your tailbone before you slide'],
    wrong: ['Arching the lower back, with the front knee past the toes', 'Tipping the body forward'], feel: 'The front of your {right} hip and thigh',
    easy: 'Stay near a wall and move less.', hard: 'Lift your {right} arm up beside your ear.'
  });
  add('quadstretch', 'Standing thigh stretch', 'Natarajasana, easy', {
    kind: 'stretch', pos: 'stand', level: 2, slots: ['front'], stretch: ['quads', 'hipflexors'], assist: ['abductors'], hold: [16, 24, 30], one: { quads: 'L', hipflexors: 'L', abductors: 'R' },
    load: { knee: 2, thighF: 1, foot: 1 }, help: { thighF: 3, hip: 1 }, no: ['balance', 'knees'],
    steps: [['Stand beside a wall and rest your {right} hand on it.', 0], ['Bend your {left} knee and catch your foot, sock or trouser leg behind you.', 1], ['Point that knee straight down and tuck your tailbone until the thigh stretches.', 1]],
    form: ['Your knees stay close together', 'You stand tall', 'Your standing knee stays soft'],
    wrong: ['Pulling the knee out to the side and arching the back'], feel: 'The front of your {left} thigh',
    easy: 'Loop a strap round your ankle to reach it.', hard: 'Press your foot lightly back into your hand.'
  });
  add('calfwall', 'Calf stretch at the wall', 'Parsvottanasana at a wall', {
    kind: 'stretch', pos: 'stand', level: 1, slots: ['calves', 'cool'], stretch: ['calves'], hold: [20, 30, 40], one: { calves: 'R' },
    load: { calf: 1 }, help: { calf: 3, foot: 3, thighB: 1 },
    steps: [['Face a wall with your hands on it at shoulder height.', 0], ['Step your {right} foot back, toes pointing at the wall, and press that heel down.', 1], ['Bend your front knee until your back calf stretches.', 1]],
    form: ['Your back heel stays down', 'Your back toes point straight ahead', 'Your body makes one long line'],
    wrong: ['The back foot turning out and the heel lifting'], feel: 'The middle of your {right} calf',
    easy: 'Take a shorter step.', hard: 'Bend your back knee a little to reach the lower calf.'
  });
  add('halfdog', 'Half dog at the wall', 'Ardha Uttanasana', {
    kind: 'stretch', pos: 'stand', level: 1, slots: ['hams', 'shoulders', 'spine', 'cool'], stretch: ['hamstrings', 'lats'], assist: ['upperback'], hold: [16, 24, 32],
    load: { thighB: 1, shoulder: 1, lowback: 1 }, help: { upperback: 3, shoulder: 2, thighB: 2, lowback: 2 },
    steps: [['Stand facing a wall with your hands on it at waist height.', 0], ['Walk your feet back and fold from your hips until your back is long and flat.', 1], ['Press your hands into the wall and reach your hips away from them.', 1]],
    form: ['Your ears are level with your arms', 'Your knees stay soft', 'You bend at the hips, not the waist'],
    wrong: ['Rounding the back and hanging the head'], feel: 'Behind your thighs and along the sides of your back',
    easy: 'Fold only halfway and bend your knees more.', hard: 'Straighten your legs a little more.'
  });
  add('downdog', 'Downward dog', 'Adho Mukha Svanasana', {
    kind: 'strength', pos: 'kneel', level: 3, slots: ['push', 'hams', 'calves'], work: ['delts', 'triceps'], assist: ['abs', 'upperback'], stretch: ['hamstrings', 'calves', 'lats'], hold: [12, 18, 28],
    load: { wrist: 3, shoulder: 3, arm: 2, thighB: 2, calf: 2, neck: 1 }, help: { thighB: 1, upperback: 1 }, no: ['eyes', 'bp', 'wrists', 'balance'],
    steps: [['Start on your hands and knees, toes tucked, fingers spread wide.', 0], ['Breathe out and lift your hips up and back. Keep your knees a little bent.', 1], ['Press the floor away so your back grows long. Let your head hang.', 1]],
    form: ['A long back matters more than straight legs', 'Your weight shifts back toward your legs', 'Your fingers press down evenly'],
    wrong: ['Rounding the back and dumping weight into the shoulders'], feel: 'Strong arms, long back, a pull behind the legs',
    easy: 'Do half dog at the wall.', hard: 'Ease one heel at a time toward the floor.'
  });
  add('legswall', 'Legs up the wall', 'Viparita Karani', {
    kind: 'rest', pos: 'floor', level: 1, slots: ['close', 'cool', 'hams'], stretch: ['hamstrings'], hold: [60, 90, 150],
    load: { thighB: 1 }, help: { calf: 3, foot: 3, lowback: 2, thighB: 1, knee: 1 }, no: ['eyes', 'bp', 'hips'],
    steps: [['Sit sideways next to a wall, then lower yourself onto your back.', 0], ['Slide your legs up the wall. Move your hips away from it if your legs pull.', 1], ['Rest your arms out to the sides and breathe slowly.', 1]],
    form: ['Your lower back and head rest easily', 'Your knees are soft', 'Your face stays relaxed'],
    wrong: ['Staying up if your feet tingle or your head feels full'], feel: 'Your legs getting lighter',
    easy: 'Rest your calves on the edge of your bed instead.', hard: 'Stay for five minutes.'
  });
  add('sidebend', 'Standing side bend', 'Parsva Urdhva Hastasana', {
    kind: 'stretch', pos: 'stand', level: 1, slots: ['side', 'warm', 'cool'], stretch: ['obliques', 'lats'], hold: [12, 18, 24], one: { obliques: 'L', lats: 'L' },
    load: { shoulder: 1, lowback: 1 }, help: { upperback: 2, lowback: 1 }, no: ['bones'],
    steps: [['Stand with your feet a little wider than your hips.', 0], ['Breathe in and reach your {left} arm up beside your ear.', 1], ['Breathe out and lean to the {right}, sliding your {right} hand down your leg.', 1]],
    form: ['Both feet press down evenly', 'Your body stays flat, as if between two walls', 'You reach up first, then over'],
    wrong: ['Twisting, or dropping the chest forward'], feel: 'All down your {left} side',
    easy: 'Keep the top hand on your hip.', hard: 'Take one more breath and reach a little longer.'
  });
  add('chestwall', 'Chest stretch at the wall', 'Parsva Hasta', {
    kind: 'stretch', pos: 'stand', level: 1, slots: ['chest', 'shoulders', 'cool'], stretch: ['pecs', 'delts', 'biceps'], hold: [16, 24, 32], one: { pecs: 'L', delts: 'L', biceps: 'L' },
    load: { shoulder: 1, chest: 1, arm: 1 }, help: { chest: 3, shoulder: 2, upperback: 2, arm: 1, neck: 1 },
    steps: [['Stand an arm’s length from a wall on your {left}. Place your {left} palm on it, just below shoulder height.', 0], ['Turn your feet and body slowly to the {right} until your chest opens.', 1], ['Keep that shoulder low and breathe.', 1]],
    form: ['Your shoulder stays down, away from your ear', 'Your whole body turns, not just your chest', 'Your ribs stay down'],
    wrong: ['Hiking the shoulder up and arching the back'], feel: 'Across the front of your {left} shoulder and chest',
    easy: 'Bend your elbow, or place your hand lower.', hard: 'Turn a little further.'
  });
  add('hug', 'Big hug', 'Garudasana arms, easy', {
    kind: 'stretch', pos: 'stand', level: 1, slots: ['shoulders', 'neck', 'cool'], stretch: ['upperback', 'delts'], hold: [16, 22, 30],
    load: { shoulder: 1, upperback: 1 }, help: { upperback: 3, shoulder: 2, neck: 1 }, no: ['bones'],
    steps: [['Stand tall and open your arms wide as you breathe in.', 0], ['Breathe out, wrap your arms around yourself and hold your shoulders.', 1], ['Let your head drop a little and breathe into the space between your shoulder blades.', 1]],
    form: ['Your elbows point forward', 'Your shoulders stay low', 'Your breath widens your upper back'],
    wrong: ['Shrugging the shoulders up to the ears'], feel: 'Between your shoulder blades',
    easy: 'Hold your upper arms instead of your shoulders.', hard: 'Lift your elbows a little.'
  });
  add('triceps', 'Overhead arm stretch', 'Gomukhasana arm', {
    kind: 'stretch', pos: 'stand', level: 1, slots: ['shoulders', 'cool'], stretch: ['triceps', 'lats'], hold: [14, 20, 28], one: { triceps: 'L', lats: 'L' },
    load: { shoulder: 2, arm: 1, neck: 1 }, help: { arm: 3, upperback: 1 },
    steps: [['Stand tall and reach your {left} arm up.', 0], ['Bend that elbow so your hand drops behind your neck.', 1], ['With your {right} hand, ease the elbow gently back.', 1]],
    form: ['Your head stays up, not pushed forward', 'Your ribs stay down', 'The {right} hand only guides'],
    wrong: ['Pushing the head forward, or arching the back'], feel: 'The back of your {left} upper arm',
    easy: 'Do it without the helping hand.', hard: 'Lean slightly to the {right}.'
  });

  // ------------------------------------------------------------------ strength
  add('chairpose', 'Squat hold', 'Utkatasana', {
    kind: 'strength', pos: 'stand', level: 2, slots: ['legs'], work: ['quads', 'glutes'], assist: ['lowback', 'delts', 'calves', 'abs'], hold: [10, 16, 24],
    load: { knee: 3, thighF: 3, buttock: 2, lowback: 2, hip: 1, shoulder: 1, calf: 1 }, no: ['knees'], tips: { bp: 'Keep your arms low and keep breathing out.' },
    steps: [['Stand with your feet hip-width apart, arms out in front.', 0], ['Push your hips back and down, as if to sit down.', 1], ['Reach your arms forward and up. Keep your weight in your heels.', 1]],
    form: ['You can still see your toes in front of your knees', 'Your chest stays lifted and your back long', 'Your heels stay heavy'],
    wrong: ['Heels lifting, knees far past the toes, back rounding', 'Holding your breath'], feel: 'Thighs and buttocks working hard',
    easy: 'Bend only a little.', hard: 'Sink an inch lower.'
  });
  add('warrior2', 'Warrior two', 'Virabhadrasana II', {
    kind: 'strength', pos: 'stand', level: 2, slots: ['legs', 'inner'], work: ['quads', 'glutes', 'delts'], assist: ['abductors', 'obliques'], stretch: ['adductors'], hold: [12, 20, 30], one: { quads: 'L', glutes: 'L', abductors: 'L' },
    load: { knee: 2, thighF: 3, hip: 2, buttock: 2, groin: 2, shoulder: 2, foot: 1, upperback: 1 }, no: ['balance', 'hips'],
    steps: [['Step your feet wide apart. Turn your {left} foot out and your {right} toes slightly in.', 0], ['Raise your arms to shoulder height.', 0], ['Bend your {left} knee over the ankle and look past your {left} hand.', 1]],
    form: ['Your front knee points over your second toe', 'Your back leg is straight and strong', 'Your shoulders stay stacked over your hips'],
    wrong: ['The front knee falling inward and the body leaning over it'], feel: 'Your front thigh working and your inner thighs opening',
    easy: 'Take a shorter step and rest your hands on your hips.', hard: 'Bend the front knee a little deeper.'
  });
  add('warrior1', 'Warrior one', 'Virabhadrasana I', {
    kind: 'strength', pos: 'stand', level: 2, slots: ['legs', 'front'], work: ['quads', 'glutes'], assist: ['delts', 'abs', 'calves'], stretch: ['hipflexors'], hold: [12, 20, 28], one: { quads: 'L', glutes: 'L', hipflexors: 'R', calves: 'R' },
    load: { knee: 2, thighF: 3, hip: 2, buttock: 2, shoulder: 2, calf: 1, lowback: 1, foot: 1 }, no: ['balance'], tips: { bp: 'Keep your hands on your hips instead of overhead.' },
    steps: [['Step your {left} foot forward and your {right} foot back, hands on your hips.', 0], ['Bend your front knee over the ankle and press your back heel down.', 1], ['Lift your arms, palms facing each other. Hold and breathe.', 1]],
    form: ['Your front knee stays above the ankle', 'Your hips face forward', 'Your ribs stay down as your arms lift'],
    wrong: ['Arching the back, with the front knee past the toes'], feel: 'Your front thigh, and the front of your back hip',
    easy: 'Stay near a wall and keep your hands low.', hard: 'Hold for two more breaths.'
  });
  add('goddess', 'Goddess squat', 'Utkata Konasana', {
    kind: 'strength', pos: 'stand', level: 2, slots: ['legs', 'inner'], work: ['quads', 'adductors', 'glutes'], assist: ['delts', 'upperback', 'calves'], reps: [6, 8, 12], pace: [2, 1.2],
    load: { knee: 2, thighF: 3, groin: 2, hip: 2, buttock: 2, shoulder: 1 }, no: ['knees', 'hips'],
    steps: [['Stand with your feet wide, toes turned out, arms up like a cactus.', 0], ['Bend your knees and lower your hips, knees going over your toes.', 1], ['Press through your heels and rise.', 0]],
    form: ['Your knees open in line with your toes', 'Your chest stays tall', 'Your tailbone points down'],
    wrong: ['Knees falling inward and the chest tipping forward'], feel: 'Inner thighs, fronts of thighs and buttocks',
    easy: 'Lower only a few inches, hands on your thighs.', hard: 'Hold at the bottom for three counts.'
  });
  add('sidelift', 'Side leg lifts', 'Standing hip lift', {
    kind: 'strength', pos: 'stand', level: 1, slots: ['hips', 'balance'], work: ['abductors'], assist: ['glutes', 'obliques'], reps: [6, 10, 14], pace: [1.4, 1],
    load: { hip: 2, buttock: 1, foot: 1, knee: 1 },
    steps: [['Stand tall facing a wall, hands resting on it.', 0], ['Keep your toes facing forward and lift your {left} leg out to the side.', 1], ['Lower it slowly.', 0]],
    form: ['Your body stays upright', 'Your toes face forward, not up', 'Your standing knee stays soft'],
    wrong: ['Leaning the body away and turning the toes up'], feel: 'The outside of your {left} hip, and the hip you stand on',
    easy: 'Tap your foot out to the side instead of lifting.', hard: 'Hold with one hand only.'
  });
  add('heelraise', 'Heel raises', 'Tadasana on tiptoe', {
    kind: 'strength', pos: 'stand', level: 1, slots: ['ankle', 'balance'], work: ['calves'], assist: ['glutes', 'abs'], reps: [8, 12, 16], pace: [1.5, 0.8],
    load: { calf: 3, foot: 2 },
    steps: [['Face a wall, fingertips on it, feet hip-width apart.', 0], ['Press through the balls of your feet and lift both heels.', 1], ['Lower slowly, for a count of three.', 0]],
    form: ['Your weight is over your big and second toes', 'Your ankles stay straight, not rolling out', 'Your body rises straight up'],
    wrong: ['Leaning on the wall and tipping forward'], feel: 'Your calves',
    easy: 'Lift only halfway.', hard: 'Lift on two feet and lower on one.'
  });
  add('tree', 'Tree', 'Vrksasana', {
    kind: 'balance', pos: 'stand', level: 2, slots: ['balance'], work: ['abductors', 'calves'], assist: ['quads', 'glutes', 'abs'], stretch: ['adductors'], hold: [12, 20, 30], one: { abductors: 'R', calves: 'R', quads: 'R', glutes: 'R', adductors: 'L' },
    load: { foot: 2, hip: 2, calf: 2, knee: 1, groin: 1 }, no: ['balance', 'hips'],
    steps: [['Stand tall near a wall, palms together at your chest.', 0], ['Place your {left} foot against your {right} calf and let that knee open to the side.', 1], ['Look at one still spot and breathe. Touch the wall if you wobble.', 1]],
    form: ['Your foot rests on the calf or ankle, never on the knee', 'Your standing knee stays soft', 'Your hips stay level'],
    wrong: ['Pressing the foot on the knee and pushing the hip out to the side'], feel: 'Your standing foot, calf and outer hip',
    easy: 'Keep your toes on the floor and rest your heel on your ankle.', hard: 'Float both arms up overhead.'
  });
  add('warrior3', 'Warrior three at the wall', 'Virabhadrasana III', {
    kind: 'balance', pos: 'stand', level: 3, slots: ['hips', 'balance', 'back'], work: ['glutes', 'hamstrings'], assist: ['lowback', 'abductors', 'upperback'], hold: [8, 12, 18], one: { hamstrings: 'R', abductors: 'R' },
    load: { lowback: 2, buttock: 3, thighB: 2, foot: 2, hip: 2, knee: 1, shoulder: 1 }, no: ['balance', 'hips'],
    steps: [['Face a wall, hands on it at hip height, and fold forward from your hips.', 0], ['Shift onto your {right} leg and lift your {left} leg behind you.', 1], ['Grow long from head to heel, with both hips facing the floor.', 1]],
    form: ['Your back stays long and flat', 'Both hips face the floor', 'Your standing knee stays soft'],
    wrong: ['Rounding the back and letting the lifted hip roll open'], feel: 'Your {right} buttock and the back of your {right} thigh',
    easy: 'Keep the lifted toes on the floor.', hard: 'Lighten your hands on the wall.'
  });
  add('wallpush', 'Wall push-ups', 'Chaturanga at a wall', {
    kind: 'strength', pos: 'stand', level: 1, slots: ['push'], work: ['pecs', 'triceps'], assist: ['delts', 'abs'], reps: [6, 10, 14], pace: [1.8, 0.4],
    load: { shoulder: 2, wrist: 2, arm: 2, chest: 2 }, no: ['wrists'],
    steps: [['Stand an arm’s length from a wall, palms on it at shoulder height.', 0], ['Bend your elbows and bring your chest toward the wall.', 1], ['Press the wall away until your arms are straight.', 0]],
    form: ['Your body makes one line from head to heels', 'Your elbows angle down, not out like wings', 'Your shoulders stay away from your ears'],
    wrong: ['Hips sagging forward and elbows flaring up'], feel: 'Your chest and the backs of your arms',
    easy: 'Stand closer to the wall.', hard: 'Step your feet further back, or use a kitchen counter.'
  });
  add('kneeplank', 'Knee plank', 'Phalakasana, easy', {
    kind: 'strength', pos: 'kneel', level: 2, slots: ['core', 'push'], work: ['abs'], assist: ['delts', 'triceps', 'pecs'], hold: [8, 14, 22],
    load: { wrist: 3, shoulder: 2, arm: 2, lowback: 2, belly: 3, knee: 2 }, no: ['wrists', 'knees', 'bp'],
    steps: [['Start on your hands and knees, wrists under your shoulders.', 0], ['Walk your knees back until you make one line from head to knees.', 1], ['Draw your belly in and keep breathing.', 1]],
    form: ['Your hips stay in line, not high or low', 'You press the floor away', 'You look at the floor just ahead of your hands'],
    wrong: ['Hips sagging and the lower back arching'], feel: 'Your belly, all the way round',
    easy: 'Hold for just two breaths, and rest.', hard: 'Tuck your toes and lift your knees.'
  });
  add('plank', 'Full plank', 'Phalakasana', {
    kind: 'strength', pos: 'kneel', level: 3, slots: ['core', 'push'], work: ['abs', 'delts'], assist: ['triceps', 'pecs', 'quads', 'glutes'], hold: [8, 14, 24],
    load: { wrist: 3, shoulder: 3, arm: 2, lowback: 2, belly: 3, foot: 1 }, no: ['wrists', 'bp', 'balance'],
    steps: [['Start on your hands and knees with your toes tucked.', 0], ['Step your feet back until you make one straight line from head to heels.', 1], ['Draw your belly in, press your heels back and breathe.', 1]],
    form: ['Your hips stay level with your shoulders and heels', 'Your shoulders sit above your wrists', 'Your neck stays long'],
    wrong: ['Hips sagging and the lower back arching'], feel: 'Belly, shoulders and thighs together',
    easy: 'Lower your knees.', hard: 'Hold for two more breaths.'
  });
  add('birddog', 'Bird dog', 'Dandayamana Bharmanasana', {
    kind: 'strength', pos: 'kneel', level: 1, slots: ['back', 'core', 'hips'], work: ['lowback', 'glutes'], assist: ['delts', 'abs', 'upperback', 'hamstrings'], reps: [4, 6, 8], pace: [1.6, 3], one: { glutes: 'R', hamstrings: 'R', delts: 'L', upperback: 'L' },
    load: { wrist: 2, knee: 2, shoulder: 1, lowback: 1, neck: 1, buttock: 1, hip: 1 }, help: { lowback: 2 }, no: ['knees', 'wrists'],
    steps: [['Start on your hands and knees, belly gently drawn in.', 0], ['Reach your {left} arm forward and your {right} leg back.', 1], ['Hold for three counts, as if a cup of tea were on your back.', 1], ['Come back with control.', 0]],
    form: ['Your back stays flat and still', 'Your hips stay level', 'You reach long rather than high'],
    wrong: ['Lifting too high, so the back sags and the hips twist'], feel: 'Your lower back, buttocks and the backs of your shoulders',
    easy: 'Move only the leg, or only the arm.', hard: 'Hold for five counts.'
  });
  add('bridge', 'Bridge', 'Setu Bandha Sarvangasana', {
    kind: 'strength', pos: 'floor', level: 1, slots: ['hips', 'front'], work: ['glutes', 'hamstrings'], assist: ['lowback', 'abs'], stretch: ['hipflexors'], reps: [6, 10, 14], pace: [1.8, 2],
    load: { buttock: 2, thighB: 2, lowback: 1, neck: 1, knee: 1, hip: 1 }, help: { lowback: 2, hip: 1, knee: 1 }, no: ['eyes'],
    steps: [['Lie on your back, knees bent, feet flat and hip-width apart.', 0], ['Press through your heels, squeeze your buttocks and lift your hips.', 1], ['Make one line from your shoulders to your knees.', 1], ['Lower slowly, one piece of your back at a time.', 0]],
    form: ['Your knees stay hip-width apart', 'Your buttocks do the work, not your lower back', 'You look at the ceiling and don’t turn your head'],
    wrong: ['Pushing so high that the back arches and the knees splay'], feel: 'Your buttocks and the backs of your thighs',
    easy: 'Lift only halfway.', hard: 'Hold each lift for five counts.'
  });
  add('clam', 'Clamshell', 'Side-lying hip opener', {
    kind: 'strength', pos: 'floor', level: 1, slots: ['hips'], work: ['abductors', 'glutes'], reps: [8, 12, 16], pace: [1.3, 1], one: { abductors: 'L', glutes: 'L' },
    load: { hip: 1, buttock: 2, shoulder: 1 }, help: { hip: 2, knee: 2 }, no: ['hips'],
    steps: [['Lie on your {right} side, hips and knees bent, heels together, head on your arm.', 0], ['Keep your feet touching and lift your {left} knee, like a shell opening.', 1], ['Lower it slowly.', 0]],
    form: ['Your hips stay stacked and still', 'Your heels stay together', 'Your waist stays long'],
    wrong: ['Rolling the hips backward to lift the knee higher'], feel: 'The outside of your {left} buttock',
    easy: 'Open only halfway.', hard: 'Hold for three counts at the top.'
  });
  add('toetaps', 'Toe taps', 'Supta Padasana, easy', {
    kind: 'strength', pos: 'floor', level: 2, slots: ['core'], work: ['abs'], assist: ['hipflexors', 'obliques'], reps: [5, 8, 12], pace: [1.6, 0.3], one: { hipflexors: 'L' },
    load: { belly: 2, hip: 1, lowback: 1 }, no: ['hips'],
    steps: [['Lie on your back. Lift your legs one at a time so your knees are over your hips.', 0], ['Press your lower back gently into the mat.', 0], ['Lower your {left} toes to tap the floor, then bring the leg back up.', 1]],
    form: ['Your lower back never leaves the mat', 'Your knee keeps the same bend', 'You breathe out as the foot goes down'],
    wrong: ['The lower back arching off the mat'], feel: 'Deep in your lower belly',
    easy: 'Keep one foot on the floor while the other taps.', hard: 'Straighten the leg a little as it lowers.'
  });
  add('sideplank', 'Side plank on knees', 'Vasisthasana, easy', {
    kind: 'strength', pos: 'floor', level: 3, slots: ['core', 'side'], work: ['obliques'], assist: ['delts', 'abductors', 'abs'], hold: [8, 12, 20], one: { obliques: 'R', delts: 'R', abductors: 'R' },
    load: { shoulder: 3, arm: 1, hip: 1, lowback: 1, belly: 2, knee: 1, neck: 1 }, no: ['hips', 'bp'],
    steps: [['Lie on your {right} side, elbow under your shoulder, knees bent.', 0], ['Press down through your forearm and lift your hips.', 1], ['Make one line from your head to your knees and keep breathing.', 1]],
    form: ['Your elbow sits right under your shoulder', 'Your hips stay forward and lifted', 'Your neck stays in line with your back'],
    wrong: ['Hips sinking back and the shoulder collapsing'], feel: 'The side of your waist nearest the floor',
    easy: 'Lift for one breath, lower, and repeat.', hard: 'Reach your top arm to the ceiling.'
  });
  add('locust', 'Low locust', 'Salabhasana', {
    kind: 'strength', pos: 'floor', level: 2, slots: ['back', 'pull'], work: ['lowback', 'upperback'], assist: ['glutes', 'triceps'], reps: [4, 6, 8], pace: [1.8, 2.6],
    load: { lowback: 2, neck: 1, upperback: 2, buttock: 1, belly: 1 }, tips: { bp: 'Lift only a little and keep breathing.' },
    steps: [['Lie on your front, forehead on the mat, arms by your sides.', 0], ['Slide your shoulder blades back. Lift your head, chest and hands a little.', 1], ['Breathe out and lower slowly.', 0]],
    form: ['Your feet stay on the mat', 'You look down, so your neck stays long', 'You lift with your back, not by kicking'],
    wrong: ['Throwing the head back and kicking the legs up'], feel: 'All along your spine, evenly',
    easy: 'Keep your hands on the mat and lift only your head and chest.', hard: 'Lift your legs an inch as well.'
  });
  add('cactus', 'Cactus arms', 'Goal-post squeeze', {
    kind: 'strength', pos: 'stand', level: 1, slots: ['pull', 'chest'], work: ['upperback'], assist: ['delts', 'traps'], stretch: ['pecs'], reps: [6, 10, 14], pace: [1.8, 1],
    load: { shoulder: 1, upperback: 1 }, help: { upperback: 2, neck: 1, chest: 1, shoulder: 1 },
    steps: [['Stand tall. Bring your forearms up in front of you, elbows at shoulder height.', 0], ['Open your arms wide and squeeze your shoulder blades together.', 1], ['Bring your arms back together slowly.', 0]],
    form: ['Your elbows stay level with your shoulders', 'Your ribs stay down', 'Your shoulders stay low'],
    wrong: ['Arching the back and shrugging the shoulders'], feel: 'Between your shoulder blades, and an opening across your chest',
    easy: 'Keep your elbows lower.', hard: 'Hold the squeeze for five counts.'
  });
  add('towelrow', 'Towel pull', 'Standing pull', {
    kind: 'strength', pos: 'stand', level: 1, slots: ['pull'], work: ['upperback', 'lats', 'biceps'], assist: ['forearms', 'delts'], reps: [8, 12, 16], pace: [1.5, 1],
    load: { arm: 2, shoulder: 1, wrist: 1, upperback: 2 }, help: { upperback: 2, neck: 1 },
    steps: [['Stand tall. Hold a rolled towel in both hands and pull it tight.', 0], ['Keep pulling it apart as you draw your elbows back past your ribs.', 1], ['Squeeze your shoulder blades for a count of two.', 1], ['Reach forward again with the towel still tight.', 0]],
    form: ['The towel stays tight the whole time', 'Your elbows brush past your ribs', 'Your chest stays lifted'],
    wrong: ['Elbows flying up, shoulders hunching, body leaning back'], feel: 'Your upper back and the fronts of your arms',
    easy: 'Pull the towel less hard.', hard: 'Pull harder and slow the movement down.'
  });
  add('curls', 'Biceps curls', 'With dumbbells', {
    kind: 'strength', pos: 'stand', level: 1, kit: true, slots: ['arms'], work: ['biceps'], assist: ['forearms', 'delts'], reps: [6, 10, 14], pace: [1.5, 0.5],
    load: { arm: 2, wrist: 1 },
    steps: [['Stand tall with a dumbbell in each hand, palms facing forward.', 0], ['Keep your elbows by your ribs and bend your arms.', 1], ['Lower slowly, for a count of three.', 0]],
    form: ['Your elbows stay still by your sides', 'Your body doesn’t sway', 'You lower more slowly than you lift'],
    wrong: ['Leaning back and swinging the elbows forward'], feel: 'The fronts of your upper arms',
    easy: 'Use lighter dumbbells, or lift one arm at a time.', hard: 'Take three counts up and four counts down.'
  });
  add('triangle', 'Triangle', 'Trikonasana', {
    kind: 'stretch', pos: 'stand', level: 2, slots: ['side', 'hams', 'inner'], work: ['obliques'], assist: ['quads', 'delts'], stretch: ['hamstrings', 'adductors'], hold: [14, 20, 28], one: { hamstrings: 'L', adductors: 'L' },
    load: { lowback: 2, hip: 2, thighB: 2, groin: 2, shoulder: 1, knee: 1, neck: 1, belly: 1 }, help: { groin: 1 }, no: ['balance', 'bones', 'hips'],
    steps: [['Step your feet wide, {left} foot turned out, arms out to the sides.', 0], ['Reach to the {left}, then tip from the hip. Rest your {left} hand on a block or your shin.', 1], ['Stretch your {right} arm up. Keep both legs long, knees soft.', 1]],
    form: ['Your chest faces forward, not down', 'Both sides of your waist stay long', 'Your hand rests lightly, without leaning'],
    wrong: ['Dropping the chest and rounding to reach lower'], feel: 'Inner thigh, back of the front leg, and your side',
    easy: 'Rest your hand on your shin.', hard: 'Look up at your top hand.'
  });

  // ------------------------------------------------------------------ standing warm-ups
  add('armsweeps', 'Open-heart arm sweeps', 'Hasta Uttanasana, sweeping', {
    kind: 'mobility', pos: 'stand', level: 1, slots: ['warm', 'chest', 'shoulders'], assist: ['delts', 'upperback'], stretch: ['pecs'], reps: [8, 10, 12], pace: [1.5, 0.5],
    load: { shoulder: 1 }, help: { chest: 2, shoulder: 2, upperback: 2, arm: 1 },
    steps: [['Stand tall and reach both arms forward, palms facing each other.', 0], ['Breathe in and sweep your arms wide, lifting your chest.', 1], ['Breathe out and bring your palms back toward each other.', 0]],
    form: ['Your chest opens, your lower back stays long', 'Your shoulders stay away from your ears', 'One breath for each sweep'],
    wrong: ['Leaning back and letting the head drop'], feel: 'Across the front of your chest and shoulders',
    easy: 'Sweep your arms only halfway.', hard: 'Rise onto your toes each time you open.'
  });
  add('torsoturn', 'Standing twists', 'Katichakrasana', {
    kind: 'mobility', pos: 'stand', level: 1, slots: ['warm', 'twist'], work: ['obliques'], assist: ['delts'], stretch: ['upperback'], reps: [6, 8, 10], loop: [1, 0, 2, 0], pace: [1.3, 0.3],
    load: { lowback: 1, upperback: 1, shoulder: 1 }, help: { upperback: 3, lowback: 2, neck: 1 }, no: ['bones'],
    steps: [['Stand with your feet wider than your hips, arms out to the sides.', 0], ['Breathe out and turn your chest to one side. Let your eyes follow.', 1], ['Come back to the middle, then turn to the other side.', 2]],
    form: ['Your hips face mostly forward', 'You turn from your ribs, not your arms', 'Your knees stay soft'],
    wrong: ['Swinging fast and letting the arms do the work'], feel: 'Your waist and your upper back',
    easy: 'Cross your arms on your chest and turn less.', hard: 'Pause for a breath at each end.'
  });
  add('halfsun', 'Half sun salute', 'Ardha Surya Namaskar', {
    kind: 'mobility', pos: 'stand', level: 1, slots: ['warm', 'hams', 'spine'], assist: ['delts', 'lowback', 'glutes'], stretch: ['hamstrings', 'lats'], reps: [5, 6, 8], loop: [1, 2], pace: [2.2, 0.7],
    load: { shoulder: 1, thighB: 1, lowback: 1 }, help: { thighB: 2, lowback: 2, upperback: 2, shoulder: 1 }, no: ['eyes'], tips: { bp: 'Come up slowly, and stop if you feel light-headed.' },
    steps: [['Stand tall with your feet hip-width apart.', 0], ['Breathe in and reach both arms up.', 1], ['Breathe out, push your hips back and fold with a long, flat back.', 2], ['Press into your heels and sweep back up.', 1]],
    form: ['You fold from your hips, not your waist', 'Your knees stay soft', 'Your back stays long all the way down and up'],
    wrong: ['Rounding the back and letting the head hang', 'Rushing up, which can make you dizzy'], feel: 'The backs of your thighs and the whole length of your back',
    easy: 'Fold only halfway.', hard: 'Touch your shins and pause for a breath.'
  });
  add('squatreach', 'Squat and reach', 'Utkatasana flow', {
    kind: 'mobility', pos: 'stand', level: 1, brisk: true, slots: ['warm', 'legs', 'hips'], work: ['quads', 'glutes'], assist: ['delts', 'abs'], reps: [6, 8, 10], loop: [1, 2], pace: [1.4, 0.4],
    load: { knee: 2, thighF: 2, buttock: 1, hip: 1, shoulder: 1 }, help: { hip: 2 }, no: ['knees'],
    steps: [['Stand with your feet a little wider than your hips.', 0], ['Breathe out, sit your hips back and reach down in front of you.', 1], ['Breathe in, press through your heels and reach up tall.', 2]],
    form: ['Your knees point the same way as your toes', 'Your heels stay down', 'Your chest stays lifted'],
    wrong: ['Bending forward from the waist instead of sitting back'], feel: 'Your thighs, your buttocks and warmth all over',
    easy: 'Bend your knees only a little.', hard: 'Rise onto your toes at the top.'
  });
  add('kneedrive', 'Standing knee lifts', 'Marching mountain', {
    kind: 'mobility', pos: 'stand', level: 1, brisk: true, slots: ['warm', 'core', 'balance'], work: ['hipflexors', 'abs'], assist: ['quads', 'calves', 'delts'], reps: [6, 8, 10], loop: [1, 0, 2, 0], pace: [0.9, 0.2],
    load: { hip: 1, foot: 2, belly: 1, knee: 1 }, help: { hip: 2, lowback: 1 }, no: ['balance', 'hips'],
    steps: [['Stand tall and reach both arms up.', 0], ['Pull your elbows down as you lift one knee to hip height.', 1], ['Reach up again, then lift the other knee.', 2]],
    form: ['You stay tall as the knee comes up', 'Your belly draws in', 'Your standing knee stays soft'],
    wrong: ['Leaning back to get the knee higher'], feel: 'Your belly and the fronts of your hips',
    easy: 'Lift the knee lower, near a wall.', hard: 'Go a little faster, or pause on one leg.'
  });
  add('puppy', 'Puppy pose', 'Uttana Shishosana', {
    kind: 'stretch', pos: 'kneel', level: 1, slots: ['shoulders', 'chest', 'spine', 'cool'], stretch: ['lats', 'pecs', 'upperback'], hold: [20, 30, 40],
    load: { knee: 2, shoulder: 1, wrist: 1, neck: 1 }, help: { shoulder: 3, upperback: 3, chest: 2, lowback: 1 }, no: ['knees', 'eyes'],
    steps: [['Start on your hands and knees.', 0], ['Keep your hips above your knees and walk your hands forward.', 1], ['Let your chest melt toward the mat and breathe.', 1]],
    form: ['Your hips stay above your knees', 'Your arms are long and active', 'Your neck stays relaxed'],
    wrong: ['Sinking into the lower back when the shoulders are tight'], feel: 'Your armpits, chest and upper back',
    easy: 'Walk your hands less far, or rest your forehead on a cushion.', hard: 'Place your elbows on the mat and bring your palms together.'
  });

  // ------------------------------------------------------------------ stronger moves with no equipment
  add('squat', 'Squats', 'Utkatasana, moving', {
    kind: 'strength', pos: 'stand', level: 1, slots: ['legs'], work: ['quads', 'glutes'], assist: ['hamstrings', 'abs', 'lowback'], reps: [8, 12, 16], pace: [1.6, 0.6],
    load: { knee: 2, thighF: 2, buttock: 2, hip: 1, lowback: 1 }, no: ['knees'], tips: { hips: 'Keep your hips above your knees.' },
    steps: [['Stand with your feet a little wider than your hips, palms together.', 0], ['Push your hips back and bend your knees, chest lifted.', 1], ['Press through your heels and stand up tall.', 0]],
    form: ['Your knees point the same way as your toes', 'Your weight stays in your heels', 'Your back stays long'],
    wrong: ['Heels lifting, knees falling in and the back rounding'], feel: 'The fronts of your thighs and your buttocks',
    easy: 'Go only a quarter of the way down.', hard: 'Pause at the bottom for three counts.'
  });
  add('lunge', 'Step-back lunges', 'Anjaneyasana, moving', {
    kind: 'strength', pos: 'stand', level: 2, slots: ['legs', 'hips'], work: ['quads', 'glutes'], assist: ['hamstrings', 'calves', 'abs'], stretch: ['hipflexors'], reps: [5, 8, 10], pace: [1.6, 0.5], one: { quads: 'L', glutes: 'L', hamstrings: 'L', hipflexors: 'R', calves: 'R' },
    load: { knee: 3, thighF: 2, buttock: 2, hip: 2, foot: 2 }, no: ['knees', 'balance'],
    steps: [['Stand tall with your hands on your hips.', 0], ['Step your {right} foot back and bend both knees toward the floor.', 1], ['Press through your {left} heel and step back up.', 0]],
    form: ['Your front knee stays above your ankle', 'Your body stays upright', 'The back knee stops before the floor'],
    wrong: ['Tipping forward and letting the front knee fall inward'], feel: 'Your {left} thigh and buttock',
    easy: 'Take a smaller step and bend less, near a wall.', hard: 'Hold the bottom for two counts.'
  });
  add('hinge', 'Hip hinges', 'Ardha Uttanasana, moving', {
    kind: 'strength', pos: 'stand', level: 1, slots: ['hips', 'back'], work: ['hamstrings', 'glutes'], assist: ['lowback', 'abs'], reps: [8, 12, 15], pace: [1.8, 0.6],
    load: { lowback: 2, thighB: 2, buttock: 1, hip: 1 }, no: ['eyes'],
    steps: [['Stand tall, palms together, knees soft.', 0], ['Push your hips straight back until your chest leans forward.', 1], ['Squeeze your buttocks and stand up tall.', 0]],
    form: ['Your back stays long and flat', 'Your knees bend only a little', 'Your weight stays in your heels'],
    wrong: ['Rounding the back instead of moving the hips'], feel: 'The backs of your thighs and your buttocks',
    easy: 'Lean forward less.', hard: 'Take four counts on the way down.'
  });
  add('kneepush', 'Knee push-ups', 'Chaturanga, knees down', {
    kind: 'strength', pos: 'kneel', level: 2, slots: ['push', 'core'], work: ['pecs', 'triceps'], assist: ['delts', 'abs'], reps: [4, 8, 12], pace: [1.8, 0.3],
    load: { wrist: 3, shoulder: 3, arm: 2, chest: 2, belly: 2, knee: 2, lowback: 1 }, no: ['wrists', 'knees'], tips: { bp: 'Breathe out as you push up. Never hold your breath.' },
    steps: [['From your hands and knees, walk forward into one line from head to knees.', 0], ['Bend your elbows and lower your chest toward the mat.', 1], ['Breathe out and press the floor away.', 0]],
    form: ['Your body moves as one piece', 'Your elbows point back at an angle', 'Your belly stays firm'],
    wrong: ['Hips sagging while the chest stays up'], feel: 'Your chest and the backs of your arms',
    easy: 'Lower only a little, or do wall push-ups.', hard: 'Take three counts to lower.'
  });

  // ------------------------------------------------------------------ with dumbbells, only when she switches them on
  add('dbsquat', 'Dumbbell squats', 'With dumbbells', {
    kind: 'strength', pos: 'stand', level: 1, kit: true, slots: ['legs'], work: ['quads', 'glutes'], assist: ['hamstrings', 'abs', 'forearms'], reps: [8, 10, 12], pace: [1.7, 0.5],
    load: { knee: 2, thighF: 2, buttock: 2, hip: 1, lowback: 1, wrist: 1 }, no: ['knees'], tips: { bp: 'Breathe out as you stand up. Never hold your breath.' },
    steps: [['Stand with a dumbbell in each hand, arms by your sides.', 0], ['Push your hips back and bend your knees. Let the dumbbells hang.', 1], ['Breathe out, press through your heels and stand up.', 0]],
    form: ['Your chest stays lifted', 'Your knees point the same way as your toes', 'The dumbbells hang straight down'],
    wrong: ['Heels lifting and the back rounding'], feel: 'Your thighs and buttocks',
    easy: 'Go less deep, or hold only one dumbbell at your chest.', hard: 'Pause at the bottom for two counts.'
  });
  add('dbdead', 'Dumbbell deadlifts', 'With dumbbells', {
    kind: 'strength', pos: 'stand', level: 2, kit: true, slots: ['hips', 'back'], work: ['hamstrings', 'glutes'], assist: ['lowback', 'upperback', 'forearms'], reps: [8, 10, 12], pace: [2, 0.4],
    load: { lowback: 2, thighB: 2, buttock: 2, hip: 1, wrist: 1 }, no: ['eyes'], tips: { bp: 'Breathe out as you stand up. Never hold your breath.', bones: 'Keep your back flat the whole time, and stop before it rounds.' },
    steps: [['Stand tall, dumbbells in front of your thighs, knees soft.', 0], ['Push your hips back and slide the dumbbells down to your knees.', 1], ['Breathe out, squeeze your buttocks and stand up.', 0]],
    form: ['The dumbbells stay close to your legs', 'Your back stays flat', 'You stop when your back wants to round'],
    wrong: ['Rounding the back and reaching for the floor'], feel: 'The backs of your thighs and your buttocks',
    easy: 'Stop above your knees.', hard: 'Take four counts on the way down.'
  });
  add('dbrow', 'Dumbbell rows', 'With dumbbells', {
    kind: 'strength', pos: 'stand', level: 2, kit: true, slots: ['pull', 'back'], work: ['upperback', 'lats', 'biceps'], assist: ['lowback', 'forearms', 'delts'], reps: [8, 10, 12], loop: [1, 2], pace: [1.5, 0.5],
    load: { lowback: 2, upperback: 2, arm: 2, shoulder: 1, wrist: 1, thighB: 1 }, no: ['eyes'],
    steps: [['Stand with a dumbbell in each hand, palms facing in.', 0], ['Lean forward from your hips with a flat back. Let your arms hang.', 1], ['Pull your elbows up past your ribs, then lower slowly.', 2]],
    form: ['Your back stays flat and still', 'Your elbows stay close to your ribs', 'Your shoulder blades squeeze together'],
    wrong: ['Rounding the back and flaring the elbows out'], feel: 'Between your shoulder blades and down the sides of your back',
    easy: 'Lean forward less.', hard: 'Hold the top for two counts.'
  });
  add('dbpress', 'Shoulder press', 'With dumbbells', {
    kind: 'strength', pos: 'stand', level: 2, kit: true, slots: ['shoulder', 'push'], work: ['delts', 'triceps'], assist: ['traps', 'abs'], reps: [6, 8, 12], pace: [1.6, 0.3],
    load: { shoulder: 3, arm: 2, neck: 1, wrist: 1, lowback: 1 }, no: ['bp'],
    steps: [['Stand tall with the dumbbells just above your shoulders, palms forward.', 0], ['Breathe out and press them up until your arms are nearly straight.', 1], ['Lower slowly to your shoulders.', 0]],
    form: ['Your ribs stay down', 'Your wrists stay straight', 'Your shoulders stay away from your ears'],
    wrong: ['Leaning back and arching to get them up'], feel: 'Your shoulders and the backs of your arms',
    easy: 'Press one arm at a time.', hard: 'Take three counts to lower.'
  });
  add('dbraise', 'Side raises', 'With dumbbells', {
    kind: 'strength', pos: 'stand', level: 1, kit: true, slots: ['shoulder'], work: ['delts'], assist: ['traps', 'forearms'], reps: [6, 10, 12], pace: [1.7, 0.4],
    load: { shoulder: 2, arm: 1, neck: 1, wrist: 1 },
    steps: [['Stand tall with a dumbbell in each hand, palms facing in.', 0], ['Lift your arms out to the sides, no higher than your shoulders.', 1], ['Lower slowly, for a count of three.', 0]],
    form: ['Your elbows stay a little bent', 'You stop at shoulder height', 'Your body stays still'],
    wrong: ['Shrugging and swinging the dumbbells too high'], feel: 'The outsides of your shoulders',
    easy: 'Lift only halfway, or use no dumbbells.', hard: 'Pause for a count at the top.'
  });
  add('dbkick', 'Triceps kickbacks', 'With dumbbells', {
    kind: 'strength', pos: 'stand', level: 1, kit: true, slots: ['arms'], work: ['triceps'], assist: ['upperback', 'lowback'], reps: [6, 10, 12], loop: [1, 2], pace: [1.3, 0.5],
    load: { arm: 2, lowback: 1, shoulder: 1, wrist: 1 }, no: ['eyes'],
    steps: [['Stand with a dumbbell in each hand, palms facing in.', 0], ['Lean forward with a flat back, elbows bent beside your ribs.', 1], ['Straighten your arms behind you, then bend them again.', 2]],
    form: ['Your upper arms stay still', 'Your back stays flat', 'You straighten fully, without a jerk'],
    wrong: ['Letting the elbows drop and swinging the arms'], feel: 'The backs of your upper arms',
    easy: 'Use one arm, with the other hand on your thigh.', hard: 'Hold the straight arm for two counts.'
  });
  add('dbchest', 'Floor chest press', 'With dumbbells', {
    kind: 'strength', pos: 'floor', level: 1, kit: true, slots: ['push', 'chest'], work: ['pecs', 'triceps'], assist: ['delts', 'forearms'], reps: [8, 10, 12], pace: [1.7, 0.4],
    load: { chest: 2, shoulder: 2, arm: 2, wrist: 1 }, tips: { bp: 'Breathe out as you press up. Never hold your breath.' },
    steps: [['Lie on your back, knees bent, elbows on the mat, dumbbells above your elbows.', 0], ['Breathe out and press the dumbbells up over your chest.', 1], ['Lower slowly until your elbows touch the mat.', 0]],
    form: ['Your wrists stay above your elbows', 'Your lower back stays relaxed on the mat', 'The dumbbells move together'],
    wrong: ['Dropping the elbows onto the floor'], feel: 'Your chest and the backs of your arms',
    easy: 'Press one arm at a time.', hard: 'Pause with your elbows just above the mat.'
  });

  // Standing always puts some weight on the feet, so a painful foot means moves on the mat only
  for (const id in Y.Guide) { const g = Y.Guide[id]; if (g.pos === 'stand' && id !== 'breath' && !g.load.foot) g.load.foot = 1; }

  // One-sided moves are written for the "left" version, and most areas then work on the left.
  // These are the exceptions: R = the right one does the work, B = both do about the same.
  const USES = {
    neckstretch: { shoulder: 'R' }, thread: { wrist: 'R', knee: 'B' }, sidebend: { foot: 'B' }, chestwall: { foot: 'B' },
    lowlunge: { hip: 'R', buttock: 'R', thighF: 'B', knee: 'R' }, quadstretch: { foot: 'R' }, calfwall: { calf: 'R', foot: 'R', thighB: 'R' },
    warrior2: { groin: 'B', shoulder: 'B', foot: 'B' }, warrior1: { hip: 'B', calf: 'R', shoulder: 'B', foot: 'B' }, triangle: { shoulder: 'B', foot: 'B' },
    tree: { foot: 'R', hip: 'R', calf: 'R', knee: 'R' }, warrior3: { buttock: 'B', thighB: 'R', foot: 'R', hip: 'R', knee: 'R', shoulder: 'B' },
    sidelift: { hip: 'B', buttock: 'B', foot: 'R', knee: 'R' }, lunge: { foot: 'B', hip: 'B', knee: 'B', thighF: 'B' }, birddog: { wrist: 'R', shoulder: 'B', buttock: 'R', hip: 'B' },
    clam: { shoulder: 'R' }, sideplank: { shoulder: 'R', arm: 'R', hip: 'R', knee: 'R' }
  };
  for (const id in Y.Guide) Y.Guide[id].uses = USES[id] || {};

  // ------------------------------------------------------------------ words used around the app
  Y.POS = { stand: 'Standing', kneel: 'On all fours', floor: 'On the mat' };
  Y.where = id => id === 'lowlunge' || id === 'child' || id === 'kneepush' ? 'Kneeling' : Y.POS[Y.Guide[id].pos];
  Y.KIT = 'Start light, such as 1 to 2 kg (2 to 5 lb) in each hand. The last two lifts should feel hard but steady. When they feel easy, go a little heavier. Leave a day between strength days.';
  Y.KIND = { strength: 'Strength', stretch: 'Flexibility', mobility: 'Gentle movement', balance: 'Balance', rest: 'Rest' };
  Y.CARE = { // health conditions she can switch on, what changes, and how to say it in a sentence
    knees: ['Knee arthritis or a new knee', 'Leaves out kneeling and deep knee bends', 'you have knee arthritis or a new knee'],
    hips: ['A replaced hip', 'Leaves out crossed legs, deep hip bends and twists', 'you have a replaced hip'],
    bones: ['Osteoporosis or thin bones', 'Leaves out rounding, deep side bends and twists of the spine', 'you have osteoporosis or thin bones'],
    bp: ['High blood pressure or a heart condition', 'Leaves out head-down poses and long straining holds', 'you have high blood pressure or a heart condition'],
    eyes: ['Glaucoma or recent eye surgery', 'Leaves out poses with the head below the heart', 'you have glaucoma or had eye surgery lately'],
    wrists: ['Weak or painful wrists', 'Leaves out weight on the hands', 'your wrists are weak or painful'],
    balance: ['Unsteady on your feet', 'Leaves out one-leg and wide standing poses without support', 'you feel unsteady on your feet']
  };
  Y.sideText = (t, side) => t.replace(/\{(left|right)\}/g, (_, w) => side === 'R' ? (w === 'left' ? 'right' : 'left') : w);
})();
