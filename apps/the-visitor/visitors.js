/* The Visitor · content.
   Every visitor is a small graph. Text tokens: {you} the player's name, {target} a stranger's name,
   {name} the visitor's first name. A choice may carry: to (next node), ax {v,h,t} (Depth, Breadth,
   Obligation), clue (case-wall id), item (keepsake id), end (closing line). Draft copy for the
   author to rewrite in his own voice. */
window.VISITOR_THREADS = {
  feed: { name: 'The Common Feed', note: 'Whatever is typed onto the common feed becomes real. Not true. Real. The city stopped telling the difference the year everyone got a feed, and now two versions of a staircase can both have a man on them.' },
  church: { name: 'The Church of Omnism', note: 'The Church teaches that every perspective is a fact. It is the most honest description of the problem anyone in the city has written down, and they have built a religion on not solving it.' },
  bureau: { name: 'The Bureau', note: 'The Bureau counts contradictions the way a hospital counts fevers. It hires clerks to grade them and interns to stop the news from saying so. Someone in that building knows the count is rising.' },
  mountain: { name: 'Mount Oredor', note: 'Above the feed there is a mountain. Everyone who comes down from Oredor says the same thing in different words: up there, things stay what they are.' }
};
window.VISITOR_FINALE = 'Four threads. One knot. The feed makes facts, the Church blesses them, the Bureau counts them, and the mountain is the only place they cannot reach. Someone has to climb it. The city is waiting at the bottom of the page.';

window.VISITOR_CLUES = {
  feed1: { thread: 'feed', text: 'A stranger had your door on the feed under someone else\'s name. Four thousand people agreed. The door looked the same in both.' },
  feed2: { thread: 'feed', text: 'Landing three: one man fell, one man flew. The flying one had more witnesses, so he is the one in the news.' },
  feed3: { thread: 'feed', text: 'A man with no childhood. He was posted into the city eleven days ago and needs people to keep describing him the same way.' },
  feed4: { thread: 'feed', text: 'Your words, if you give them to FCN, go onto the feed. You were told this politely, by someone who looked frightened of it.' },
  church1: { thread: 'church', text: 'Omnist pamphlet, page one: "There are no wrong views. There are only views you have not yet lived inside."' },
  church2: { thread: 'church', text: 'The canvasser admitted the Church keeps a list of contradictions it has "reconciled". It is a long list. It is getting longer.' },
  church3: { thread: 'church', text: 'Upstairs there is a congregation of eleven. They meet at 2 a.m. because that is when the feed is quietest.' },
  bureau1: { thread: 'bureau', text: 'An old tenant\'s Bureau ID, left under your floor: "Contradiction Clerk, Grade 2. Do not discuss the weather."' },
  bureau2: { thread: 'bureau', text: 'The census asked three questions. The clerk wrote your answers on a form whose header reads COHERENCE, RESIDUAL.' },
  bureau3: { thread: 'bureau', text: 'Ned Newsman has been told by HQ to stop calling it contradiction weather. He has not stopped. He has been told twice.' },
  mountain1: { thread: 'mountain', text: 'A parcel from yourself, dated next Thursday. Inside: a stone with frost on it that does not melt in your hand.' },
  mountain2: { thread: 'mountain', text: 'A climber said the feed stops at the treeline on Oredor. Phones show the same picture for everyone above it.' },
  mountain3: { thread: 'mountain', text: 'A torn map of the north face. Someone has written in pencil: "the first piece is under the ice, not on the summit."' }
};

window.VISITOR_ITEMS = {
  slip: { name: 'An address slip', desc: '4C, Ashgrove. Someone else\'s name, your door.' },
  umbrella: { name: 'A borrowed umbrella', desc: 'Left in the hall. Still wet a week later.' },
  ticket: { name: 'A stairwell ticket', desc: 'Admits one to Landing Three. Torn twice.' },
  idcard: { name: 'A Bureau ID card', desc: 'Contradiction Clerk, Grade 2. The photo is not quite anyone.' },
  stone: { name: 'A frosted stone', desc: 'Cold from a mountain you have not climbed yet.' },
  pamphlet: { name: 'An Omnist pamphlet', desc: 'Every view is a fact. Printed on both sides, which feels pointed.' },
  sunpin: { name: 'A sun pin', desc: 'Brass. The rays do not quite meet in the middle.' },
  photo: { name: 'A photograph', desc: 'A man you described into staying. He signed the back.' },
  census: { name: 'A census stub', desc: 'COHERENCE, RESIDUAL. Your copy.' },
  map: { name: 'A torn map', desc: 'North face of Oredor. Pencil marks near the ice.' },
  badge: { name: 'An FCN press badge', desc: 'PRESS. Laminated. Slightly melted at one corner.' },
  cake: { name: 'A cake tin', desc: 'Empty now. You should return it. You probably won\'t.' }
};

