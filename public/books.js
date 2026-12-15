(function () {
  'use strict';

  const BOOK_COVERS = {
    happiness: 'assets/books/happiness.jpg',
    sorrow: 'assets/books/sorrow.jpg',
    lessons: 'assets/books/lessons.jpg',
    courage: 'assets/books/courage.jpg',
    solitude: 'assets/books/solitude.jpg',
    wonder: 'assets/books/wonder.jpg',
    memory: 'assets/books/memory.jpg',
    patience: 'assets/books/patience.jpg',
    forgiveness: 'assets/books/forgiveness.jpg',
    ambition: 'assets/books/ambition.jpg',
    silence: 'assets/books/silence.jpg',
    gratitude: 'assets/books/gratitude.jpg',
  };

  const CROP_KEYS = [
    'happiness', 'sorrow', 'lessons', 'courage', 'solitude', 'wonder',
    'memory', 'patience', 'forgiveness', 'ambition', 'silence', 'gratitude',
  ];

  const DEFAULT_POSTS = [
    {
      id: 'happiness',
      cropKey: 'happiness',
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/happiness.jpg',
      title: 'The Sunlit Almanac',
      romaji: 'CHAPTER 01 / HAPPINESS',
      year: 1958,
      decade: '1950s',
      genre: 'Happiness',
      minutes: 104,
      credit: 'Personal Archive — Volume on Joy & Light.',
      tags: ['Happiness', 'Joy', 'Light'],
      palette: ['#F2B705', '#17181C', '#1F3FB0'],
      synopsis: "Happiness is not a permanent mood to capture. It is a changing human experience shaped by attention, meaning, relationships, expectations, and the way ordinary moments are noticed.",
      body: "Central idea: Happiness is not a permanent mood to capture. It is a changing human experience shaped by attention, meaning, relationships, expectations, and the way ordinary moments are noticed.\n\nCHAPTER 1 — THE WEATHER OF THE MIND\n\nPeople often speak about happiness as if it were a destination: once a certain achievement, possession, relationship, or recognition arrives, life will finally feel complete. Yet feelings change, circumstances shift, and even a long-awaited success can become ordinary.\n\nA more useful understanding is to treat happiness as a kind of inner weather. Weather changes without making the sky itself a failure. In the same way, a person can experience a difficult day without concluding that their entire life is unhappy.\n\nThis perspective reduces the pressure to feel cheerful all the time. Happiness becomes less about forcing a mood and more about creating conditions in which well-being can grow: rest, meaningful activity, honest connection, curiosity, and manageable expectations.\n\nLesson: Do not judge the whole of life by the emotional weather of one afternoon.\n\nCHAPTER 2 — ATTENTION IS A FORM OF WEALTH\n\nHuman attention is limited. When it is constantly occupied by comparison, imagined futures, or the next achievement, the present can pass almost unnoticed.\n\nAttention does not magically solve every problem, and noticing a pleasant moment does not erase hardship. But attention influences which parts of experience become meaningful. A meal, a conversation, a page in a book, a small improvement, or a quiet walk can become more significant when experienced rather than merely passed through.\n\nA practical habit is to pause once a day and identify one ordinary moment that deserves to be remembered. The aim is not forced positivity. It is to train perception to notice more than what is missing.\n\nLesson: A life can contain good things that go unseen when attention is permanently elsewhere.\n\nCHAPTER 3 — THE DIFFERENCE BETWEEN PLEASURE AND MEANING\n\nPleasure is valuable, but it is not the only ingredient of happiness. Some meaningful activities require effort: learning a difficult skill, helping someone, keeping a promise, or working toward a long-term purpose.\n\nA life built only around immediate reward can become restless because each pleasure fades and demands replacement. Meaning offers a different kind of satisfaction. It connects present effort to something a person considers worthwhile.\n\nCHAPTER 4 — THE BRIGHT DAYS (LIVED EXPERIENCE)\n\nDuring college days in Hyderabad, joy rarely announced itself through grand milestones. Instead, it lived in unhurried mornings before lectures, shared laughter over chai with friends, and the quiet satisfaction of finally watching a stubborn piece of code compile after hours of trial. Curating music, paper-art aesthetics, and building digital worlds from a simple rental room became a personal sanctuary—proving that ordinary joy does not wait for ideal circumstances; it grows wherever curiosity and appreciation meet.\n\nLesson: Ordinary joy does not require grand milestones; it lives in quiet mornings, shared laughter, and creative sanctuaries built with your own hands.\n\nReflection:\n- Which activities leave you content after the excitement has passed?\n- What do you value even when it is difficult?\n- Are you measuring happiness only by how good a moment feels?\n\nPRACTICE — THE THREE-MOMENT ALMANAC\nAt the end of each day, write:\n1. One moment that felt pleasant.\n2. One action that felt meaningful.\n3. One thing you noticed that you might usually overlook.\nDo not score the day. Simply observe it.\n\nKEY TAKEAWAY: Happiness is not a demand to feel good every minute. It is the gradual art of noticing, choosing, connecting, and finding meaning within a changing life.",
      mediaFile: '',
    },
    {
      id: 'sorrow',
      cropKey: 'sorrow',
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/sorrow.jpg',
      title: 'Letters to the Rain',
      romaji: 'CHAPTER 02 / SORROW',
      year: 1962,
      decade: '1960s',
      genre: 'Sorrow',
      minutes: 97,
      credit: 'Personal Archive — Volume on Grief & Elegy.',
      tags: ['Sorrow', 'Grief', 'Elegy'],
      palette: ['#2E4A62', '#EDEBE6', '#9BAEC8'],
      synopsis: "Sorrow is part of the human emotional range. It deserves attention and understanding, but it does not have to become the permanent definition of a person or their future.",
      body: "Central idea: Sorrow is part of the human emotional range. It deserves attention and understanding, but it does not have to become the permanent definition of a person or their future.\n\nCHAPTER 1 — AN EMOTION IS NOT AN IDENTITY\n\nA person may feel sorrow and begin to describe themselves through it: “I am unhappy,” “Nothing will change,” or “This is simply who I am.” Such statements can turn a temporary or situation-linked emotional state into a fixed identity.\n\nA feeling is real, but it is not the whole self. Emotions provide information about how an experience is being interpreted. They can point toward loss, disappointment, unmet needs, exhaustion, or a conflict between expectation and reality. They do not, by themselves, predict the future.\n\nNaming an emotion with care can create a little space around it. Instead of saying “My whole life is sorrow,” one might say, “I am experiencing sorrow today, and I want to understand what it is connected to.”\n\nLesson: Respect an emotion without allowing it to write your entire identity.\n\nCHAPTER 2 — THE STORIES WE ADD TO PAIN\n\nAn event and the interpretation of that event are related, but they are not identical. A disappointment may lead to the thought that every future attempt will fail. A disagreement may be interpreted as proof that connection is impossible. The mind often tries to create a complete story from incomplete information.\n\nThis is understandable, especially when emotions are strong. Still, it helps to ask: What do I know? What am I assuming? What else might explain this situation? Such questions do not invalidate pain. They prevent pain from being burdened with conclusions that the evidence cannot support.\n\nLesson: A painful event deserves care; the harshest explanation of it deserves examination.\n\nCHAPTER 3 — THE COURAGE TO SEEK SUPPORT\n\nEmotional resilience is not the ability to handle everything alone. It includes recognizing when a situation is too heavy to carry without support. A trusted person, a counselor, or another appropriate source of help can offer perspective and practical care.\n\nSelf-kindness matters here. People sometimes extend patience to everyone except themselves. They may expect themselves to recover instantly, understand everything immediately, or never need reassurance. A healthier approach allows the same basic compassion inward that one would offer another person.\n\nCHAPTER 4 — THE WEIGHT & FRAGILE SEASONS (LIVED EXPERIENCE)\n\nThere are days when motivation feels scarce and the weight of expectations sits heavily on the chest—days captured best in late-night Hindi and Urdu couplets about fragile winter leaves, unspoken longing, and waiting for answers that arrive slowly. Writing through those heavy evenings revealed that sadness is not a flaw to hide; when translated into honest words, even a quiet ache becomes something bearable and deeply human.\n\nLesson: Heavy, unmotivated days are natural seasons of the mind—acknowledging the weight honestly without judgment is the first step toward lightening it.\n\nReflection:\n- What is the feeling asking you to notice?\n- Which parts of your interpretation are facts, and which are predictions?\n- What would a patient, fair response to yourself sound like?\n\nPRACTICE — NAME, SEPARATE, RESPOND\n1. Name the emotion in one or two words.\n2. Describe the event without adding assumptions.\n3. Write the interpretation your mind is making.\n4. Identify one alternative explanation.\n5. Choose one supportive next step.\n\nKEY TAKEAWAY: Sorrow should be listened to, not worshipped or feared. It is one part of human experience, not a final verdict on what life can become.",
      mediaFile: '',
    },
    {
      id: 'lessons',
      cropKey: 'lessons',
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/lessons.jpg',
      title: 'Notes on Walking Alone',
      romaji: 'CHAPTER 03 / LIFE LESSONS',
      year: 1964,
      decade: '1960s',
      genre: 'Life Lessons',
      minutes: 121,
      credit: 'Personal Archive — Volume on Wisdom & Growth.',
      tags: ['Life Lessons', 'Wisdom', 'Growth'],
      palette: ['#2D5A3C', '#F4F2ED', '#D9A441'],
      synopsis: "A thoughtful life is built by examining assumptions, learning from consequences, and recognizing how habits, environments, and interpretations shape behavior.",
      body: "Central idea: A thoughtful life is built by examining assumptions, learning from consequences, and recognizing how habits, environments, and interpretations shape behavior.\n\nCHAPTER 1 — THE FIRST LESSON IS TO OBSERVE\n\nPeople do not always act from the reasons they give themselves. Decisions can be influenced by habit, social pressure, attention, emotion, convenience, and the environment around them.\n\nObservation is therefore a useful starting point. Instead of immediately judging an action as wise or foolish, ask what conditions made it likely. Was the person tired? Was the choice familiar? Was there pressure to fit in? Was a short-term reward more visible than a long-term consequence?\n\nUnderstanding causes does not mean excusing every action. It makes learning more precise. If a pattern is partly shaped by the environment, changing the environment may be more effective than relying on willpower alone.\n\nLesson: Before judging a pattern, study the conditions that keep producing it.\n\nCHAPTER 2 — THE MAP IS NOT THE TERRITORY\n\nHuman perception is not a perfect recording of reality. Attention selects some details and leaves others in the background. Expectations influence what people notice. Two observers can encounter the same event and remember different aspects of it.\n\nThis does not mean that truth is impossible. It means that confidence should be balanced with curiosity. A person can sincerely remember something and still be mistaken about details or interpretation.\n\nA useful thinker can say, “This is what I currently understand,” rather than “My first interpretation must be correct.”\n\nLesson: Intellectual humility is not weakness; it is a method for getting closer to reality.\n\nCHAPTER 3 — SMALL SYSTEMS SHAPE LARGE OUTCOMES\n\nA habit is rarely an isolated decision. It is often connected to cues, routines, rewards, surroundings, and repeated expectations. A person who wants to read more may benefit from placing a book within reach. Someone who wants fewer distractions may change the conditions that invite interruption.\n\nThis is why systems matter. Motivation can rise and fall, while a well-designed routine can make a useful action easier to repeat.\n\nLife lessons are not merely slogans. They become valuable when translated into small changes that can survive an ordinary day.\n\nCHAPTER 4 — WHAT THE FAILURES TAUGHT (LIVED EXPERIENCE)\n\nWalking through an Electrical and Electronics Engineering (EEE) curriculum while feeling pulled toward software, artificial intelligence, and independent research taught a vital lesson: academic friction is diagnostic feedback, not a verdict on potential. Every failed circuit prototype, tough semester exam, or broken local model deployment exposed a gap in understanding—and forced the discipline of self-teaching, questioning cognitive illusions, and building personal systems that work regardless of external labels.\n\nLesson: Setbacks in exams, circuits, or early prototypes are diagnostic feedback rather than verdicts on your capability.\n\nReflection:\n- What repeated situation produces a repeated result?\n- Which assumption have you not examined recently?\n- What could you change in your surroundings to make a good choice easier?\n\nPRACTICE — THE WEEKLY OBSERVATION LOG\nChoose one recurring pattern. For seven days, record its trigger, your response, and what happened afterward. At the end, look for a condition you can adjust.\n\nKEY TAKEAWAY: Wisdom grows when observation becomes honest, assumptions become testable, and lessons become practical changes.",
      mediaFile: '',
    },
    {
      id: 'courage',
      cropKey: 'courage',
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/courage.jpg',
      title: 'The Iron Crossing',
      romaji: 'CHAPTER 04 / COURAGE',
      year: 1966,
      decade: '1960s',
      genre: 'Courage',
      minutes: 109,
      credit: 'Personal Archive — Volume on Resolve & Grit.',
      tags: ['Courage', 'Resolve', 'Grit'],
      palette: ['#C83E2B', '#F4F2ED', '#2A3B4C'],
      synopsis: "Courage is not the absence of uncertainty or fear. It is the ability to act responsibly while acknowledging difficulty and risk.",
      body: "Central idea: Courage is not the absence of uncertainty or fear. It is the ability to act responsibly while acknowledging difficulty and risk.\n\nCHAPTER 1 — COURAGE BEGINS WITH CLARITY\n\nPeople sometimes confuse courage with dramatic action. Yet many courageous choices are quiet: admitting a mistake, asking a difficult question, setting a reasonable boundary, beginning again, or seeking help.\n\nBefore acting, distinguish between discomfort and danger. Discomfort may accompany growth, while genuine danger calls for caution, preparation, and support. Courage is not a reason to ignore evidence or take unnecessary risks.\n\nThe strongest decision is not always the boldest-looking one. It is the one that responds to reality and values with care.\n\nLesson: Courage needs judgment as much as determination.\n\nCHAPTER 2 — THE WEIGHT OF UNCERTAINTY\n\nA person rarely receives a guarantee before making an important decision. Waiting for complete certainty can become another way of avoiding action.\n\nA better method is to identify what is known, what remains uncertain, and what can be tested safely. Smaller steps make large decisions easier to examine. A first attempt can provide information that endless speculation cannot.\n\nThis approach does not promise success. It makes failure, if it occurs, more informative and less mysterious.\n\nLesson: You do not need perfect certainty to take a careful next step.\n\nCHAPTER 3 — MORAL COURAGE AND RESPONSIBILITY\n\nCourage is not only personal ambition. It also appears when someone chooses fairness despite social pressure, acknowledges the consequences of an action, or refuses to treat another person unjustly.\n\nThe idea of moral luck reminds us that outcomes are not always fully under our control. Two people may make similarly careful choices and experience different results because circumstances differ. It is therefore important to judge decisions by the information and care available at the time, not only by the final outcome.\n\nLesson: Take responsibility for your choices while recognizing that not every outcome is yours to control.\n\nCHAPTER 4 — STEPPING BEYOND THE SYLLABUS (LIVED EXPERIENCE)\n\nWhen curiosity led toward designing a tabletop Dual Head-on Electromagnetic Collider—an idea far outside standard undergraduate coursework—there was no guarantee of lab funding, ready-made parts, or effortless validation. Stepping onto conference stages to pitch the concept, defending technical questions, and exploring patent documentation required acting before every doubt was resolved. Real courage appeared not in knowing everything upfront, but in refusing to let limited resources silence a bold scientific question.\n\nLesson: Courage is stepping beyond prescribed syllabi and comfort zones to build, pitch, and defend ambitious ideas even without ideal resources.\n\nReflection:\n- What is the difference between a brave choice and a reckless one?\n- Which small action would move you toward a value you believe in?\n- Are you judging a decision only by its result?\n\nPRACTICE — THE COURAGE CHECK\nWrite down the decision, the value involved, the known risks, the unknowns, the support available, and the smallest responsible next step.\n\nKEY TAKEAWAY: Courage is steady action guided by values, preparation, and responsibility, not a performance of fearlessness.",
      mediaFile: '',
    },
    {
      id: 'solitude',
      cropKey: 'solitude',
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/solitude.jpg',
      title: 'Winter Conservatory',
      romaji: 'CHAPTER 05 / SOLITUDE',
      year: 1969,
      decade: '1960s',
      genre: 'Solitude',
      minutes: 101,
      credit: 'Personal Archive — Volume on Stillness & Reflection.',
      tags: ['Solitude', 'Stillness', 'Reflection'],
      palette: ['#6B7D75', '#141414', '#D8DDD9'],
      synopsis: "Solitude and loneliness are not identical. Time alone can support reflection, creativity, and calm, while loneliness concerns an unmet need for connection.",
      body: "Central idea: Solitude and loneliness are not identical. Time alone can support reflection, creativity, and calm, while loneliness concerns an unmet need for connection.\n\nCHAPTER 1 — ALONE DOES NOT ALWAYS MEAN LONELY\n\nBeing physically alone describes a situation. Loneliness describes an experience of disconnection. A person can feel lonely in a crowded room and feel peaceful while spending time alone.\n\nThis distinction matters because the solution depends on the need. If someone wants quiet, solitude may be restorative. If someone wants understanding or companionship, more isolation may deepen the problem.\n\nThe goal is not to praise aloneness in every circumstance. It is to recognize what kind of human need is present.\n\nLesson: Ask whether you need quiet, connection, or a little of both.\n\nCHAPTER 2 — THE INNER CONVERSATION\n\nSolitude can create room to notice thoughts that are easily drowned out by constant activity. A walk, a journal, a book, or a few minutes without digital interruption can help a person examine what matters.\n\nHowever, reflection is most useful when it remains flexible. Repeating the same worry without gaining new perspective is not necessarily insight. A helpful inner conversation asks questions, considers alternatives, and eventually returns to life with greater clarity.\n\nLesson: Quiet becomes useful when it opens understanding rather than trapping attention in repetition.\n\nCHAPTER 3 — CONNECTION CAN CONTINUE IN ABSENCE\n\nPeople carry memories of conversations, lessons, and meaningful encounters. Remembering a supportive person or imagining what a wise mentor might advise can provide a sense of connection even when that person is not physically present.\n\nSuch inner representations can be comforting, but they are not a complete substitute for mutual, living relationships. Human beings need opportunities to be heard, understood, and supported by others.\n\nLesson: Solitude can contain remembered connection, but well-being also needs real opportunities for connection.\n\nCHAPTER 4 — THE QUIET ROOM AFTER MIDNIGHT (LIVED EXPERIENCE)\n\nAlone in a quiet rental room late at night, with only the hum of a laptop fan and open terminal windows, solitude stopped feeling like isolation and became a workshop. Away from crowded corridors and daytime noise, those solitary hours gave birth to local AI assistants, handwritten poetry couplets, and deep dives into philosophy—showing that when paired with craft, solitude is one of the most fertile environments a thinker can inhabit.\n\nLesson: Solitude is not emptiness; when paired with curiosity and craft, quiet hours alone become the most fertile ground for original creation.\n\nReflection:\n- Does time alone restore you or leave you feeling disconnected?\n- What kind of company helps you feel understood?\n- When does reflection become repetitive rather than useful?\n\nPRACTICE — A BALANCED HOUR\nSpend a short period in a quiet activity, such as reading, walking, or writing. Then consider whether you would benefit from sharing an idea or experience with someone you trust.\n\nKEY TAKEAWAY: Solitude can be a room for renewal. It should remain a choice that supports life, not a wall that prevents connection.",
      mediaFile: '',
    },
    {
      id: 'wonder',
      cropKey: 'wonder',
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/wonder.jpg',
      title: 'Atlas of Small Miracles',
      romaji: 'CHAPTER 06 / WONDER',
      year: 1971,
      decade: '1970s',
      genre: 'Wonder',
      minutes: 112,
      credit: 'Personal Archive — Volume on Curiosity & Awe.',
      tags: ['Wonder', 'Curiosity', 'Awe'],
      palette: ['#17224D', '#F4F2ED', '#E5B84B'],
      synopsis: "Wonder begins when familiar things become questions again. Curiosity helps people notice complexity, tolerate uncertainty, and keep learning.",
      body: "Central idea: Wonder begins when familiar things become questions again. Curiosity helps people notice complexity, tolerate uncertainty, and keep learning.\n\nCHAPTER 1 — THE WORLD IS LARGER THAN FIRST IMPRESSIONS\n\nThe mind is designed to interpret information quickly. This is useful, but quick interpretation can make the familiar seem simpler than it really is.\n\nA tree becomes background scenery until someone notices its structure. The night sky becomes decoration until someone asks how stars form. A conversation becomes ordinary until someone wonders what experiences shaped another person’s point of view.\n\nWonder interrupts automatic perception. It invites a second look.\n\nLesson: The ordinary is not necessarily simple; sometimes it is merely familiar.\n\nCHAPTER 2 — CURIOSITY BEFORE CERTAINTY\n\nUncertainty can feel uncomfortable. People may rush to an explanation because a definite answer feels safer than an open question. Yet curiosity often begins by allowing a question to remain unanswered long enough to investigate it.\n\nA useful habit is to separate observation from explanation. “The light changed” is an observation. “The room feels different because the day is ending” is an interpretation. Both may be useful, but they are not the same kind of statement.\n\nThis distinction supports science, thoughtful conversation, and everyday decision-making.\n\nLesson: A good question can be more useful than a quick answer.\n\nCHAPTER 3 — WONDER IN A TECHNOLOGICAL AGE\n\nTechnology can make information easier to reach, but access is not the same as understanding. Artificial intelligence, for example, can assist with explanation, summarization, and creative exploration. It can also produce errors or confident-sounding claims that need checking.\n\nThe best use of a tool is not to surrender curiosity to it. It is to use the tool to ask better questions, compare explanations, and explore ideas while retaining human judgment.\n\nLocal AI systems also raise interesting questions about privacy, efficiency, and access. Running some models directly on a personal device can reduce dependence on remote services, though performance and capability vary with the hardware and model.\n\nLesson: Let technology extend inquiry, not replace it.\n\nCHAPTER 4 — SMALL THINGS NOTICED & COSMIC SCALES (LIVED EXPERIENCE)\n\nWonder often strikes at two extremes simultaneously: noticing a subtle, unspoken expression on a stranger’s face during a routine commute, and hours later reading about subatomic particle collisions, quantum superposition, and the geometry of string theory. Observing the overlooked details of everyday life alongside the invisible laws of nuclear physics proved that astonishment does not require leaving the room—it only requires refusing to stop asking why.\n\nLesson: Wonder thrives at both ends of scale—from subtle human expressions on a crowded street to the invisible vibrations of subatomic particles.\n\nReflection:\n- What familiar thing have you stopped noticing?\n- Which belief would benefit from a closer look?\n- How do you check whether an explanation is reliable?\n\nPRACTICE — FIVE WHY-NOT QUESTIONS\nChoose an ordinary object, event, or idea. Ask five questions about how it works, why it exists, or what assumptions you make about it. Research one question using reliable sources.\n\nKEY TAKEAWAY: Wonder is disciplined curiosity: the willingness to look again, ask carefully, and remain open to evidence.",
      mediaFile: '',
    },
    {
      id: 'memory',
      cropKey: 'memory',
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/memory.jpg',
      title: 'Salt & Aperture',
      romaji: 'CHAPTER 07 / MEMORY',
      year: 1973,
      decade: '1970s',
      genre: 'Memory',
      minutes: 96,
      credit: 'Personal Archive — Volume on Nostalgia & Time.',
      tags: ['Memory', 'Nostalgia', 'Time'],
      palette: ['#7D5A44', '#F4F2ED', '#4E7B7F'],
      synopsis: "Memory is not a perfect recording of the past. It is a reconstructive process that helps people build continuity, interpret experience, and maintain a sense of identity.",
      body: "Central idea: Memory is not a perfect recording of the past. It is a reconstructive process that helps people build continuity, interpret experience, and maintain a sense of identity.\n\nCHAPTER 1 — THE PAST IS REBUILT, NOT REPLAYED\n\nPeople often imagine memory as a library in which every event is stored exactly as it happened. In reality, remembering involves reconstruction. A present question, a later conversation, an emotion, or newly learned information can influence which details become prominent.\n\nThis does not mean every memory is false. It means that memory is more flexible and interpretive than a recording device. Confidence alone cannot guarantee accuracy.\n\nA person may remember the broad meaning of an event while details shift over time. Recognizing this helps people become more careful when interpreting disagreements about the past.\n\nLesson: A sincere memory can still be incomplete.\n\nCHAPTER 2 — MEMORY AND THE STORY OF SELF\n\nPeople use memories to explain who they are. They remember challenges, choices, relationships, achievements, and turning points, then connect them into a story.\n\nThat story provides continuity, but it can also become restrictive. If someone defines themselves only through an old mistake, they may overlook later learning. If they remember only success, they may fail to recognize the help and circumstances that contributed to it.\n\nIdentity is not simply a collection of remembered events. It is also shaped by present choices and future possibilities.\n\nLesson: Your past contributes to your identity, but it does not have to imprison it.\n\nCHAPTER 3 — THE VALUE OF REVISITING A MEMORY\n\nRevisiting an experience can sometimes change the way it is understood. New information may reveal context that was missing. A person may recognize that an old interpretation was too harsh, too simple, or based on limited knowledge.\n\nThis should be approached carefully. Memory is not a tool for inventing a more convenient past. The aim is to distinguish what can be supported from what has been inferred, and to allow present understanding to become more nuanced.\n\nCHAPTER 4 — THE PLATFORM & ARCHITECTING RECALL (LIVED EXPERIENCE)\n\nA fleeting, unscripted encounter on a crowded railway platform lingers in the mind long after the train departs—not because every detail was recorded like a camera, but because of the emotional resonance attached to it. That same fascination with how human recall works inspired the building of a structured personal neural memory engine (\"AI-Ego\"): an attempt to preserve insights, milestones, and evolving thoughts deliberately so passing moments become lasting architecture.\n\nLesson: Fleeting encounters and personal milestones shape who we are; preserving them intentionally turns passing moments into lasting architecture.\n\nReflection:\n- Which part of a remembered event is clear, and which part is uncertain?\n- Has your interpretation changed as you have learned more?\n- Are you using one memory as the entire definition of a person?\n\nPRACTICE — FACT, FEELING, INTERPRETATION\nWrite about a non-sensitive, ordinary memory in three columns:\n1. Details you can reasonably verify.\n2. Feelings you associate with it.\n3. Meanings you have attached to it.\nNotice where the columns differ. Do not force certainty where it does not exist.\n\nKEY TAKEAWAY: Memory gives life continuity, but humility about memory gives that continuity honesty.",
      mediaFile: '',
    },
    {
      id: 'patience',
      cropKey: 'patience',
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/patience.jpg',
      title: 'The Slow Meridian',
      romaji: 'CHAPTER 08 / PATIENCE',
      year: 1975,
      decade: '1970s',
      genre: 'Patience',
      minutes: 118,
      credit: 'Personal Archive — Volume on Endurance & Calm.',
      tags: ['Patience', 'Endurance', 'Calm'],
      palette: ['#B85D3B', '#F4F2ED', '#6E7348'],
      synopsis: "Patience is the ability to remain thoughtful and consistent while time, uncertainty, or gradual progress tests expectation.",
      body: "Central idea: Patience is the ability to remain thoughtful and consistent while time, uncertainty, or gradual progress tests expectation.\n\nCHAPTER 1 — TIME IS PART OF THE PROCESS\n\nSome outcomes cannot be rushed without damaging the process. Learning a subject, building trust, developing a skill, and understanding a complex problem all require repeated contact with difficulty.\n\nPatience does not mean doing nothing. It means continuing useful action without demanding that every effort produce an immediate result.\n\nA learner who practices regularly may not notice improvement every day. Progress becomes clearer when viewed across a longer period.\n\nLesson: Slow progress is still progress when it is moving in a meaningful direction.\n\nCHAPTER 2 — PATIENCE WITH PEOPLE AND WITH YOURSELF\n\nPeople develop at different speeds and under different conditions. Comparing two lives without considering their circumstances can create unfair conclusions.\n\nPatience with others does not require accepting harmful behavior. Boundaries and patience can coexist. A person can allow time for growth while remaining clear about what is acceptable.\n\nThe same principle applies inward. Self-improvement built on constant self-criticism can become exhausting. A more sustainable approach combines honest evaluation with realistic expectations.\n\nLesson: Patience is not the absence of standards; it is the refusal to confuse growth with instant perfection.\n\nCHAPTER 3 — WAITING WITH PURPOSE\n\nWaiting can be passive or purposeful. Passive waiting simply hopes that circumstances will change. Purposeful waiting uses time to prepare, learn, observe, and adjust.\n\nFor example, while waiting for an opportunity, a person can strengthen a skill. While waiting for clarity, they can gather evidence. While a long project develops, they can review what is working.\n\nLesson: Give time a task.\n\nCHAPTER 4 — THE LONG GAME OF ITERATIVE BUILDING (LIVED EXPERIENCE)\n\nDebugging a stubborn backend integration, squeezing smooth local LLM performance out of a standard CPU laptop, or slowly mastering four years of engineering coursework never happens overnight. Playing the long game meant accepting incremental commits, testing one small fix at a time, and trusting that steady, quiet effort compounds even on days when visible breakthroughs refuse to appear.\n\nLesson: Meaningful growth compounds quietly; debugging complex systems and building real mastery require playing the long game.\n\nReflection:\n- Which part of your life is developing more slowly than expected?\n- What useful action is possible while you wait?\n- Are your expectations realistic for the process involved?\n\nPRACTICE — THE PATIENCE TRACKER\nChoose one long-term skill or project. Record one small action each week, what you learned, and what you will adjust. Measure consistency and learning, not only final results.\n\nKEY TAKEAWAY: Patience is active steadiness: continuing with care while allowing reality the time it needs.",
      mediaFile: '',
    },
    {
      id: 'forgiveness',
      cropKey: 'forgiveness',
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/forgiveness.jpg',
      title: 'Open Windows',
      romaji: 'CHAPTER 09 / FORGIVENESS',
      year: 1978,
      decade: '1970s',
      genre: 'Forgiveness',
      minutes: 127,
      credit: 'Personal Archive — Volume on Grace & Release.',
      tags: ['Forgiveness', 'Grace', 'Release'],
      palette: ['#5B9BD5', '#141414', '#8FA88B'],
      synopsis: "Forgiveness is a possible way to loosen the hold of resentment. It is not the same as excusing harm, forgetting what happened, or restoring trust automatically.",
      body: "Central idea: Forgiveness is a possible way to loosen the hold of resentment. It is not the same as excusing harm, forgetting what happened, or restoring trust automatically.\n\nCHAPTER 1 — UNDERSTANDING WITHOUT EXCUSING\n\nUnderstanding why someone acted in a certain way does not make the action acceptable. Behavior may be influenced by fear, habit, pressure, limited knowledge, or a person’s environment. These factors can explain part of a situation without removing responsibility.\n\nThis distinction matters because people sometimes believe they must choose between compassion and accountability. They do not. It is possible to understand contributing conditions while still naming harm and expecting responsibility.\n\nLesson: Explanation is not absolution.\n\nCHAPTER 2 — FORGIVENESS AND BOUNDARIES\n\nForgiveness is often treated as a command to return to the relationship exactly as it was. That is not necessary. Trust depends on behavior over time, honesty, safety, and consistency.\n\nA person may decide to release some resentment while maintaining distance. They may accept an apology without immediately restoring trust. They may also decide that reconciliation is not appropriate.\n\nForgiveness is personal and cannot be demanded on someone else’s schedule. In some situations, focusing first on safety and support is more important than trying to forgive.\n\nLesson: Forgiveness does not require removing boundaries.\n\nCHAPTER 3 — THE FAIRNESS OF SELF-FORGIVENESS\n\nPeople also need to examine how they respond to their own mistakes. Self-forgiveness is not pretending that no harm occurred. It involves acknowledging the action, understanding its impact, making amends where possible, and changing the conditions that could lead to repetition.\n\nEndless self-punishment does not automatically repair anything. Responsible change is more useful than repeating the same condemnation.\n\nLesson: Accountability looks forward as well as backward.\n\nCHAPTER 4 — RECONCILING EXPECTATIONS & AGENCY (LIVED EXPERIENCE)\n\nChoosing a degree path shaped largely by family expectations—while quietly carrying the weight of personal dreams, misplaced documents, and early academic detours—can easily breed silent resentment. Over time, however, seeing the care behind family wishes made it possible to let go of bitterness without abandoning personal agency: honoring the path chosen while still carving out space after hours to build what truly mattered.\n\nLesson: Reconciling differing family expectations with personal agency requires grace toward others and patience with oneself.\n\nReflection:\n- What can be understood without being excused?\n- What boundary would protect well-being?\n- What would meaningful repair look like?\n\nPRACTICE — THE FOUR PARTS OF REPAIR\n1. State what happened as accurately as possible.\n2. Identify who was affected and how.\n3. Decide what responsibility or repair is appropriate.\n4. Identify a boundary or change that helps prevent repetition.\n\nKEY TAKEAWAY: Forgiveness may open a window, but it does not require leaving the door unlocked. Compassion and boundaries can stand together.",
      mediaFile: '',
    },
    {
      id: 'ambition',
      cropKey: 'ambition',
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/ambition.jpg',
      title: 'Climbing Glass',
      romaji: 'CHAPTER 10 / AMBITION',
      year: 1981,
      decade: '1980s',
      genre: 'Ambition',
      minutes: 99,
      credit: 'Personal Archive — Volume on Drive & Horizon.',
      tags: ['Ambition', 'Drive', 'Horizon'],
      palette: ['#1F3FB0', '#F4F2ED', '#C93B3B'],
      synopsis: "Ambition can provide direction and energy, but it becomes healthier when people understand what they are pursuing and separate meaningful goals from borrowed definitions of success.",
      body: "Central idea: Ambition can provide direction and energy, but it becomes healthier when people understand what they are pursuing and separate meaningful goals from borrowed definitions of success.\n\nCHAPTER 1 — ASK WHAT SUCCESS MEANS\n\nPeople pursue achievement for different reasons. A goal may offer learning, financial stability, meaningful work, recognition, social respect, or access to new opportunities. These motives can overlap.\n\nThe difficulty begins when a person follows a goal without examining why it matters. A prestigious destination may look attractive because of its reputation, while the daily work required to reach it may not match the person’s interests or values.\n\nA useful decision asks not only “Can I reach this?” but also “What do I hope this will give me, and is this the right path toward it?”\n\nLesson: A goal becomes clearer when its underlying motive is named.\n\nCHAPTER 2 — STATUS, PURPOSE, AND COMPARISON\n\nRecognition can be motivating, but status is an unstable foundation for self-worth. There will almost always be someone with a higher title, larger audience, greater income, or more visible achievement.\n\nComparison can provide information when used carefully. It becomes harmful when another person’s progress is treated as proof of one’s own inadequacy.\n\nPurpose offers a steadier measure. It asks whether the work is developing ability, contributing something worthwhile, or moving life toward a chosen direction.\n\nLesson: Let comparison inform your strategy, not define your value.\n\nCHAPTER 3 — BUILDING WITHOUT BURNING OUT\n\nLong-term ambition requires systems: learning plans, realistic milestones, feedback, rest, and the ability to revise a strategy. A person who treats every day as a final examination may struggle to sustain effort.\n\nAmbition should also remain adaptable. New evidence can reveal that a goal needs a different route or that another goal is more meaningful. Changing direction after thoughtful evaluation is not automatically failure.\n\nLesson: Persistence means commitment to meaningful progress, not stubborn loyalty to an outdated plan.\n\nCHAPTER 4 — TURNING CONSTRAINTS INTO FUEL (LIVED EXPERIENCE)\n\nWorking on a standard CPU laptop without high-end cloud budgets never slowed down the urge to build—from local AI bridges and Chrome extensions to interactive 3D bookshelves, full-stack platforms, and indie games. Every hardware constraint became a design puzzle rather than an excuse, proving that authentic ambition is measured not by the tools you wait to afford, but by what you ship with what you already have.\n\nLesson: True ambition is demonstrated through relentless building—turning hardware constraints into creative fuel rather than excuses.\n\nReflection:\n- What need sits beneath your biggest goal?\n- Would you still value the work if nobody praised it?\n- What evidence would make you revise your plan?\n\nPRACTICE — THE AMBITION AUDIT\nFor one goal, write:\n- The result you want.\n- The reason it matters.\n- The skills it requires.\n- The costs and trade-offs.\n- One realistic milestone.\n- A condition under which you would reconsider the route.\n\nKEY TAKEAWAY: Ambition is most useful when it serves a considered purpose rather than an endless contest for approval.",
      mediaFile: '',
    },
    {
      id: 'silence',
      cropKey: 'silence',
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/silence.jpg',
      title: 'Noon in Ashes',
      romaji: 'CHAPTER 11 / SILENCE',
      year: 1985,
      decade: '1980s',
      genre: 'Silence',
      minutes: 103,
      credit: 'Personal Archive — Volume on Presence & Clarity.',
      tags: ['Silence', 'Presence', 'Clarity'],
      palette: ['#5A5854', '#F4F2ED', '#B5653B'],
      synopsis: "Silence can create room for attention and reflection, but it can also conceal avoidance or prevent necessary communication. Its value depends on what it makes possible.",
      body: "Central idea: Silence can create room for attention and reflection, but it can also conceal avoidance or prevent necessary communication. Its value depends on what it makes possible.\n\nCHAPTER 1 — THE SPACE BETWEEN WORDS\n\nModern life offers constant input: notifications, commentary, entertainment, and information. Continuous stimulation can make it difficult to notice one’s own thoughts.\n\nA deliberate pause can help. Silence gives attention a chance to settle and allows a person to hear what they were previously too distracted to notice.\n\nYet silence is not automatically wise. It can also be used to avoid a necessary conversation or leave another person confused. Its meaning depends on context and intention.\n\nLesson: Silence is valuable when it creates understanding, not when it replaces responsibility.\n\nCHAPTER 2 — LISTENING IS AN ACTIVE SKILL\n\nListening is more than remaining quiet while another person speaks. It involves attention, patience, and a willingness to understand before responding.\n\nPeople often prepare a reply while the other person is still talking. This can cause them to miss the actual concern. Asking a clarifying question or briefly summarizing what was heard can reduce misunderstanding.\n\nListening does not require agreeing with everything. It requires taking another person’s meaning seriously enough to understand it.\n\nLesson: The quality of a conversation often depends on the attention given before the reply.\n\nCHAPTER 3 — WHEN WORDS ARE NECESSARY\n\nSome situations require clear speech: setting boundaries, correcting misinformation, asking for help, acknowledging harm, or expressing an important need.\n\nSilence in such moments may preserve temporary comfort while allowing confusion to grow. Thoughtful communication does not mean speaking constantly. It means recognizing when words are necessary and choosing them carefully.\n\nLesson: Speak when clarity, safety, honesty, or care requires it.\n\nCHAPTER 4 — MOONLIGHT & UNFILTERED THOUGHT (LIVED EXPERIENCE)\n\nIn the stillness of moonlit nights—away from notifications, debates, and external expectations—silence strips away performance. Exploring philosophical thought experiments about consciousness and observation in complete quiet revealed how much of daily chatter is merely noise, and how clarity arrives only when you sit still long enough to hear your own unfiltered mind.\n\nLesson: Silence strips away noise and performance, forcing honest confrontation with one's own thoughts and clarity of intent.\n\nReflection:\n- Does quiet help you think, or help you avoid?\n- When did careful listening change your understanding?\n- What important conversation needs clarity rather than delay?\n\nPRACTICE — THE PAUSE AND RESPONSE\nBefore responding to a difficult statement, pause. Identify what you heard, what you understood, and what you still need to ask. Then respond to the actual issue rather than an assumed one.\n\nKEY TAKEAWAY: Silence can be a tool for attention. Wisdom lies in knowing when to keep it and when to replace it with honest words.",
      mediaFile: '',
    },
    {
      id: 'gratitude',
      cropKey: 'gratitude',
      coverUrl: 'https://xdtxsjyqrnqbpmbfayab.supabase.co/storage/v1/object/public/archive-covers/books/gratitude.jpg',
      title: 'Golden Hour Tapes',
      romaji: 'CHAPTER 12 / GRATITUDE',
      year: 1989,
      decade: '1980s',
      genre: 'Gratitude',
      minutes: 114,
      credit: 'Personal Archive — Volume on Warmth & Thankfulness.',
      tags: ['Gratitude', 'Warmth', 'Archive'],
      palette: ['#D98A2B', '#F4F2ED', '#6E2535'],
      synopsis: "Gratitude is the practice of noticing value and acknowledging what contributes to life. It can deepen appreciation without requiring people to deny difficulty.",
      body: "Central idea: Gratitude is the practice of noticing value and acknowledging what contributes to life. It can deepen appreciation without requiring people to deny difficulty.\n\nCHAPTER 1 — NOTICING WHAT SUPPORTS US\n\nMany valuable parts of life become easy to overlook through familiarity. A useful tool, a skill learned over time, a safe place to rest, access to knowledge, or someone’s thoughtful effort may become part of the background.\n\nGratitude brings these contributions back into view. It is not a claim that everything is good. It is an effort to see the whole picture rather than allowing difficulty to occupy every part of attention.\n\nLesson: Appreciation begins with noticing.\n\nCHAPTER 2 — GRATITUDE WITHOUT COMPARISON\n\nGratitude is sometimes presented as a competition: someone else has less, so a person should stop feeling disappointed. This approach can silence legitimate needs.\n\nA healthier form of gratitude does not use another person’s hardship to invalidate one’s own. It allows two truths to coexist: something may be difficult, and something else may still be worth appreciating.\n\nLesson: Gratitude should widen perspective, not shame people for struggling.\n\nCHAPTER 3 — TURNING APPRECIATION INTO ACTION\n\nGratitude becomes more meaningful when expressed through action. A person can acknowledge help, care for something they value, share knowledge, return kindness, or use an opportunity responsibly.\n\nThis does not mean every act of kindness creates a debt. Appreciation is not a ledger. It is a way of recognizing that life is supported by contributions beyond one’s own effort.\n\nLesson: Let appreciation become care, not obligation.\n\nCHAPTER 4 — SHARED LABS, PRESENTATIONS & MILESTONES (LIVED EXPERIENCE)\n\nEven the most independent builder relies on unseen scaffolding—teammates who stand beside you during physics lab demonstrations, peers who refine case studies late into the evening, and mentors who offer a single encouraging nod before a presentation. Looking back at each finished project, gratitude turns solo ambition into a shared story worth remembering.\n\nLesson: No meaningful project is built entirely alone; recognizing teammates, mentors, and small daily wins grounds ambition in gratitude.\n\nReflection:\n- What ordinary support do you rarely notice?\n- Can you appreciate something while still acknowledging what is difficult?\n- How might you express appreciation through a small action?\n\nPRACTICE — THE GOLDEN HOUR RECORD\nWrite three short notes:\n1. Something you appreciate from the natural world or daily surroundings.\n2. Something you learned or were able to do.\n3. A contribution from another person or community.\nIf possible, express one appreciation directly and specifically.\n\nKEY TAKEAWAY: Gratitude is clear-eyed appreciation. It notices what is valuable and encourages us to care for it.\n\n============================================================\nCLOSING NOTE — TWELVE WINDOWS, ONE HUMAN LIFE\n============================================================\n\nThese twelve themes are not separate rooms with locked doors. They influence one another.\n\nHappiness may require gratitude, but gratitude does not erase sorrow. Courage may help a person face uncertainty, while patience helps them remain steady afterward. Solitude can create room for wonder, and memory can give identity a sense of continuity. Forgiveness may require silence at first, followed by honest speech. Ambition can benefit from life lessons, while humility keeps ambition connected to reality.\n\nThe collection offers no formula for a perfect life. Its purpose is to encourage better questions:\n\n- What am I feeling, and what might it be telling me?\n- What do I know, and what am I assuming?\n- Which parts of my behavior are shaped by my surroundings?\n- What deserves my attention?\n- What can I change, and what must I learn to meet with patience?\n- How can I act with courage without becoming careless?\n- What do I value, and how do I show it?\n\nA thoughtful life is not one in which every answer is settled. It is one in which a person remains willing to observe, revise, learn, and act with care.\n\nEND OF MANUSCRIPT",
      mediaFile: '',
    },
  ];

  const sheetImages = {};
  const renderedBitmapCache = {};
  let offscreenFront = null;
  let offscreenSpine = null;
  let cachedMetrics = null;
  let lastTickTime = 0;
  let pendingTilt = null;
  let pendingCursorUpdate = false;
  let rootEl = null;
  let stageEl = null;
  let shelfEl = null;
  let captionEl = null;
  let cursorEl = null;
  let detailEl = null;
  let tabIndEl = null;

  let posts = [];
  let filtered = [];
  let activeDecade = 'all';
  let target = 17;
  let smooth = 17;
  let rafId = null;
  let isVisible = true;
  let isDetailOpen = false;
  let isEditMode = false;
  let isCreatingNew = false;
  let activePost = null;
  let activeSheetAnim = null;
  let mediaCatalog = { audio: [], video: [] };

  let itemNodes = [];
  let hoverIdx = -1;
  let pointerX = 0;
  let pointerY = 0;
  let dragState = { active: false, startX: 0, startTarget: 0, moved: false };
  let lastCenterDataIdx = -1;
  let keyHandler = null;
  let resizeHandler = null;

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function inferDecade(year) {
    const y = parseInt(year, 10) || 1980;
    if (y < 1960) return '1950s';
    if (y < 1970) return '1960s';
    if (y < 1980) return '1970s';
    return '1980s';
  }

  function normalizePost(raw, idx) {
    const fallback = DEFAULT_POSTS[idx % DEFAULT_POSTS.length];
    const year = parseInt(raw.year, 10) || fallback.year;
    const cropKey =
      raw.cropKey ||
      (BOOK_COVERS[raw.id] ? raw.id : null) ||
      (!raw.userCreated && idx < CROP_KEYS.length ? CROP_KEYS[idx] : null);

    return {
      id: raw.id || `post-${Date.now()}-${idx}`,
      cropKey,
      coverUrl: String(raw.coverUrl || (cropKey && BOOK_COVERS[cropKey]) || '').replace(/^\/+/, ''),
      title: raw.title || fallback.title,
      romaji: raw.romaji || raw.subtitle || fallback.romaji,
      year,
      decade: raw.decade || inferDecade(year),
      genre: raw.genre || fallback.genre,
      minutes: parseInt(raw.minutes, 10) || fallback.minutes,
      credit: raw.credit || fallback.credit,
      tags: Array.isArray(raw.tags)
        ? raw.tags
        : typeof raw.tags === 'string'
        ? raw.tags.split(',').map((s) => s.trim()).filter(Boolean)
        : fallback.tags,
      palette: Array.isArray(raw.palette) && raw.palette.length >= 2 ? raw.palette : fallback.palette,
      synopsis: raw.synopsis || fallback.synopsis,
      body: raw.body || raw.synopsis || fallback.body,
      mediaFile: raw.mediaFile || raw.mediaUrl || '',
      userCreated: Boolean(raw.userCreated),
    };
  }

  function getCachedDataUrl(post, isSpine) {
    const coverKey = post.cropKey || post.id;
    const cacheKey = coverKey + (isSpine ? ':s' : ':f');
    if (renderedBitmapCache[cacheKey]) return renderedBitmapCache[cacheKey];
    let c = isSpine ? offscreenSpine : offscreenFront;
    if (!c) {
      c = document.createElement('canvas');
      if (isSpine) offscreenSpine = c;
      else offscreenFront = c;
    }
    renderCoverCanvas(c, post, isSpine);
    try {
      const url = c.toDataURL('image/jpeg', 0.88);
      renderedBitmapCache[cacheKey] = url;
      return url;
    } catch (_) {
      return '';
    }
  }

  function redrawKeyCanvases(coverKey) {
    if (coverKey) {
      delete renderedBitmapCache[coverKey + ':f'];
      delete renderedBitmapCache[coverKey + ':s'];
    }
    itemNodes.forEach((node) => {
      const k = node.post.cropKey || node.post.id;
      if (coverKey && k !== coverKey) return;
      const cImg = node.cover.querySelector('img');
      const slImg = node.spineL.querySelector('img');
      const srImg = node.spineR.querySelector('img');
      const fUrl = getCachedDataUrl(node.post, false);
      const sUrl = getCachedDataUrl(node.post, true);
      if (cImg && fUrl) cImg.src = fUrl;
      if (slImg && sUrl) slImg.src = sUrl;
      if (srImg && sUrl) srImg.src = sUrl;
    });
    if (isDetailOpen && activePost && detailEl) {
      const k = activePost.cropKey || activePost.id;
      if (!coverKey || k === coverKey) {
        const artCanvas = detailEl.querySelector('.detail-art-canvas');
        if (artCanvas) renderCoverCanvas(artCanvas, activePost, false);
      }
    }
  }

  function loadCoverImage(coverKey, url) {
    if (sheetImages[coverKey]) return sheetImages[coverKey];
    const localUrl = BOOK_COVERS[coverKey] || '';
    const src = url || localUrl;
    if (!src) return null;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      redrawKeyCanvases(coverKey);
    };
    img.onerror = () => {
      if (localUrl && img.src.indexOf(localUrl) === -1) {
        img.src = localUrl;
      }
    };
    img.src = src;
    sheetImages[coverKey] = img;
    return img;
  }

  function preloadSheets() {
    Object.keys(BOOK_COVERS).forEach((key) => {
      loadCoverImage(key, BOOK_COVERS[key]);
    });
  }

  function renderCoverCanvas(canvas, post, isSpine = false) {
    const w = isSpine ? 142 : 474;
    const h = isSpine ? 840 : 900;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coverKey = post.cropKey || post.id;
    const coverUrl = post.coverUrl || BOOK_COVERS[coverKey];
    const img = sheetImages[coverKey] || (coverUrl ? loadCoverImage(coverKey, coverUrl) : null);

    const [bg, fg, accent] = post.palette || ['#1D2B44', '#EDEBE6', '#1F3FB0'];

    if (img && img.complete && img.naturalWidth > 0) {
      // Object-fit cover draw
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = w / h;
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (ir > cr) {
        sw = img.naturalHeight * cr;
        sx = (img.naturalWidth - sw) * 0.5;
      } else {
        sh = img.naturalWidth / cr;
        sy = (img.naturalHeight - sh) * 0.5;
      }

      if (!isSpine) {
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        return;
      }

      // Spine / side panel: uses a matching vertical slice of the book's own poster
      // with a deep theme tint so spine, front cover, and back/detail stay unified
      ctx.drawImage(img, img.naturalWidth * 0.35, 0, img.naturalWidth * 0.3, img.naturalHeight, 0, 0, w, h);
      ctx.fillStyle = bg;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;

      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 26);

      ctx.fillStyle = '#EDEBE6';
      ctx.font = '600 16px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(post.year), w / 2, h - 38);

      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 26px "Manrope", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const shortTitle = post.title.length > 22 ? post.title.slice(0, 21) + '...' : post.title;
      ctx.fillText(shortTitle.toUpperCase(), 0, 0);
      ctx.restore();

      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(14, 52, w - 28, 2);
      ctx.fillRect(14, h - 82, w - 28, 2);
      return;
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 1);
    }

    if (isSpine) {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 26);

      ctx.fillStyle = fg;
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(post.year), w / 2, h - 42);

      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = fg;
      ctx.font = '700 28px "Manrope", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const shortTitle = post.title.length > 22 ? post.title.slice(0, 21) + '...' : post.title;
      ctx.fillText(shortTitle.toUpperCase(), 0, 0);
      ctx.restore();

      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(14, 52, w - 28, 2);
      ctx.fillRect(14, h - 86, w - 28, 2);
      return;
    }

    ctx.fillStyle = fg;
    ctx.fillRect(28, 28, w - 56, 3);

    ctx.font = '500 17px "JetBrains Mono", monospace';
    ctx.fillStyle = fg;
    ctx.textAlign = 'left';
    ctx.fillText(`VASARI // ${post.year}`, 28, 64);
    ctx.textAlign = 'right';
    ctx.fillText(`${post.minutes} MIN`, w - 28, 64);

    const cx = w / 2;
    const cy = h * 0.46;
    const seed = String(post.id).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const motif = seed % 3;

    ctx.save();
    if (motif === 0) {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(cx, cy, 138, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = fg;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 168, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = bg;
      ctx.fillRect(cx - 175, cy - 18, 350, 36);
    } else if (motif === 1) {
      ctx.fillStyle = accent;
      ctx.fillRect(48, cy - 150, w - 96, 300);
      ctx.fillStyle = fg;
      for (let i = -3; i <= 3; i++) {
        ctx.fillRect(72, cy + i * 36, w - 144, 6);
      }
    } else {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 22;
      ctx.strokeRect(72, cy - 140, w - 144, 280);
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(cx, cy, 62, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = fg;
    ctx.textAlign = 'left';
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText(String(post.genre || 'ARCHIVE').toUpperCase(), 28, h - 156);

    ctx.font = '400 40px "Newsreader", Georgia, serif';
    const words = String(post.title).split(' ');
    let line1 = '';
    let line2 = '';
    for (const word of words) {
      if ((line1 + ' ' + word).trim().length <= 16 && !line2) {
        line1 = (line1 + ' ' + word).trim();
      } else {
        line2 = (line2 + ' ' + word).trim();
      }
    }
    ctx.fillText(line1, 28, h - 104);
    if (line2) {
      ctx.fillText(line2, 28, h - 58);
    }

    ctx.fillStyle = accent;
    ctx.fillRect(28, h - 32, w - 56, 6);
  }

  function getShelfMetrics() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const H = vw <= 767 ? Math.min(vw * 0.6, vh * 0.4) : Math.min(vh * 0.46, vw * 0.31);
    const ws = (H * 142) / 840;
    const d = (H * 474) / 900;
    const gap = H * 0.03;
    return { H, ws, d, gap };
  }

  function F(r, m) {
    const ar = Math.abs(r);
    const sg = r < 0 ? -1 : 1;
    const t = Math.min(ar, 1);
    const e = t * t * (3 - 2 * t);
    const centerSpread = m.d * 0.56 + m.ws * 0.5 + m.gap * 1.4;
    const step = m.ws + m.gap;
    return sg * (centerSpread * e + step * Math.max(0, ar - 1));
  }

  function B(r) {
    const ar = Math.abs(r);
    const t = Math.min(ar, 1);
    const e = 1 - t * t * (3 - 2 * t);
    const rotY = (r < 0 ? 1 : -1) * (1 - e) * 76;
    const z = e * 125 - Math.min(ar, 5) * 14;
    const y = e * -6;
    const shade = clamp((1 - e) * 0.24 + Math.max(0, ar - 1) * 0.04, 0, 0.52);
    return { rotY, z, y, shade };
  }

  function buildShelfItems(initialStartIdx = null) {
    if (!shelfEl) return;
    shelfEl.innerHTML = '';
    itemNodes = [];

    const N = filtered.length;
    if (N === 0) return;

    for (let copy = 0; copy < 3; copy++) {
      for (let idx = 0; idx < N; idx++) {
        const post = filtered[idx];
        const vhs = document.createElement('div');
        vhs.className = 'vhs-item';
        vhs.dataset.copy = String(copy);
        vhs.dataset.idx = String(idx);
        const globalIdx = copy * N + idx;

        const tilt = document.createElement('div');
        tilt.className = 'vhs-tilt';

        const cover = document.createElement('div');
        cover.className = 'vhs-cover';
        const coverImg = document.createElement('img');
        coverImg.decoding = 'async';
        coverImg.draggable = false;
        coverImg.alt = post.title || '';
        coverImg.src = getCachedDataUrl(post, false);
        cover.appendChild(coverImg);

        const shadeEl = document.createElement('div');
        shadeEl.className = 'vhs-shade';
        cover.appendChild(shadeEl);

        const playRing = document.createElement('div');
        playRing.className = 'vhs-play-ring';
        playRing.innerHTML = '<svg viewBox="0 0 16 16"><polygon points="3,2 14,8 3,14"/></svg>';
        cover.appendChild(playRing);

        const spineL = document.createElement('div');
        spineL.className = 'vhs-spine';
        const spineLImg = document.createElement('img');
        spineLImg.decoding = 'async';
        spineLImg.draggable = false;
        spineLImg.alt = '';
        const spineSrc = getCachedDataUrl(post, true);
        spineLImg.src = spineSrc;
        spineL.appendChild(spineLImg);
        const spineShadeL = document.createElement('div');
        spineShadeL.className = 'vhs-shade';
        spineL.appendChild(spineShadeL);

        const spineR = document.createElement('div');
        spineR.className = 'vhs-spine-r';
        const spineRImg = document.createElement('img');
        spineRImg.decoding = 'async';
        spineRImg.draggable = false;
        spineRImg.alt = '';
        spineRImg.src = spineSrc;
        spineR.appendChild(spineRImg);
        const spineShadeR = document.createElement('div');
        spineShadeR.className = 'vhs-shade';
        spineR.appendChild(spineShadeR);

        const back = document.createElement('div');
        back.className = 'vhs-back';
        back.style.background = (post.palette && post.palette[0]) || '#17181c';

        tilt.appendChild(cover);
        tilt.appendChild(spineL);
        tilt.appendChild(spineR);
        tilt.appendChild(back);
        vhs.appendChild(tilt);

        vhs.addEventListener('mouseenter', () => {
          if (isDetailOpen) return;
          hoverIdx = globalIdx;
          pendingCursorUpdate = true;
          startLoop();
        });

        vhs.addEventListener('mouseleave', () => {
          if (hoverIdx === globalIdx) hoverIdx = -1;
          if (pendingTilt && pendingTilt.tilt === tilt) pendingTilt = null;
          tilt.style.transform = '';
          pendingCursorUpdate = true;
          startLoop();
        });

        vhs.addEventListener('mousemove', (e) => {
          if (isDetailOpen || dragState.active || !vhs.classList.contains('is-center')) return;
          pendingTilt = { tilt, x: e.offsetX, y: e.offsetY };
          startLoop();
        });

        vhs.addEventListener('click', () => {
          if (dragState.moved || isDetailOpen) return;
          const centerGlobal = Math.round(target);
          if (Math.abs(globalIdx - centerGlobal) < 0.45) {
            openDetail(post, cover);
          } else {
            target = globalIdx;
            startLoop();
          }
        });

        shelfEl.appendChild(vhs);
        itemNodes.push({ el: vhs, tilt, cover, spineL, spineR, shadeEl, spineShadeL, spineShadeR, post, globalIdx, dataIdx: idx });
      }
    }

    const startOffset =
      initialStartIdx !== null
        ? initialStartIdx
        : N >= 6
        ? 5
        : Math.floor(N / 2);
    target = N + clamp(startOffset, 0, N - 1);
    smooth = target;
    lastCenterDataIdx = -1;
    updateCaption(filtered[target % N], false);
  }

  function updateCaption(post, animate = true) {
    if (!captionEl || !post) return;
    const render = () => {
      const tagsHtml = (post.tags || [])
        .slice(0, 4)
        .map((t) => `<span class="books-tag-pill">${escapeHtml(t)}</span>`)
        .join('');
      captionEl.innerHTML = `
        <span class="mask-line books-cap-sub"><span>${escapeHtml(post.year)} · ${escapeHtml(post.romaji || '')} · ${escapeHtml(post.genre)}</span></span>
        <span class="mask-line books-cap-title"><span>${escapeHtml(post.title)}</span></span>
        <span class="mask-line"><span class="books-cap-tags">${tagsHtml}</span></span>
      `;
    };

    if (!animate) {
      render();
      return;
    }

    captionEl.classList.add('is-swapping');
    setTimeout(() => {
      render();
      requestAnimationFrame(() => {
        captionEl.classList.remove('is-swapping');
      });
    }, 170);
  }

  function updateCursorState() {
    if (!cursorEl) return;
    const centerNode = itemNodes[hoverIdx];
    const isOverCenter = Boolean(centerNode && centerNode.el.classList.contains('is-center') && !isDetailOpen && isVisible);
    cursorEl.classList.toggle('visible', isOverCenter);
    if (isOverCenter) {
      cursorEl.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) scale(1)`;
    } else {
      cursorEl.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) scale(.6)`;
    }
  }

  function tick(now) {
    if (!isVisible || isDetailOpen) {
      rafId = null;
      lastTickTime = 0;
      return;
    }

    const dt = lastTickTime ? Math.min(0.05, Math.max(0.004, (now - lastTickTime) / 1000)) : 0.016;
    lastTickTime = now;

    if (pendingTilt) {
      const mt = cachedMetrics || getShelfMetrics();
      const nx = (pendingTilt.x / Math.max(1, mt.d)) - 0.5;
      const ny = (pendingTilt.y / Math.max(1, mt.H)) - 0.5;
      pendingTilt.tilt.style.transform = `rotateX(${(-ny * 8).toFixed(2)}deg) rotateY(${(nx * 10).toFixed(2)}deg) translateY(-6px)`;
      pendingTilt = null;
    }

    if (pendingCursorUpdate) {
      updateCursorState();
      pendingCursorUpdate = false;
    }

    const N = filtered.length;
    let settled = false;
    if (N > 0 && itemNodes.length > 0) {
      const diff = target - smooth;
      if (!dragState.active && Math.abs(diff) < 0.0008) {
        smooth = target;
        settled = true;
      } else {
        const alpha = 1 - Math.exp(-11 * dt);
        smooth += diff * alpha;
      }

      if (smooth < N * 0.5) {
        smooth += N;
        target += N;
      } else if (smooth >= N * 2.5) {
        smooth -= N;
        target -= N;
      }

      const m = cachedMetrics || (cachedMetrics = getShelfMetrics());
      const nearestGlobal = Math.round(smooth);
      const centerDataIdx = ((nearestGlobal % N) + N) % N;

      if (centerDataIdx !== lastCenterDataIdx) {
        lastCenterDataIdx = centerDataIdx;
        updateCaption(filtered[centerDataIdx], true);
      }

      for (let i = 0; i < itemNodes.length; i++) {
        const node = itemNodes[i];
        const r = i - smooth;
        const ar = Math.abs(r);

        if (ar > 7) {
          if (node.visible !== false) {
            node.el.style.display = 'none';
            node.visible = false;
          }
          continue;
        }
        if (node.visible !== true) {
          node.el.style.display = 'block';
          node.visible = true;
        }

        const x = F(r, m);
        const { rotY, z, y, shade } = B(r);
        const isHovered = hoverIdx === i && ar > 0.45;
        const hoverY = isHovered ? -10 : 0;

        node.el.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + hoverY).toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg)`;
        const zi = Math.round(100 - ar * 5);
        if (node.lastZ !== zi) {
          node.el.style.zIndex = String(zi);
          node.lastZ = zi;
        }
        const isCenter = ar < 0.35;
        if (node.lastCenter !== isCenter) {
          node.el.classList.toggle('is-center', isCenter);
          node.lastCenter = isCenter;
        }

        const sh = (shade * 0.65).toFixed(3);
        if (node.lastShade !== sh) {
          node.lastShade = sh;
          node.shadeEl.style.opacity = sh;
          const shSpine = (shade * 0.9).toFixed(3);
          if (node.spineShadeL) node.spineShadeL.style.opacity = shSpine;
          if (node.spineShadeR) node.spineShadeR.style.opacity = shSpine;
        }
      }
    }

    if (settled) {
      rafId = null;
      lastTickTime = 0;
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!rafId && isVisible && !isDetailOpen) {
      lastTickTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function updateTabIndicator() {
    if (!rootEl || !tabIndEl) return;
    const activeBtn = rootEl.querySelector('.books-tab.active');
    if (!activeBtn) return;
    tabIndEl.style.width = `${activeBtn.offsetWidth}px`;
    tabIndEl.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  }

  function setDecade(decade, startIdx = null) {
    activeDecade = decade;
    filtered = decade === 'all' ? [...posts] : posts.filter((p) => p.decade === decade);
    if (filtered.length === 0) filtered = [...posts];

    if (rootEl) {
      rootEl.querySelectorAll('.books-tab').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.decade === decade);
      });
      updateTabIndicator();
    }
    buildShelfItems(startIdx);
    startLoop();
  }

  function openDetail(post, sourceCoverEl = null, startInEdit = false) {
    if (!detailEl) return;

    // Snap shelf and clear any tilt immediately so there is zero jitter
    target = Math.round(target);
    smooth = target;
    itemNodes.forEach((n) => {
      if (n.tilt) n.tilt.style.transform = '';
    });

    const fromRect = sourceCoverEl ? sourceCoverEl.getBoundingClientRect() : null;

    activePost = post;
    isDetailOpen = true;
    isEditMode = startInEdit;
    isCreatingNew = startInEdit && !posts.some((p) => p.id === post.id);

    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    renderDetailContent();
    detailEl.classList.remove('revealed');
    detailEl.classList.add('open');
    updateCursorState();

    const sheetEl = detailEl.querySelector('.detail-sheet');
    if (sheetEl) {
      if (activeSheetAnim) {
        activeSheetAnim.cancel();
        activeSheetAnim = null;
      }

      if (fromRect) {
        const toRect = sheetEl.getBoundingClientRect();
        const dx = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
        const dy = fromRect.top + fromRect.height / 2 - (toRect.top + toRect.height / 2);
        const uniformScale = clamp(Math.min(fromRect.width / Math.max(1, toRect.width), fromRect.height / Math.max(1, toRect.height)), 0.24, 0.85);

        activeSheetAnim = sheetEl.animate(
          [
            {
              opacity: 0.2,
              transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${uniformScale.toFixed(3)})`,
            },
            {
              opacity: 1,
              transform: 'translate3d(0, 0, 0) scale(1)',
            },
          ],
          {
            duration: 540,
            easing: 'cubic-bezier(.22, 1, .36, 1)',
            fill: 'both',
          }
        );
      } else {
        activeSheetAnim = sheetEl.animate(
          [
            { opacity: 0, transform: 'translate3d(0, 18px, 0) scale(0.96)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          {
            duration: 380,
            easing: 'cubic-bezier(.22, 1, .36, 1)',
            fill: 'both',
          }
        );
      }
    }

    if (!startInEdit && window.ArchiveDashboard && window.ArchiveDashboard.recordReadingHistory) {
      window.ArchiveDashboard.recordReadingHistory(post);
    }

    requestAnimationFrame(() => {
      if (isDetailOpen) detailEl.classList.add('revealed');
    });
  }

  function closeDetail() {
    if (!detailEl || !isDetailOpen) return;
    if (activeSheetAnim) {
      activeSheetAnim.cancel();
      activeSheetAnim = null;
    }
    isDetailOpen = false;
    isEditMode = false;
    isCreatingNew = false;
    detailEl.classList.remove('revealed');
    detailEl.classList.remove('open');
    const mediaBox = detailEl.querySelector('.detail-media-box');
    if (mediaBox) mediaBox.remove();
    updateCursorState();
    startLoop();
  }

  function renderDetailContent() {
    if (!detailEl || !activePost) return;
    const leftEl = detailEl.querySelector('.detail-left');
    const rightEl = detailEl.querySelector('.detail-right');
    if (!leftEl || !rightEl) return;

    rightEl.innerHTML = `
      <div class="detail-art-frame">
        <canvas class="detail-art-canvas"></canvas>
      </div>
    `;
    const artCanvas = rightEl.querySelector('.detail-art-canvas');
    renderCoverCanvas(artCanvas, activePost, false);

    if (isEditMode && !canEditArchive()) {
      isEditMode = false;
      isCreatingNew = false;
    }

    if (isEditMode) {
      const mediaOptions = [
        '<option value="">-- No attached media --</option>',
        ...(mediaCatalog.audio || []).map((f) => {
          const val = f.url || `/media/audio/${f.name || f}`;
          const label = `AUDIO: ${f.name || f}`;
          const sel = activePost.mediaFile === val ? 'selected' : '';
          return `<option value="${escapeHtml(val)}" ${sel}>${escapeHtml(label)}</option>`;
        }),
        ...(mediaCatalog.video || []).map((f) => {
          const val = f.url || `/media/video/${f.name || f}`;
          const label = `VIDEO: ${f.name || f}`;
          const sel = activePost.mediaFile === val ? 'selected' : '';
          return `<option value="${escapeHtml(val)}" ${sel}>${escapeHtml(label)}</option>`;
        }),
      ].join('');

      leftEl.innerHTML = `
        <div class="detail-head-actions">
          <span class="lbl"><span>${isCreatingNew ? 'NEW ARCHIVE ENTRY' : 'EDIT ENTRY'}</span></span>
          <div class="detail-action-group">
            <button type="button" class="box lbl detail-cancel-edit"><span>CANCEL</span></button>
          </div>
        </div>
        <form class="detail-editor">
          <div class="detail-field">
            <label>Title</label>
            <input type="text" name="title" value="${escapeHtml(activePost.title)}" required />
          </div>
          <div class="detail-field">
            <label>Subtitle / Folio</label>
            <input type="text" name="romaji" value="${escapeHtml(activePost.romaji)}" />
          </div>
          <div class="detail-field-row-3">
            <div class="detail-field">
              <label>Year</label>
              <input type="number" name="year" value="${escapeHtml(activePost.year)}" min="1900" max="2099" />
            </div>
            <div class="detail-field">
              <label>Genre</label>
              <input type="text" name="genre" value="${escapeHtml(activePost.genre)}" />
            </div>
            <div class="detail-field">
              <label>Minutes</label>
              <input type="number" name="minutes" value="${escapeHtml(activePost.minutes)}" min="1" max="999" />
            </div>
          </div>
          <div class="detail-field">
            <label>Tags (comma separated)</label>
            <input type="text" name="tags" value="${escapeHtml((activePost.tags || []).join(', '))}" />
          </div>
          <div class="detail-field">
            <label>Synopsis / Body (paragraphs separated by blank lines)</label>
            <textarea name="body">${escapeHtml(activePost.body || activePost.synopsis || '')}</textarea>
          </div>
          <div class="detail-field">
            <label>Attached Audio / Video (/api/media)</label>
            <select name="mediaFile">${mediaOptions}</select>
          </div>
          <div class="detail-head-actions" style="margin-top: 6px;">
            <span class="detail-editor-status"></span>
            <button type="submit" class="box cobalt lbl"><span>SAVE POST</span></button>
          </div>
        </form>
      `;

      leftEl.querySelector('.detail-cancel-edit').addEventListener('click', () => {
        if (isCreatingNew) {
          closeDetail();
        } else {
          isEditMode = false;
          renderDetailContent();
          detailEl.classList.add('revealed');
        }
      });

      const form = leftEl.querySelector('.detail-editor');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const statusEl = form.querySelector('.detail-editor-status');
        const fd = new FormData(form);
        const yearVal = parseInt(fd.get('year'), 10) || 1984;
        const bodyVal = String(fd.get('body') || '').trim();
        const firstPara = bodyVal.split(/\n\s*\n/)[0] || bodyVal;

        const payload = {
          ...activePost,
          title: String(fd.get('title') || 'Untitled Entry').trim(),
          romaji: String(fd.get('romaji') || '').trim(),
          year: yearVal,
          decade: inferDecade(yearVal),
          genre: String(fd.get('genre') || 'Essay').trim(),
          minutes: parseInt(fd.get('minutes'), 10) || 60,
          tags: String(fd.get('tags') || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          synopsis: firstPara,
          body: bodyVal,
          mediaFile: String(fd.get('mediaFile') || '').trim(),
          userCreated: activePost.userCreated || isCreatingNew,
        };

        statusEl.textContent = 'Saving to archive...';
        try {
          const sb = getSupabaseClient();
          if (sb && window.ArchiveAuth && window.ArchiveAuth.getUser()) {
            const row = toSupabaseRow(payload, isCreatingNew ? posts.length + 1 : (activePost.order || posts.length));
            const query = isCreatingNew
              ? sb.from('stories').insert(row).select('*').single()
              : sb.from('stories').update(row).eq('id', activePost.id).select('*').single();
            const { data: sbData, error: sbErr } = await query;
            if (sbErr) throw sbErr;
            const saved = normalizePost(fromSupabaseRow(sbData), posts.length);
            applySavedPost(saved);
            statusEl.textContent = 'Saved to Supabase.';
            return;
          }

          const url = isCreatingNew ? '/api/posts' : `/api/posts/${encodeURIComponent(activePost.id)}`;
          const method = isCreatingNew ? 'POST' : 'PUT';
          const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const saved = normalizePost(await res.json(), posts.length);
          applySavedPost(saved);
          statusEl.textContent = 'Saved.';
        } catch (err) {
          if (getSupabaseClient()) {
            statusEl.textContent = (err && err.message) || 'Permission denied or save failed.';
            return;
          }
          const saved = normalizePost(payload, posts.length);
          applySavedPost(saved);
          try { localStorage.setItem('personal_archive_books_posts', JSON.stringify(posts)); } catch (_) {}
          statusEl.textContent = 'Saved locally (server offline).';
        }
      });
      return;
    }

    function renderBodyBlocks(rawText) {
      const blocks = String(rawText || '')
        .split(/\n\s*\n/)
        .map((b) => b.trim())
        .filter(Boolean);

      return blocks
        .map((block) => {
          if (/^Central idea:/i.test(block)) {
            const text = block.replace(/^Central idea:\s*/i, '');
            return `<div class="d-mask"><div class="detail-central-idea"><span class="detail-block-kicker">CENTRAL IDEA</span><p>${escapeHtml(text)}</p></div></div>`;
          }
          if (/^CHAPTER\s+\d+/i.test(block)) {
            return `<div class="d-mask"><h3 class="detail-chapter">${escapeHtml(block)}</h3></div>`;
          }
          if (/^Lesson:/i.test(block)) {
            const text = block.replace(/^Lesson:\s*/i, '');
            return `<div class="d-mask"><div class="detail-lesson"><span class="detail-block-kicker">LESSON</span><p>${escapeHtml(text)}</p></div></div>`;
          }
          if (/^Reflection:/i.test(block)) {
            const lines = block.split(/\r?\n/).slice(1).map((l) => l.replace(/^-\s*/, '').trim()).filter(Boolean);
            const items = lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('');
            return `<div class="d-mask"><div class="detail-reflection"><span class="detail-block-kicker">REFLECTION</span><ul>${items}</ul></div></div>`;
          }
          if (/^PRACTICE\s+[—-]/i.test(block)) {
            const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
            const heading = lines[0];
            const rest = lines.slice(1).map((l) => `<p>${escapeHtml(l)}</p>`).join('');
            return `<div class="d-mask"><div class="detail-practice"><span class="detail-block-kicker">${escapeHtml(heading)}</span>${rest}</div></div>`;
          }
          if (/^KEY TAKEAWAY:/i.test(block)) {
            const text = block.replace(/^KEY TAKEAWAY:\s*/i, '');
            return `<div class="d-mask"><div class="detail-takeaway"><span class="detail-block-kicker">KEY TAKEAWAY</span><p>${escapeHtml(text)}</p></div></div>`;
          }
          return `<div class="d-mask"><p>${escapeHtml(block)}</p></div>`;
        })
        .join('');
    }

    const paragraphs = renderBodyBlocks(activePost.body || activePost.synopsis || '');

    const tagsHtml = (activePost.tags || [])
      .map((t) => `<span class="books-tag-pill">${escapeHtml(t)}</span>`)
      .join('');

    const hasMedia = Boolean(activePost.mediaFile);

    const canEdit = canEditArchive();
    const isSavedBook = Boolean(window.ArchiveDashboard && window.ArchiveDashboard.isSaved && window.ArchiveDashboard.isSaved('story', activePost.id));

    leftEl.innerHTML = `
      <div class="detail-head-actions">
        <button type="button" class="box lbl detail-close-btn detail-back-pill" aria-label="Back to Books"><span>&larr; Back</span></button>
        <div class="detail-action-group">
          <button type="button" class="box lbl detail-save-btn"><span>${isSavedBook ? 'SAVED' : 'SAVE BOOK'}</span></button>
          ${hasMedia ? `<button type="button" class="box cobalt lbl detail-watch-btn"><span>WATCH THE FILM</span></button>` : ''}
          ${canEdit ? `<button type="button" class="box lbl detail-edit-btn"><span>EDIT POST</span></button>` : ''}
          ${canEdit ? `<button type="button" class="box lbl detail-delete-btn"><span>DELETE</span></button>` : ''}
        </div>
      </div>

      <div class="d-mask"><div class="detail-subtitle">${escapeHtml(activePost.romaji || '')}</div></div>
      <div class="d-mask"><h2 class="detail-title">${escapeHtml(activePost.title)}</h2></div>
      <div class="d-mask"><div class="detail-meta">${escapeHtml(activePost.year)} · ${escapeHtml(activePost.genre)} · ${escapeHtml(activePost.minutes)} MIN</div></div>
      ${tagsHtml ? `<div class="d-mask"><div class="detail-tags">${tagsHtml}</div></div>` : ''}
      <div class="detail-body">${paragraphs}</div>
      <div class="d-mask"><div class="detail-credit">${escapeHtml(activePost.credit || '')}</div></div>
    `;

    leftEl.querySelector('.detail-close-btn').addEventListener('click', closeDetail);

    const saveBookBtn = leftEl.querySelector('.detail-save-btn');
    if (saveBookBtn) {
      saveBookBtn.addEventListener('click', async () => {
        if (!window.ArchiveDashboard || !window.ArchiveDashboard.toggleSaved) return;
        const nowSaved = await window.ArchiveDashboard.toggleSaved({
          item_type: 'story',
          item_id: activePost.id,
          title: activePost.title,
          subtitle: activePost.romaji || activePost.genre || 'Book'
        });
        saveBookBtn.querySelector('span').textContent = nowSaved ? 'SAVED' : 'SAVE BOOK';
      });
    }

    const editBtn = leftEl.querySelector('.detail-edit-btn');
    if (editBtn) {
      editBtn.addEventListener('click', async () => {
        await fetchMediaCatalog();
        isEditMode = true;
        renderDetailContent();
      });
    }

    const watchBtn = leftEl.querySelector('.detail-watch-btn');
    if (watchBtn) {
      watchBtn.addEventListener('click', () => toggleMediaPlayer(rightEl, activePost.mediaFile));
    }

    const delBtn = leftEl.querySelector('.detail-delete-btn');
    if (delBtn) {
      delBtn.addEventListener('click', async () => {
        if (!canEditArchive()) return;
        delBtn.disabled = true;
        try {
          const sb = getSupabaseClient();
          if (sb && window.ArchiveAuth && window.ArchiveAuth.getUser()) {
            const { error: delErr } = await sb.from('stories').delete().eq('id', activePost.id);
            if (delErr) throw delErr;
          } else {
            const res = await fetch(`/api/posts/${encodeURIComponent(activePost.id)}`, { method: 'DELETE' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
          }
          posts = posts.filter((p) => p.id !== activePost.id);
          closeDetail();
          setDecade(activeDecade);
        } catch (err) {
          delBtn.disabled = false;
          alert((err && err.message) || 'Could not delete this book.');
        }
      });
    }
  }

  function applySavedPost(saved) {
    if (isCreatingNew) {
      posts.push(saved);
    } else {
      const idx = posts.findIndex((p) => p.id === saved.id);
      if (idx >= 0) posts[idx] = saved;
      else posts.push(saved);
    }
    activePost = saved;
    isCreatingNew = false;
    isEditMode = false;
    const nextDecade = activeDecade === 'all' || activeDecade === saved.decade ? activeDecade : 'all';
    const nextList = nextDecade === 'all' ? posts : posts.filter((p) => p.decade === nextDecade);
    const focusIdx = nextList.findIndex((p) => p.id === saved.id);
    setDecade(nextDecade, focusIdx >= 0 ? focusIdx : null);
    renderDetailContent();
    detailEl.classList.add('revealed');
  }

  function toggleMediaPlayer(rightEl, mediaUrl) {
    const existing = rightEl.querySelector('.detail-media-box');
    if (existing) {
      existing.remove();
      return;
    }
    const isVideo = /\.(mp4|webm|mov)(\?.*)?$/i.test(mediaUrl);
    const box = document.createElement('div');
    box.className = 'detail-media-box';
    box.innerHTML = `
      <div class="detail-media-label">${isVideo ? 'VIDEO PLAYBACK' : 'AUDIO PLAYBACK'}</div>
      ${
        isVideo
          ? `<video src="${escapeHtml(mediaUrl)}" controls autoplay playsinline></video>`
          : `<audio src="${escapeHtml(mediaUrl)}" controls autoplay></audio>`
      }
      <button type="button" class="box lbl" style="color:#F4F2ED;border-color:rgba(244,242,237,.5)"><span>HIDE MEDIA</span></button>
    `;
    box.querySelector('button').addEventListener('click', () => box.remove());
    rightEl.appendChild(box);
  }

  function getSupabaseClient() {
    return window.ArchiveAuth && window.ArchiveAuth.getClient ? window.ArchiveAuth.getClient() : null;
  }

  function canEditArchive() {
    if (window.ArchiveAuth && window.ArchiveAuth.isAdmin) {
      return Boolean(window.ArchiveAuth.isAdmin());
    }
    return false;
  }

  function fromSupabaseRow(row) {
    return {
      id: row.id,
      order: row.sort_order,
      cropKey: row.crop_key,
      coverUrl: row.cover_url,
      palette: Array.isArray(row.palette) ? row.palette : undefined,
      title: row.title,
      romaji: row.romaji,
      kanji: row.kanji,
      year: row.year,
      decade: row.decade,
      genre: row.genre,
      minutes: row.minutes,
      credit: row.credit,
      synopsis: row.synopsis,
      body: row.body,
      tags: Array.isArray(row.tags) ? row.tags : [],
      mediaFile: row.media_file || '',
      isDefault: Boolean(row.is_default),
      userCreated: Boolean(row.user_created),
    };
  }

  function toSupabaseRow(post, sortOrder) {
    const user = window.ArchiveAuth && window.ArchiveAuth.getUser ? window.ArchiveAuth.getUser() : null;
    return {
      id: post.id,
      sort_order: typeof sortOrder === 'number' ? sortOrder : (post.order || 0),
      crop_key: post.cropKey || 'happiness',
      cover_url: post.coverUrl || '',
      palette: Array.isArray(post.palette) ? post.palette : ['#1F3FB0', '#F4F2ED', '#141414'],
      title: post.title || 'Untitled Entry',
      romaji: post.romaji || '',
      kanji: post.kanji || '',
      year: Number(post.year) || 1984,
      decade: post.decade || inferDecade(post.year),
      genre: post.genre || 'Essay',
      minutes: Number(post.minutes) || 45,
      credit: post.credit || '',
      synopsis: post.synopsis || '',
      body: post.body || '',
      tags: Array.isArray(post.tags) ? post.tags : [],
      media_file: post.mediaFile || '',
      is_default: Boolean(post.isDefault),
      user_created: Boolean(post.userCreated),
      author_id: user ? user.id : null,
    };
  }

  function updateAdminUI() {
    if (!rootEl) return;
    const allowed = canEditArchive();
    const newBtn = rootEl.querySelector('.books-new-btn');
    if (newBtn) {
      newBtn.hidden = !allowed;
      newBtn.style.display = allowed ? '' : 'none';
    }
    if (!allowed && isEditMode) {
      isEditMode = false;
      isCreatingNew = false;
    }
    if (isDetailOpen && !isEditMode) renderDetailContent();
  }

  async function fetchPosts() {
    const sb = getSupabaseClient();
    if (sb && window.ArchiveAuth && window.ArchiveAuth.getUser()) {
      try {
        const { data, error } = await sb
          .from('stories')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true });
        if (!error && Array.isArray(data)) {
          posts = data.map((row, idx) => normalizePost(fromSupabaseRow(row), idx));
          return;
        }
      } catch (err) {
        console.warn('[books] Supabase fetchPosts fallback:', err && err.message ? err.message : err);
      }
    }

    try {
      if (window.location.protocol !== 'file:') {
        const res = await fetch('/api/posts');
        const ct = res.headers.get('content-type') || '';
        if (res.ok && ct.includes('application/json')) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            posts = data.map((item, idx) => normalizePost(item, idx));
            return;
          }
        }
      }
    } catch (_) {
      // Offline / static hosting fallback
    }
    try {
      const cached = localStorage.getItem('personal_archive_books_posts');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          posts = parsed.map((item, idx) => normalizePost(item, idx));
          return;
        }
      }
    } catch (_) {}
    posts = DEFAULT_POSTS.map((p, idx) => normalizePost(p, idx));
  }

  async function fetchMediaCatalog() {
    try {
      if (window.location.protocol === 'file:') {
        mediaCatalog = { audio: [], video: [] };
        return;
      }
      const res = await fetch('/api/media');
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      mediaCatalog = {
        audio: Array.isArray(data.audio) ? data.audio : [],
        video: Array.isArray(data.video) ? data.video : [],
      };
    } catch (_) {
      mediaCatalog = { audio: [], video: [] };
    }
  }

  function openNewEntryEditor() {
    if (!canEditArchive()) return;
    fetchMediaCatalog().then(() => {
      const blank = normalizePost(
        {
          id: `vasari-${Date.now()}`,
          title: 'Untitled Archival Note',
          romaji: 'NEW ARCHIVE FOLIO',
          year: 1984,
          decade: '1980s',
          genre: 'Essay / Archive',
          minutes: 45,
          tags: ['1980s', 'Journal'],
          body: 'Write your archival notes or film essay here...',
          credit: 'Personal Archive Studio entry.',
          userCreated: true,
        },
        posts.length
      );
      openDetail(blank, null, true);
    });
  }

  function buildDOM(container) {
    container.innerHTML = `
      <div class="books-root">
        <div class="books-grain" aria-hidden="true"></div>

        <header class="books-topbar">
          <div class="books-top-left">
            <button type="button" class="box lbl books-back-btn">
              <span>BACK</span>
            </button>
            <button type="button" class="box cobalt lbl books-new-btn">
              <span>+ NEW ENTRY</span>
            </button>
          </div>

          <div class="books-logo" title="Reset to All">
            <span class="books-logo-en">LEON VASARI</span>
          </div>

          <div class="books-top-right">
            <div class="lbl">
              <span>CAREER</span>
              <span class="sub">1958–1989</span>
            </div>
          </div>
        </header>

        <nav class="books-tabs-wrap" aria-label="Decade Filter">
          <div class="books-tabs">
            <button type="button" class="books-tab active" data-decade="all">
              <span class="lbl"><span>ALL</span></span>
            </button>
            <button type="button" class="books-tab" data-decade="1950s">
              <span class="lbl"><span>1950s</span></span>
            </button>
            <button type="button" class="books-tab" data-decade="1960s">
              <span class="lbl"><span>1960s</span></span>
            </button>
            <button type="button" class="books-tab" data-decade="1970s">
              <span class="lbl"><span>1970s</span></span>
            </button>
            <button type="button" class="books-tab" data-decade="1980s">
              <span class="lbl"><span>1980s</span></span>
            </button>
            <div class="books-tab-ind"></div>
          </div>
        </nav>

        <main class="books-stage-wrap">
          <div class="books-stage">
            <button type="button" class="books-arrow prev" aria-label="Previous work">&#8592;</button>
            <div class="books-shelf"></div>
            <button type="button" class="books-arrow next" aria-label="Next work">&#8594;</button>
          </div>
          <div class="books-caption"></div>
        </main>

        <footer class="books-footer">
          <div class="lbl">
            <span>ARCHIVE SHELF</span>
          </div>
          <div class="lbl books-footer-right">
            <span>DRAG / SCROLL / CLICK</span>
          </div>
        </footer>

        <div class="books-cursor" aria-hidden="true">
          <span class="books-cursor-en">OPEN</span>
        </div>

        <div class="detail" role="dialog" aria-modal="true" aria-label="Archive Entry Detail">
          <div class="detail-backdrop"></div>
          <div class="detail-sheet">
            <div class="detail-left"></div>
            <div class="detail-right"></div>
          </div>
        </div>
      </div>
    `;

    rootEl = container.querySelector('.books-root');
    stageEl = rootEl.querySelector('.books-stage');
    shelfEl = rootEl.querySelector('.books-shelf');
    captionEl = rootEl.querySelector('.books-caption');
    cursorEl = rootEl.querySelector('.books-cursor');
    detailEl = rootEl.querySelector('.detail');
    tabIndEl = rootEl.querySelector('.books-tab-ind');
  }

  function bindEvents() {
    rootEl.querySelector('.books-back-btn').addEventListener('click', () => {
      if (isDetailOpen) closeDetail();
      else window.location.hash = '#home';
    });

    rootEl.querySelector('.books-new-btn').addEventListener('click', openNewEntryEditor);
    rootEl.querySelector('.books-logo').addEventListener('click', () => setDecade('all'));
    window.addEventListener('archive:auth-changed', updateAdminUI);

    rootEl.querySelectorAll('.books-tab').forEach((btn) => {
      btn.addEventListener('click', () => setDecade(btn.dataset.decade));
    });

    rootEl.querySelector('.books-arrow.prev').addEventListener('click', () => {
      target -= 1;
      startLoop();
    });
    rootEl.querySelector('.books-arrow.next').addEventListener('click', () => {
      target += 1;
      startLoop();
    });

    detailEl.querySelector('.detail-backdrop').addEventListener('click', closeDetail);

    stageEl.addEventListener(
      'wheel',
      (e) => {
        if (isDetailOpen) return;
        e.preventDefault();
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        target += delta * 0.0045;
        startLoop();
      },
      { passive: false }
    );

    stageEl.addEventListener('pointerdown', (e) => {
      if (isDetailOpen || e.target.closest('.books-arrow')) return;
      dragState.active = true;
      dragState.moved = false;
      dragState.startX = e.clientX;
      dragState.startTarget = target;
      startLoop();
    });

    window.addEventListener('pointermove', (e) => {
      if (!isVisible || isDetailOpen) return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pendingCursorUpdate = true;

      if (!dragState.active) {
        if (hoverIdx >= 0) startLoop();
        return;
      }
      const dx = e.clientX - dragState.startX;
      if (Math.abs(dx) > 5) dragState.moved = true;
      target = dragState.startTarget - dx * 0.012;
      startLoop();
    });

    window.addEventListener('pointerup', () => {
      if (!dragState.active) return;
      dragState.active = false;
      target = Math.round(target);
      startLoop();
      setTimeout(() => {
        dragState.moved = false;
      }, 40);
    });

    keyHandler = (e) => {
      if (!isVisible) return;
      if (e.key === 'Escape' && isDetailOpen) {
        closeDetail();
        return;
      }
      if (isDetailOpen) return;
      if (e.key === 'ArrowLeft') { target -= 1; startLoop(); }
      else if (e.key === 'ArrowRight') { target += 1; startLoop(); }
      else if (e.key === 'Enter' && filtered.length > 0) {
        const centerNode = itemNodes.find((n) => n.el.classList.contains('is-center'));
        if (centerNode) openDetail(centerNode.post, centerNode.cover);
      }
    };

    resizeHandler = () => {
      cachedMetrics = getShelfMetrics();
      updateTabIndicator();
      startLoop();
    };
  }

  window.BooksSection = {
    async mount(container) {
      if (!container) return;
      preloadSheets();
      buildDOM(container);
      bindEvents();
      updateAdminUI();
      await fetchPosts();
      setDecade('all');
      requestAnimationFrame(updateTabIndicator);
      startLoop();
    },
    onShow() {
      isVisible = true;
      window.addEventListener('keydown', keyHandler);
      window.addEventListener('resize', resizeHandler);
      requestAnimationFrame(updateTabIndicator);
      startLoop();
    },
    onHide() {
      isVisible = false;
      if (keyHandler) window.removeEventListener('keydown', keyHandler);
      if (resizeHandler) window.removeEventListener('resize', resizeHandler);
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (cursorEl) cursorEl.classList.remove('visible');
    },
  };
})();