window.VISITOR_KINDS = [
/* ─────────────────────────────── 1 · THE LOST ─────────────────────────────── */
{ key: 'lost', name: 'The Lost', thread: 'feed', look: { coat: 'rain', hair: ['long', 'bun'], prop: 'slip', mood: 'worried' },
  peep: 'A young woman in a rain-dark coat, checking a scrap of paper against your door number. She checks it twice.',
  door: { say: ['"Sorry. Sorry. Is {target} there?"', '"This is 4C. It says 4C."'],
    choices: [
      { t: '"There\'s no {target} here."', to: 'nobody', ax: { t: -1 } },
      { t: '"Who gave you this address?"', to: 'who', ax: { v: 1 } },
      { t: 'Open the door.', to: 'start', ax: { t: 1 } } ] },
  nodes: {
    start: { say: ['She steps back when the door opens, as if the opening was the wrong answer.', '"You\'re not {target}."', '"I\'m sorry. The address was on the feed this morning. {target}, 4C, Ashgrove. There was a photo of this door."'],
      choices: [
        { t: '"Show me the photo."', to: 'photo', ax: { v: 1 } },
        { t: '"Come in out of the rain for a minute."', to: 'inside', ax: { t: 1, h: 1 } },
        { t: '"I can\'t help you. Goodnight."', end: 'She nods like she expected that. You hear her on the stairs for a long time.', ax: { t: -1 } } ] },
    who: { say: ['"Nobody gave it to me. It was on the feed. It had a photo."', 'Through the door you hear her scroll. "It\'s your door. It has the scuff on the kick plate."'],
      choices: [
        { t: 'Open the door and look.', to: 'photo', ax: { v: 1, t: 1 } },
        { t: '"Then the feed is wrong."', end: '"The feed has four thousand likes," she says, not unkindly, and goes. You look at the kick plate. There is a scuff.', ax: { v: 1 }, clue: 'feed1' } ] },
    nobody: { say: ['A pause. "Are you sure?"', 'It is a strange question to be asked about your own apartment. You find you have to think about it.'],
      choices: [
        { t: '"I\'m sure. I live here. I\'m {you}."', end: '"Okay," she says. "Okay." She writes something on the slip and pushes it under the door. It says 4C, and a name, and the name is not yours.', ax: { v: 1 }, clue: 'feed1', item: 'slip' },
        { t: 'Open the door.', to: 'start', ax: { t: 1 } } ] },
    photo: { say: ['She holds up her phone. It is your door. Same scuff on the kick plate, same brass 4C.', 'Except the name card in the photo reads {target}. Yours reads {you}.', '"Posted nine hours ago," she says. "Four thousand people agreed {target} lives here. That\'s a lot of people."'],
      choices: [
        { t: '"Then four thousand people are wrong."', end: 'She looks at you the way you look at someone who has said something brave and slightly stupid. "I hope so," she says, and goes.', ax: { v: 2 }, clue: 'feed1' },
        { t: '"Maybe I should check my mail."', end: 'She laughs, then stops laughing. She leaves the slip with you, in case. You check your mail. It is all yours. Probably.', ax: { h: 2 }, clue: 'feed1', item: 'slip' } ] },
    inside: { say: ['She stands just inside the door and drips. She doesn\'t sit.', '"{target} was my brother," she says. "Is. Is my brother. Someone posted that he moved here. He didn\'t answer when I called, so I came."', '"He never lived in Ashgrove. But it says he does."'],
      choices: [
        { t: '"Then he\'s somewhere else. Let\'s think where."', end: 'You spend twenty minutes making a list of places a brother might be. When she leaves she forgets her umbrella. You suspect on purpose.', ax: { t: 2, h: 1 }, clue: 'feed1', item: 'umbrella' },
        { t: '"If the feed says he lives here, does that make it true?"', end: '"No," she says. "It makes it real. That\'s worse." She leaves her umbrella. You don\'t call after her.', ax: { v: 2 }, clue: 'feed1', item: 'umbrella' } ] } } },

/* ─────────────────────────────── 2 · THE WITNESS ─────────────────────────────── */
{ key: 'witness', name: 'The Witness', thread: 'feed', look: { coat: 'wet', hair: ['short', 'curly'], prop: 'none', mood: 'shaken' },
  peep: 'A man with rain in his hair, breathing like he took the stairs too fast. He keeps looking down the hall.',
  door: { say: ['"Did you hear it? On the stairs. Three minutes ago."', '"I need someone else to have heard it."'],
    choices: [
      { t: '"I didn\'t hear anything."', to: 'heard_nothing', ax: { v: 1 } },
      { t: '"Heard what?"', to: 'start', ax: { h: 1 } },
      { t: 'Open the door.', to: 'start', ax: { t: 1 } } ] },
  nodes: {
    start: { say: ['"A man fell. Landing three. Over the rail. I saw him go." He swallows.', '"Then I checked the feed. Forty people posted that a man flew. Off landing three. Up. Through the skylight."', '"I went back down and there\'s no one on the floor. And the skylight is broken."'],
      choices: [
        { t: '"Show me the landing."', to: 'landing', ax: { v: 1, t: 1 } },
        { t: '"Maybe he did fly."', to: 'flew', ax: { h: 2 } },
        { t: '"You should call someone."', end: '"Who?" he says. "Everyone I call will check the feed first." He goes back down the stairs, slowly, holding the rail.', ax: { t: -1 } } ] },
    heard_nothing: { say: ['"No. No, you wouldn\'t have. It was quiet. That\'s the thing. Falling should be loud."'],
      choices: [
        { t: 'Open the door.', to: 'start', ax: { t: 1 } },
        { t: 'Say nothing and wait.', end: 'He waits too. Then he slides a torn ticket stub under the door. LANDING 3, it says, in a hand that is not his. When you look up again he is gone.', ax: { v: 1 }, item: 'ticket' } ] },
    landing: { say: ['You stand together at the rail of landing three. The floor below is dry and empty.', 'Above, the skylight is broken outward. The glass is on the roof, not the stairs.', '"Both," he whispers. "Both happened. I saw one. They saw the other."'],
      choices: [
        { t: '"What you saw counts too."', end: 'He nods, and nods again, as if he is putting the nod somewhere safe. He gives you his ticket stub. "So someone has it," he says.', ax: { v: 2, t: 1 }, clue: 'feed2', item: 'ticket' },
        { t: '"More people saw him fly."', end: '"Yes," he says. "That\'s what scares me." He walks back down, keeping to the wall side.', ax: { h: 1 }, clue: 'feed2' } ] },
    flew: { say: ['He looks at you for a long moment. "That\'s what they said too."', '"Here\'s the thing. If he flew, then I watched a man die who didn\'t die. Where does that go? What I saw. Where does it go?"'],
      choices: [
        { t: '"Write it down. Somewhere that isn\'t the feed."', end: 'He borrows a pen. He writes on the back of his hand, small, the way you write something you can\'t lose. He thanks you, and means it.', ax: { v: 1, t: 2 }, clue: 'feed2' },
        { t: '"Maybe it doesn\'t go anywhere."', end: '"Maybe," he says. He leaves the ticket stub on your mat. You keep it, because somebody should.', ax: { h: 1, v: -1 }, clue: 'feed2', item: 'ticket' } ] } } },

/* ─────────────────────────────── 3 · THE RETURNING ─────────────────────────────── */
{ key: 'returning', name: 'The Returning', thread: 'bureau', look: { coat: 'old', hair: ['grey', 'hat'], prop: 'none', mood: 'calm', age: 'old' },
  peep: 'An older man in a good coat that has been good for a long time. He is looking at your door the way people look at old photographs.',
  door: { say: ['"I lived in 4C. Before you. A long time before you."', '"I left something. I wonder if you\'d let me look."'],
    choices: [
      { t: '"What did you leave?"', to: 'what', ax: { v: 1 } },
      { t: 'Open the door.', to: 'start', ax: { t: 1 } },
      { t: '"It\'s late. Try in the morning."', end: '"Of course," he says. "Third floorboard from the window. In case I don\'t." You hear him going down, one stair at a time.', ax: { t: -1 } } ] },
  nodes: {
    start: { say: ['He doesn\'t come in. He looks past you at the window, counting.', '"Third board from the window. It lifts if you press the left end. I put something under it the night I resigned."', '"I worked at the Bureau. I graded contradictions. I stopped being able to sleep."'],
      choices: [
        { t: 'Lift the board for him.', to: 'board', ax: { t: 1, h: 1 } },
        { t: '"Graded them how?"', to: 'graded', ax: { v: 2 } },
        { t: '"Whatever it is, it\'s mine now."', end: 'He considers this. "That\'s fair," he says, which is not what you expected. "Read it before you keep it." He leaves. You lift the board.', ax: { v: 1, t: -1 }, clue: 'bureau1', item: 'idcard' } ] },
    what: { say: ['"My identification. From the Bureau. They asked for it back. I told them I lost it."', '"I didn\'t lose it. I hid it under your floor."'],
      choices: [
        { t: 'Open the door.', to: 'start', ax: { t: 1 } },
        { t: '"Why hide it?"', to: 'graded', ax: { v: 1 } } ] },
    graded: { say: ['"Grade one: two people disagree. Grade two: two people disagree and the feed agrees with both."', '"Grade three is when the building disagrees. Stairs that go to two floors. A room that is two rooms."', '"When I left, we were seeing grade three every week. We were told not to call it weather."'],
      choices: [
        { t: '"What\'s grade four?"', end: '"I don\'t know," he says. "I resigned before they had to invent it." He tells you which board. The card under it reads CONTRADICTION CLERK, GRADE 2. DO NOT DISCUSS THE WEATHER.', ax: { v: 2 }, clue: 'bureau1', item: 'idcard' },
        { t: 'Lift the board for him.', to: 'board', ax: { t: 1 } } ] },
    board: { say: ['The board lifts. Underneath, wrapped in a sandwich bag, is a laminated card.', 'CONTRADICTION CLERK, GRADE 2. The photograph is of him, but younger, and not quite.', 'He looks at it and does not take it.'],
      choices: [
        { t: '"Take it. It\'s yours."', end: '"It was never mine," he says. "It was theirs. Keep it somewhere they won\'t look." He goes. You put it on the shelf, which is somewhere they might look. You leave it there anyway.', ax: { t: 2 }, clue: 'bureau1', item: 'idcard' },
        { t: '"Tell me about the weather."', end: 'He talks for ten minutes about rooms that were two rooms. Then he stops, embarrassed, and goes. He leaves the card. You think he meant to.', ax: { v: 2, h: 1 }, clue: 'bureau1', item: 'idcard' } ] } } },

/* ─────────────────────────────── 4 · THE BEARER ─────────────────────────────── */
{ key: 'bearer', name: 'The Bearer', thread: 'mountain', look: { coat: 'courier', hair: ['short', 'cap'], prop: 'parcel', mood: 'neutral' },
  peep: 'A courier with a parcel under one arm and frost on their sleeves. It is not cold enough out for frost.',
  door: { say: ['"Delivery for {you}. Signature required."', '"Sender is also {you}. Dated next Thursday. Not my business."'],
    choices: [
      { t: 'Open the door and sign.', to: 'start', ax: { t: 1 } },
      { t: '"I didn\'t send anything."', to: 'didnt', ax: { v: 1 } },
      { t: '"Leave it on the mat."', end: 'A pause. "Signature required," they repeat, and wait, and then leave it anyway. The box is cold. The tape has frozen.', ax: { h: 1 }, clue: 'mountain1', item: 'stone' } ] },
  nodes: {
    start: { say: ['The courier holds out a stylus. The parcel is small and heavy. The label is in your handwriting.', 'FROM: {you}. TO: {you}. DATED: next Thursday. FRAGILE, says the tape, and under that, in pencil: NOT REALLY.'],
      choices: [
        { t: 'Sign and open it right there.', to: 'open', ax: { v: 1, t: 1 } },
        { t: '"Where did you collect this?"', to: 'where', ax: { v: 1 } },
        { t: 'Sign and close the door.', end: 'You open it alone at the table. A stone, the size of a fist, with frost on it. The frost does not melt in your hand. You leave it on the shelf and the shelf gets cold.', ax: { h: 1 }, clue: 'mountain1', item: 'stone' } ] },
    didnt: { say: ['"Not yet," the courier says. "Says next Thursday."', '"I just carry them. Some routes come down from the north road. Those ones are always cold."'],
      choices: [
        { t: 'Open the door.', to: 'where', ax: { t: 1 } },
        { t: '"Take it back."', end: '"Can\'t. Signed for at origin. By you." They leave it on the mat. When you pick it up the cold goes straight to your wrist.', ax: { v: 1, t: -1 }, clue: 'mountain1', item: 'stone' } ] },
    where: { say: ['"North road. Depot at the foot of Oredor. Things come down from up there, sometimes. Letters. Bags. People who\'ve been up."', '"The frost is the thing. It doesn\'t go. My sleeves have been like this since Tuesday."'],
      choices: [
        { t: '"Have you been up?"', end: '"Once," they say. "Treeline. My phone showed the same picture as everyone else\'s for the first time in years. I came back down because it scared me." They hand you the parcel and go.', ax: { v: 2 }, clue: 'mountain1', item: 'stone' },
        { t: 'Sign and open it.', to: 'open', ax: { t: 1 } } ] },
    open: { say: ['Inside, packed in newspaper, is a stone. Grey, ordinary, covered in a frost that does not melt.', 'The newspaper is next Thursday\'s FCN. The headline has been torn away. Under it, a line survives: "...climbers report the summit is..."'],
      choices: [
        { t: '"Is what? What does the rest say?"', end: 'The courier shrugs. "Thursday," they say. You keep the stone. You keep the newspaper too, in case Thursday comes and you need to check it against itself.', ax: { v: 2, t: 1 }, clue: 'mountain1', item: 'stone' },
        { t: 'Hand the courier your scarf for their sleeves.', end: 'They look at the scarf like it is a strange coin. Then they take it. "You\'d have done that next Thursday too," they say. "I can tell." You keep the stone.', ax: { t: 2, h: 1 }, clue: 'mountain1', item: 'stone' } ] } } },

/* ─────────────────────────────── 5 · THE OMNIST ─────────────────────────────── */
{ key: 'omnist', name: 'The Canvasser', thread: 'church', look: { coat: 'robe', hair: ['short', 'long'], prop: 'sunpin', mood: 'bright' },
  peep: 'Someone in a pale coat with a brass sun pinned to the lapel. They are smiling at the peephole, which means they know it is there.',
  door: { say: ['"Good evening! I\'m with the Church of Omnism. Have you got a minute to be right?"', '"Everyone is right, is the thing. That\'s the good news."'],
    choices: [
      { t: '"Everyone can\'t be right."', to: 'debate', ax: { v: 2 } },
      { t: 'Open the door.', to: 'start', ax: { h: 1, t: 1 } },
      { t: '"Not tonight, thanks."', end: '"That\'s valid too!" they say, and slide a pamphlet under the door. It is printed on both sides. The second side argues with the first.', ax: { v: 1 }, clue: 'church1', item: 'pamphlet' } ] },
  nodes: {
    start: { say: ['"Wonderful." They mean it. It is unsettling how much they mean it.', '"The old churches told you there was one truth and you were outside it. We say every view is a fact. You can stop being outside things."', '"Doesn\'t that sound restful?"'],
      choices: [
        { t: '"It sounds restful. That\'s what worries me."', to: 'debate', ax: { v: 2 } },
        { t: '"What happens when two facts disagree?"', to: 'reconcile', ax: { v: 1, h: 1 } },
        { t: '"It does, actually."', end: 'They beam. They give you a pin, a small brass sun whose rays do not quite meet. "Wear it when you\'re ready," they say. "You\'ll know." You don\'t know. You keep it anyway.', ax: { h: 2, v: -1 }, clue: 'church1', item: 'sunpin' } ] },
    debate: { say: ['"Can\'t they?" The smile doesn\'t move. "Your neighbour thinks the stairs go down. A man on landing three thinks they go up. Both stand on the stairs."', '"We\'re not asking you to choose. We\'re asking you to stop needing to."'],
      choices: [
        { t: '"Something has to decide which way the stairs go."', to: 'reconcile', ax: { v: 2 } },
        { t: '"Who decides what counts as a view?"', end: 'For the first time the smile slips, a millimetre. "The congregation," they say. "Together." They leave a pamphlet. Page one: There are no wrong views. There are only views you have not yet lived inside.', ax: { v: 2 }, clue: 'church1', item: 'pamphlet' } ] },
    reconcile: { say: ['"We reconcile them." They say it like a craft. "We sit with both until both are comfortable."', '"There\'s a list at the temple. Every contradiction we\'ve reconciled. It\'s very long."', 'They pause. "It\'s getting longer. Faster than it used to. But that\'s just more people being right."'],
      choices: [
        { t: '"Or more things going wrong."', end: '"Wrong is a strong word," they say quietly. "We don\'t use it." They leave before you can ask what they use instead. The pamphlet stays.', ax: { v: 2, t: 1 }, clue: 'church2', item: 'pamphlet' },
        { t: '"How long is the list?"', end: '"Eleven thousand," they say. "Since spring." Then, as if catching themselves: "Isn\'t that beautiful?" They give you a pin and go. You put it face down on the shelf.', ax: { v: 1, h: 1 }, clue: 'church2', item: 'sunpin' } ] } } },

/* ─────────────────────────────── 6 · THE POSTED ─────────────────────────────── */
{ key: 'feedborn', name: 'The Posted', thread: 'feed', look: { coat: 'plain', hair: ['short', 'long', 'curly'], prop: 'glitch', mood: 'blank' },
  peep: 'A person who looks very slightly too clear. Like a photograph with the sharpness turned up. Their coat is the same colour all over.',
  door: { say: ['"Hello. I\'m sorry to ask this. Could you tell me what I look like?"', '"Through the door is fine. I just need someone to say it."'],
    choices: [
      { t: 'Describe them carefully.', to: 'describe', ax: { t: 2 } },
      { t: '"Why?"', to: 'why', ax: { v: 1 } },
      { t: 'Open the door.', to: 'start', ax: { t: 1 } } ] },
  nodes: {
    start: { say: ['Up close they are very still. When they blink it is a fraction late.', '"I don\'t have a childhood," they say, almost apologetic. "I was posted eleven days ago. Someone wrote a person into a thread about a missing neighbour, and the thread got shared, and here I am."', '"I stay together if people describe me the same way. I\'ve been knocking on doors."'],
      choices: [
        { t: 'Describe them carefully.', to: 'describe', ax: { t: 2 } },
        { t: '"Who wrote you?"', to: 'who', ax: { v: 2 } },
        { t: '"I don\'t think I can help with that."', end: '"No," they agree. "Most people can\'t." On the way out their coat changes colour twice. You wonder which one you will remember.', ax: { t: -1 } } ] },
    why: { say: ['"Because I came from the feed, and the feed changes its mind."', '"Yesterday I had blue eyes. Today the thread says brown. I can feel it, behind my face. Like a draft."'],
      choices: [
        { t: 'Open the door.', to: 'start', ax: { t: 1 } },
        { t: 'Describe them carefully through the door.', to: 'describe', ax: { t: 2 } } ] },
    describe: { say: ['You tell them what you see. Dark hair, a long face, a small scar through one eyebrow you did not notice until you said it, and then there it was.', 'They close their eyes while you talk. When you finish they are clearer. Not sharper. Clearer.'],
      choices: [
        { t: '"Come back if it starts to drift."', end: 'They give you a photograph of themselves and sign the back. "So there\'s a copy," they say. "A real one." You put it on the shelf. You check it sometimes. The scar is still there.', ax: { t: 2, h: 1 }, clue: 'feed3', item: 'photo' },
        { t: '"Did I just make you?"', end: '"You kept me," they say. "That\'s different." They leave a photograph, signed on the back. You are not sure it is different. You keep it.', ax: { v: 2, t: 1 }, clue: 'feed3', item: 'photo' } ] },
    who: { say: ['"I don\'t know. An account with no picture. It posted eleven people that week. I\'ve met three of the others."', '"One of them works at the Bureau now. He doesn\'t remember being posted. He thinks he went to school."'],
      choices: [
        { t: 'Describe them carefully.', to: 'describe', ax: { t: 2 } },
        { t: '"Maybe he did. Maybe it\'s real now."', end: '"That\'s what scares me," they say. "That it works." They leave before you can describe them. You find yourself doing it anyway, after, to the empty hall.', ax: { h: 1, v: 1 }, clue: 'feed3' } ] } } },

/* ─────────────────────────────── 7 · THE CLERK ─────────────────────────────── */
{ key: 'clerk', name: 'The Clerk', thread: 'bureau', look: { coat: 'suit', hair: ['short', 'bun'], prop: 'lanyard', mood: 'neutral', glasses: true },
  peep: 'A clerk with a clipboard and a Bureau lanyard, standing exactly in the centre of the peephole as if they measured it.',
  door: { say: ['"Bureau census. Three questions. Mandatory, but painless. Mostly painless."'],
    choices: [
      { t: 'Open the door.', to: 'q1', ax: { t: 1 } },
      { t: '"Answer through the door."', to: 'q1', ax: { v: 1 } },
      { t: '"What\'s the census for?"', to: 'for', ax: { v: 2 } } ] },
  nodes: {
    start: { say: ['The clerk looks at you, then at the door frame, then writes something down before you have said a word.', '"Thank you for opening. Most people don\'t. Three questions."'],
      choices: [
        { t: '"Go ahead."', to: 'q1', ax: { t: 1 } },
        { t: '"What\'s the census for?"', to: 'for', ax: { v: 1 } } ] },
    for: { say: ['"Residual coherence." They say it like a weather forecast. "We\'re measuring how much of the city still agrees with itself, door by door."', '"Your building scored low last quarter. Not your fault. Probably."'],
      choices: [
        { t: '"Fine. Ask."', to: 'q1', ax: { t: 1 } },
        { t: '"No."', end: 'The clerk writes REFUSED, then, after a moment, crosses it out and writes DECLINED, which they seem to think is kinder. They leave a stub with your door number on it.', ax: { v: 1, t: -1 }, clue: 'bureau2', item: 'census' } ] },
    q1: { say: ['"Question one. When you are told two things that cannot both be true, what do you do first?"'],
      choices: [
        { t: '"Look for which one is true."', to: 'q2', ax: { v: 2 } },
        { t: '"Ask the people who told me."', to: 'q2', ax: { h: 2 } },
        { t: '"Work out who it matters to."', to: 'q2', ax: { t: 2 } } ] },
    q2: { say: ['"Question two. Something you remember clearly is contradicted by everyone else. What happens to the memory?"'],
      choices: [
        { t: '"I keep it."', to: 'q3', ax: { v: 2 } },
        { t: '"I hold it more loosely."', to: 'q3', ax: { h: 2 } },
        { t: '"It depends who else it would hurt."', to: 'q3', ax: { t: 2 } } ] },
    q3: { say: ['"Question three. Off the record." They lower the clipboard. "Do you think it can be fixed?"'],
      choices: [
        { t: '"Yes. Someone has to go above it."', end: 'They look at you for a long time. "That\'s not on the form," they say, and write it down anyway. They give you your stub. The header reads COHERENCE, RESIDUAL.', ax: { v: 1, t: 1 }, clue: 'bureau2', item: 'census' },
        { t: '"I don\'t know. Do you?"', end: '"I count it," the clerk says. "That\'s all I\'m allowed to do." They give you your stub and walk to 4D, and you hear them start again: Bureau census, three questions.', ax: { h: 1, t: 1 }, clue: 'bureau2', item: 'census' },
        { t: '"Fixed into what?"', end: '"That\'s the right question," they say, and seem upset to have said so. They tear off your stub. COHERENCE, RESIDUAL. Under it, a number. Lower than you\'d like.', ax: { v: 2 }, clue: 'bureau2', item: 'census' } ] } } },

/* ─────────────────────────────── 8 · THE CLIMBER ─────────────────────────────── */
{ key: 'climber', name: 'The Climber', thread: 'mountain', look: { coat: 'parka', hair: ['short', 'long'], prop: 'goggles', mood: 'tired', burn: true },
  peep: 'Someone in a mountain parka with goggles pushed up on their forehead. Their face is sunburnt in winter. They are swaying slightly, the way people do after a long climb.',
  door: { say: ['"Sorry. I knocked on the wrong floor twice. My legs think there are more stairs."', '"Could I have some water?"'],
    choices: [
      { t: 'Open the door with a glass of water.', to: 'start', ax: { t: 2 } },
      { t: '"Where have you come from?"', to: 'where', ax: { v: 1 } },
      { t: '"There\'s a tap on the ground floor."', end: '"Right. Thanks." You hear them go down, one hand on the wall. Later you find a torn page from a map on the mat. You don\'t know when they left it.', ax: { t: -1 }, item: 'map', clue: 'mountain3' } ] },
  nodes: {
    start: { say: ['They drink the whole glass standing up. Their hands are shaking, not from cold.', '"Oredor," they say, when they can. "North face. I got to the treeline and a bit past it."', '"Up there the feed stops. My phone showed the same picture as my partner\'s. Same weather, same news. For the first time in years we agreed about the weather."'],
      choices: [
        { t: '"Why did you come down?"', to: 'down', ax: { t: 1, h: 1 } },
        { t: '"What\'s above the treeline?"', to: 'above', ax: { v: 2 } },
        { t: 'Refill their glass and listen.', to: 'above', ax: { t: 1 } } ] },
    where: { say: ['"Oredor." They say it like the name of someone they owe money to. "I\'ve been up."'],
      choices: [
        { t: 'Open the door with a glass of water.', to: 'start', ax: { t: 2 } },
        { t: '"Is it true the feed doesn\'t reach?"', to: 'above', ax: { v: 1 } } ] },
    above: { say: ['"Ice. Then rock. Then more ice." They unfold a map that has been folded too many times.', '"There\'s a mark here. Someone before me drew it. It says the first piece is under the ice, not on the summit. Everyone goes for the summit."'],
      choices: [
        { t: '"The first piece of what?"', end: '"Coherence," they say, and then laugh at the word, and then don\'t. They tear the map along its worst fold and give you the half with the pencil mark. "You look like you\'re going to need it."', ax: { v: 2, t: 1 }, clue: 'mountain3', item: 'map' },
        { t: '"Why are you telling me?"', end: '"Because you opened the door," they say. "Down here nobody opens the door." They give you the torn half of the map. The pencil mark is near the ice.', ax: { t: 2 }, clue: 'mountain2', item: 'map' } ] },
    down: { say: ['"Because it was quiet. Real quiet. The kind where you can hear what you actually think."', '"Turns out I don\'t like most of it." They smile. "Going back up in spring. Probably."'],
      choices: [
        { t: '"Take me next time."', end: '"You don\'t want that," they say. "Yes you do. That\'s worse." They write a route on the back of your hand in biro. It is gone by morning. The words are not.', ax: { v: 1, t: 2 }, clue: 'mountain2' },
        { t: '"What did you hear yourself think?"', end: 'They tell you. It takes a while. Most of it is about their partner. Some of it is about the city, and how it sounds from above: like a crowd agreeing to disagree, very loudly, forever.', ax: { h: 2, v: 1 }, clue: 'mountain2' } ] } } },

/* ─────────────────────────────── 9 · THE INTERN ─────────────────────────────── */
{ key: 'intern', name: 'The Intern', thread: 'bureau', look: { coat: 'press', hair: ['short', 'long', 'bun'], prop: 'badge', mood: 'nervous' },
  peep: 'A very young person in an FCN rain jacket, a press badge clipped on upside down. They are reading a question off their own palm.',
  door: { say: ['"Hi! Fracture City News. I\'m with Ned. Well, I\'m Ned\'s intern. Can I get a quote about doors?"', '"Any quote. It\'s for a segment."'],
    choices: [
      { t: 'Open the door.', to: 'start', ax: { t: 1 } },
      { t: '"What kind of segment?"', to: 'segment', ax: { v: 1 } },
      { t: '"No comment."', end: '"Can I use no comment?" They write it down before you answer. Somewhere tomorrow, on the feed, you will have said no comment about doors. It will be real.', ax: { v: 1 }, clue: 'feed4' } ] },
  nodes: {
    start: { say: ['"Thank you! Okay." They turn their palm over. "Do you feel like your door is the same door as yesterday?"', 'You realise it is a real question.'],
      choices: [
        { t: '"Yes."', to: 'quote', ax: { v: 1 } },
        { t: '"I\'m not sure anymore."', to: 'quote', ax: { h: 1 } },
        { t: '"Before I answer: where does this go?"', to: 'segment', ax: { v: 1, t: 1 } } ] },
    segment: { say: ['"Ned\'s doing a thing on contradiction weather. Doors that open onto two hallways, that kind of thing."', 'They lower their voice. "We\'re not supposed to call it that. HQ sent a memo. Then another memo. Ned read the second memo on air."'],
      choices: [
        { t: '"What happens to the quote?"', to: 'quote', ax: { v: 1 } },
        { t: '"Is Ned in trouble?"', end: '"Ned is always in trouble," the intern says, with enormous pride. Then, less proudly: "HQ says the Bureau asked. They asked twice." They give you a spare press badge. "In case you see anything."', ax: { t: 2 }, clue: 'bureau3', item: 'badge' } ] },
    quote: { say: ['"Great. That goes on the feed tonight with your name." They hesitate.', '"Actually, you should know. Things go on the feed and then they\'re... a bit more true than before. I didn\'t believe it either. Do you still want me to use it?"'],
      choices: [
        { t: '"Use it."', end: 'They do. By midnight your sentence has four hundred shares. In the morning your door is very slightly more the way you described it. You can\'t say how. You can tell.', ax: { h: 1, v: -1 }, clue: 'feed4', item: 'badge' },
        { t: '"Don\'t. Keep it in your notebook."', end: '"Off the feed," they say, like a password. They write it in the notebook in tiny letters. "Ned keeps one too," they add. "He\'s been told not to. Twice." They leave you a spare badge.', ax: { v: 2, t: 1 }, clue: 'bureau3', item: 'badge' } ] } } },

/* ─────────────────────────────── 10 · THE NEIGHBOUR ─────────────────────────────── */
{ key: 'neighbour', name: 'The Neighbour', thread: 'church', look: { coat: 'cardigan', hair: ['grey', 'curly', 'bun'], prop: 'tin', mood: 'warm', age: 'old' },
  peep: 'The neighbour from 5C, in a cardigan, holding a cake tin with both hands like a steering wheel.',
  door: { say: ['"It\'s only me, from upstairs. I wanted to apologise for the noise."', '"And there\'s cake. It\'s mostly cake."'],
    choices: [
      { t: 'Open the door.', to: 'start', ax: { t: 1, h: 1 } },
      { t: '"What noise?"', to: 'noise', ax: { v: 1 } },
      { t: '"It\'s fine, really. Goodnight."', end: 'A small pause. "Of course," they say. They leave the cake tin on the mat anyway. Inside, a note: We meet at two. You\'d be welcome. It is signed with a little brass sun.', ax: { t: -1 }, clue: 'church3', item: 'cake' } ] },
  nodes: {
    start: { say: ['They hand you the tin. It is warm. "Lemon," they say. "It\'s the only one I don\'t burn."', '"We have a small group. Upstairs. We meet at two in the morning, because the feed is quietest then. The chairs scrape. I\'m sorry about the chairs."'],
      choices: [
        { t: '"What kind of group?"', to: 'group', ax: { v: 1, h: 1 } },
        { t: '"Would you like to come in for tea?"', to: 'tea', ax: { t: 2 } },
        { t: 'Thank them for the cake.', end: 'They seem relieved to be thanked for something simple. When they go, you hear the chairs start upstairs, gently, eleven of them.', ax: { t: 1 }, clue: 'church3', item: 'cake' } ] },
    noise: { say: ['"The chairs. At two in the morning. You must have heard them."', 'You have heard them. You thought they were the building settling.'],
      choices: [
        { t: 'Open the door.', to: 'start', ax: { t: 1 } },
        { t: '"I thought it was the building."', end: '"It might be," they say. "We hope it might be." They leave the cake on the mat. It is still warm when you bring it in.', ax: { h: 1 }, item: 'cake' } ] },
    group: { say: ['"Omnists." They say it quietly, the way you admit to something you are not ashamed of but know other people might be.', '"Eleven of us. We sit with things that contradict until they feel comfortable. Some nights that takes until four."', '"It\'s taking longer, lately."'],
      choices: [
        { t: '"Why two in the morning?"', end: '"Because the feed is quietest," they say. "Fewer new things to sit with." They look tired, suddenly, under the cardigan. They leave you the tin. You hear eleven chairs at two.', ax: { v: 1, t: 1 }, clue: 'church3', item: 'cake' },
        { t: '"Does it help?"', end: '"It helps us," they say, honestly. "I don\'t know if it helps it." They go up. The chairs start at two, as promised. You find you\'re listening for them.', ax: { v: 2 }, clue: 'church3', item: 'cake' } ] },
    tea: { say: ['They sit on the edge of your chair like they might have to leave quickly. They don\'t.', 'You talk about the building, and the rain, and a husband who used to fix the boiler and doesn\'t anymore. They do not say whether he died or was posted away. You don\'t ask.', '"We meet at two," they say, at the door. "Upstairs. Just to sit."'],
      choices: [
        { t: '"Maybe I will."', end: 'They squeeze your hand. They leave the tin, and a pin in the shape of a sun, and the evening feels less like a contradiction than most.', ax: { t: 2, h: 1 }, clue: 'church3', item: 'cake' },
        { t: '"I don\'t think it\'s for me. But thank you."', end: '"That\'s all right," they say, and it seems to be. They leave the tin. Upstairs at two the chairs scrape, and for once it doesn\'t wake you.', ax: { v: 1, t: 1 }, item: 'cake' } ] } } }
];
