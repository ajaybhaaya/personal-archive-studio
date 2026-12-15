-- ============================================================================
-- Personal Archive Studio — Supabase Schema, RLS Policies, Triggers & Seed
-- Run this entire script once in Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Profiles table (tracks signed-in users, role, login/visit stats)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  display_name text not null default '',
  role text not null default 'reader' check (role in ('admin', 'reader')),
  visit_count integer not null default 1,
  last_login_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Stories table (stores all books / blog entries)
create table if not exists public.stories (
  id text primary key,
  sort_order integer not null default 0,
  crop_key text not null default 'happiness',
  cover_url text not null default '',
  palette jsonb not null default '["#1F3FB0","#F4F2ED","#141414"]'::jsonb,
  title text not null,
  romaji text not null default '',
  kanji text not null default '',
  year integer not null default 1984,
  decade text not null default '1980s',
  genre text not null default 'Essay',
  minutes integer not null default 45,
  credit text not null default '',
  synopsis text not null default '',
  body text not null default '',
  tags jsonb not null default '[]'::jsonb,
  media_file text not null default '',
  is_default boolean not null default false,
  user_created boolean not null default false,
  author_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Visit logs table (tracks user logins & section visits)
create table if not exists public.visit_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null default '',
  section text not null default 'home',
  event_type text not null default 'visit' check (event_type in ('login', 'visit')),
  user_agent text not null default '',
  visited_at timestamptz not null default now()
);

create index if not exists visit_logs_user_id_idx on public.visit_logs (user_id, visited_at desc);
create index if not exists stories_sort_order_idx on public.stories (sort_order asc, created_at asc);

-- ============================================================================
-- Triggers
-- ============================================================================

-- Auto-update updated_at timestamp
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_stories_updated_at on public.stories;
create trigger trg_stories_updated_at
  before update on public.stories
  for each row execute function public.set_updated_at();

-- Prevent authenticated users from escalating their own role via client API
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if current_user in ('anon', 'authenticated') then
      raise exception 'Role changes are restricted to administrators.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_role on public.profiles;
create trigger trg_protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- Auto-create profile when a new user signs up in auth.users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, role, visit_count, last_login_at)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(coalesce(new.email, ''), '@', 1)),
    'reader',
    1,
    now()
  )
  on conflict (id) do update set
    email = excluded.email,
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.stories enable row level security;
alter table public.visit_logs enable row level security;

-- Grant Data API access to authenticated role (never anon, since app is gated)
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.stories to authenticated;
grant select, insert on public.visit_logs to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Helper to check admin role without triggering RLS recursion on public.profiles
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Profiles policies
drop policy if exists "Users can read own profile or admin reads all" on public.profiles;
create policy "Users can read own profile or admin reads all"
  on public.profiles for select
  to authenticated
  using (
    (select auth.uid()) = id
    or public.is_admin()
  );

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Stories policies: all signed-in users can read; only admin can insert/update/delete
drop policy if exists "Authenticated users can read stories" on public.stories;
create policy "Authenticated users can read stories"
  on public.stories for select
  to authenticated
  using (true);

drop policy if exists "Admins can insert stories" on public.stories;
create policy "Admins can insert stories"
  on public.stories for insert
  to authenticated
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

drop policy if exists "Admins can update stories" on public.stories;
create policy "Admins can update stories"
  on public.stories for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

drop policy if exists "Admins can delete stories" on public.stories;
create policy "Admins can delete stories"
  on public.stories for delete
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

-- Visit logs policies: users can insert their own visits; users read own, admin reads all
drop policy if exists "Users can insert own visit logs" on public.visit_logs;
create policy "Users can insert own visit logs"
  on public.visit_logs for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users read own visit logs or admin reads all" on public.visit_logs;
create policy "Users read own visit logs or admin reads all"
  on public.visit_logs for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

-- ============================================================================
-- Seed Default 12 Thematic Books
-- ============================================================================

insert into public.stories (
  id, sort_order, crop_key, cover_url, palette, title, romaji, kanji,
  year, decade, genre, minutes, credit, synopsis, body, tags, media_file, is_default, user_created
) values
(
  'happiness', 1, 'happiness', 'assets/books/happiness.jpg',
  '["#F2B705","#17181C","#1F3FB0"]'::jsonb,
  'The Sunlit Almanac', 'CHAPTER 01 / HAPPINESS', '',
  1958, '1950s', 'Happiness', 104,
  'Personal Archive — Volume on Joy & Light.',
  'Happiness is not a permanent mood to capture. It is a changing human experience shaped by attention, meaning, relationships, expectations, and the way ordinary moments are noticed.',
  'Central idea: Happiness is not a permanent mood to capture. It is a changing human experience shaped by attention, meaning, relationships, expectations, and the way ordinary moments are noticed.

CHAPTER 1 — THE WEATHER OF THE MIND

People often speak about happiness as if it were a destination: once a certain achievement, possession, relationship, or recognition arrives, life will finally feel complete. Yet feelings change, circumstances shift, and even a long-awaited success can become ordinary.

A more useful understanding is to treat happiness as a kind of inner weather. Weather changes without making the sky itself a failure. In the same way, a person can experience a difficult day without concluding that their entire life is unhappy.

This perspective reduces the pressure to feel cheerful all the time. Happiness becomes less about forcing a mood and more about creating conditions in which well-being can grow: rest, meaningful activity, honest connection, curiosity, and manageable expectations.

Lesson: Do not judge the whole of life by the emotional weather of one afternoon.

CHAPTER 2 — ATTENTION IS A FORM OF WEALTH

Human attention is limited. When it is constantly occupied by comparison, imagined futures, or the next achievement, the present can pass almost unnoticed.

Attention does not magically solve every problem, and noticing a pleasant moment does not erase hardship. But attention influences which parts of experience become meaningful. A meal, a conversation, a page in a book, a small improvement, or a quiet walk can become more significant when experienced rather than merely passed through.

A practical habit is to pause once a day and identify one ordinary moment that deserves to be remembered. The aim is not forced positivity. It is to train perception to notice more than what is missing.

Lesson: A life can contain good things that go unseen when attention is permanently elsewhere.

CHAPTER 3 — THE DIFFERENCE BETWEEN PLEASURE AND MEANING

Pleasure is valuable, but it is not the only ingredient of happiness. Some meaningful activities require effort: learning a difficult skill, helping someone, keeping a promise, or working toward a long-term purpose.

A life built only around immediate reward can become restless because each pleasure fades and demands replacement. Meaning offers a different kind of satisfaction. It connects present effort to something a person considers worthwhile.

CHAPTER 4 — THE BRIGHT DAYS (LIVED EXPERIENCE)

During college days in Hyderabad, joy rarely announced itself through grand milestones. Instead, it lived in unhurried mornings before lectures, shared laughter over chai with friends, and the quiet satisfaction of finally watching a stubborn piece of code compile after hours of trial. Curating music, paper-art aesthetics, and building digital worlds from a simple rental room became a personal sanctuary—proving that ordinary joy does not wait for ideal circumstances; it grows wherever curiosity and appreciation meet.

Lesson: Ordinary joy does not require grand milestones; it lives in quiet mornings, shared laughter, and creative sanctuaries built with your own hands.

Reflection:
- Which activities leave you content after the excitement has passed?
- What do you value even when it is difficult?
- Are you measuring happiness only by how good a moment feels?

PRACTICE — THE THREE-MOMENT ALMANAC
At the end of each day, write:
1. One moment that felt pleasant.
2. One action that felt meaningful.
3. One thing you noticed that you might usually overlook.
Do not score the day. Simply observe it.

KEY TAKEAWAY: Happiness is not a demand to feel good every minute. It is the gradual art of noticing, choosing, connecting, and finding meaning within a changing life.',
  '["Happiness","Joy","Light"]'::jsonb, '', true, false
),
(
  'sorrow', 2, 'sorrow', 'assets/books/sorrow.jpg',
  '["#2E4A62","#EDEBE6","#9BAEC8"]'::jsonb,
  'Letters to the Rain', 'CHAPTER 02 / SORROW', '',
  1962, '1960s', 'Sorrow', 97,
  'Personal Archive — Volume on Grief & Elegy.',
  'Sorrow is part of the human emotional range. It deserves attention and understanding, but it does not have to become the permanent definition of a person or their future.',
  'Central idea: Sorrow is part of the human emotional range. It deserves attention and understanding, but it does not have to become the permanent definition of a person or their future.

CHAPTER 1 — AN EMOTION IS NOT AN IDENTITY

A person may feel sorrow and begin to describe themselves through it: “I am unhappy,” “Nothing will change,” or “This is simply who I am.” Such statements can turn a temporary or situation-linked emotional state into a fixed identity.

A feeling is real, but it is not the whole self. Emotions provide information about how an experience is being interpreted. They can point toward loss, disappointment, unmet needs, exhaustion, or a conflict between expectation and reality. They do not, by themselves, predict the future.

Naming an emotion with care can create a little space around it. Instead of saying “My whole life is sorrow,” one might say, “I am experiencing sorrow today, and I want to understand what it is connected to.”

Lesson: Respect an emotion without allowing it to write your entire identity.

CHAPTER 2 — THE STORIES WE ADD TO PAIN

An event and the interpretation of that event are related, but they are not identical. A disappointment may lead to the thought that every future attempt will fail. A disagreement may be interpreted as proof that connection is impossible. The mind often tries to create a complete story from incomplete information.

This is understandable, especially when emotions are strong. Still, it helps to ask: What do I know? What am I assuming? What else might explain this situation? Such questions do not invalidate pain. They prevent pain from being burdened with conclusions that the evidence cannot support.

Lesson: A painful event deserves care; the harshest explanation of it deserves examination.

CHAPTER 3 — THE COURAGE TO SEEK SUPPORT

Emotional resilience is not the ability to handle everything alone. It includes recognizing when a situation is too heavy to carry without support. A trusted person, a counselor, or another appropriate source of help can offer perspective and practical care.

Self-kindness matters here. People sometimes extend patience to everyone except themselves. They may expect themselves to recover instantly, understand everything immediately, or never need reassurance. A healthier approach allows the same basic compassion inward that one would offer another person.

CHAPTER 4 — THE WEIGHT & FRAGILE SEASONS (LIVED EXPERIENCE)

There are days when motivation feels scarce and the weight of expectations sits heavily on the chest—days captured best in late-night Hindi and Urdu couplets about fragile winter leaves, unspoken longing, and waiting for answers that arrive slowly. Writing through those heavy evenings revealed that sadness is not a flaw to hide; when translated into honest words, even a quiet ache becomes something bearable and deeply human.

Lesson: Heavy, unmotivated days are natural seasons of the mind—acknowledging the weight honestly without judgment is the first step toward lightening it.

Reflection:
- What is the feeling asking you to notice?
- Which parts of your interpretation are facts, and which are predictions?
- What would a patient, fair response to yourself sound like?

PRACTICE — NAME, SEPARATE, RESPOND
1. Name the emotion in one or two words.
2. Describe the event without adding assumptions.
3. Write the interpretation your mind is making.
4. Identify one alternative explanation.
5. Choose one supportive next step.

KEY TAKEAWAY: Sorrow should be listened to, not worshipped or feared. It is one part of human experience, not a final verdict on what life can become.',
  '["Sorrow","Grief","Elegy"]'::jsonb, '', true, false
),
(
  'lessons', 3, 'lessons', 'assets/books/lessons.jpg',
  '["#2D5A3C","#F4F2ED","#D9A441"]'::jsonb,
  'Notes on Walking Alone', 'CHAPTER 03 / LIFE LESSONS', '',
  1964, '1960s', 'Life Lessons', 121,
  'Personal Archive — Volume on Wisdom & Growth.',
  'A thoughtful life is built by examining assumptions, learning from consequences, and recognizing how habits, environments, and interpretations shape behavior.',
  'Central idea: A thoughtful life is built by examining assumptions, learning from consequences, and recognizing how habits, environments, and interpretations shape behavior.

CHAPTER 1 — THE FIRST LESSON IS TO OBSERVE

People do not always act from the reasons they give themselves. Decisions can be influenced by habit, social pressure, attention, emotion, convenience, and the environment around them.

Observation is therefore a useful starting point. Instead of immediately judging an action as wise or foolish, ask what conditions made it likely. Was the person tired? Was the choice familiar? Was there pressure to fit in? Was a short-term reward more visible than a long-term consequence?

Understanding causes does not mean excusing every action. It makes learning more precise. If a pattern is partly shaped by the environment, changing the environment may be more effective than relying on willpower alone.

Lesson: Before judging a pattern, study the conditions that keep producing it.

CHAPTER 2 — THE MAP IS NOT THE TERRITORY

Human perception is not a perfect recording of reality. Attention selects some details and leaves others in the background. Expectations influence what people notice. Two observers can encounter the same event and remember different aspects of it.

This does not mean that truth is impossible. It means that confidence should be balanced with curiosity. A person can sincerely remember something and still be mistaken about details or interpretation.

A useful thinker can say, “This is what I currently understand,” rather than “My first interpretation must be correct.”

Lesson: Intellectual humility is not weakness; it is a method for getting closer to reality.

CHAPTER 3 — SMALL SYSTEMS SHAPE LARGE OUTCOMES

A habit is rarely an isolated decision. It is often connected to cues, routines, rewards, surroundings, and repeated expectations. A person who wants to read more may benefit from placing a book within reach. Someone who wants fewer distractions may change the conditions that invite interruption.

This is why systems matter. Motivation can rise and fall, while a well-designed routine can make a useful action easier to repeat.

Life lessons are not merely slogans. They become valuable when translated into small changes that can survive an ordinary day.

CHAPTER 4 — WHAT THE FAILURES TAUGHT (LIVED EXPERIENCE)

Walking through an Electrical and Electronics Engineering (EEE) curriculum while feeling pulled toward software, artificial intelligence, and independent research taught a vital lesson: academic friction is diagnostic feedback, not a verdict on potential. Every failed circuit prototype, tough semester exam, or broken local model deployment exposed a gap in understanding—and forced the discipline of self-teaching, questioning cognitive illusions, and building personal systems that work regardless of external labels.

Lesson: Setbacks in exams, circuits, or early prototypes are diagnostic feedback rather than verdicts on your capability.

Reflection:
- What repeated situation produces a repeated result?
- Which assumption have you not examined recently?
- What could you change in your surroundings to make a good choice easier?

PRACTICE — THE WEEKLY OBSERVATION LOG
Choose one recurring pattern. For seven days, record its trigger, your response, and what happened afterward. At the end, look for a condition you can adjust.

KEY TAKEAWAY: Wisdom grows when observation becomes honest, assumptions become testable, and lessons become practical changes.',
  '["Life Lessons","Wisdom","Growth"]'::jsonb, '', true, false
),
(
  'courage', 4, 'courage', 'assets/books/courage.jpg',
  '["#C83E2B","#F4F2ED","#2A3B4C"]'::jsonb,
  'The Iron Crossing', 'CHAPTER 04 / COURAGE', '',
  1966, '1960s', 'Courage', 109,
  'Personal Archive — Volume on Resolve & Grit.',
  'Courage is not the absence of uncertainty or fear. It is the ability to act responsibly while acknowledging difficulty and risk.',
  'Central idea: Courage is not the absence of uncertainty or fear. It is the ability to act responsibly while acknowledging difficulty and risk.

CHAPTER 1 — COURAGE BEGINS WITH CLARITY

People sometimes confuse courage with dramatic action. Yet many courageous choices are quiet: admitting a mistake, asking a difficult question, setting a reasonable boundary, beginning again, or seeking help.

Before acting, distinguish between discomfort and danger. Discomfort may accompany growth, while genuine danger calls for caution, preparation, and support. Courage is not a reason to ignore evidence or take unnecessary risks.

The strongest decision is not always the boldest-looking one. It is the one that responds to reality and values with care.

Lesson: Courage needs judgment as much as determination.

CHAPTER 2 — THE WEIGHT OF UNCERTAINTY

A person rarely receives a guarantee before making an important decision. Waiting for complete certainty can become another way of avoiding action.

A better method is to identify what is known, what remains uncertain, and what can be tested safely. Smaller steps make large decisions easier to examine. A first attempt can provide information that endless speculation cannot.

This approach does not promise success. It makes failure, if it occurs, more informative and less mysterious.

Lesson: You do not need perfect certainty to take a careful next step.

CHAPTER 3 — MORAL COURAGE AND RESPONSIBILITY

Courage is not only personal ambition. It also appears when someone chooses fairness despite social pressure, acknowledges the consequences of an action, or refuses to treat another person unjustly.

The idea of moral luck reminds us that outcomes are not always fully under our control. Two people may make similarly careful choices and experience different results because circumstances differ. It is therefore important to judge decisions by the information and care available at the time, not only by the final outcome.

Lesson: Take responsibility for your choices while recognizing that not every outcome is yours to control.

CHAPTER 4 — STEPPING BEYOND THE SYLLABUS (LIVED EXPERIENCE)

When curiosity led toward designing a tabletop Dual Head-on Electromagnetic Collider—an idea far outside standard undergraduate coursework—there was no guarantee of lab funding, ready-made parts, or effortless validation. Stepping onto conference stages to pitch the concept, defending technical questions, and exploring patent documentation required acting before every doubt was resolved. Real courage appeared not in knowing everything upfront, but in refusing to let limited resources silence a bold scientific question.

Lesson: Courage is stepping beyond prescribed syllabi and comfort zones to build, pitch, and defend ambitious ideas even without ideal resources.

Reflection:
- What is the difference between a brave choice and a reckless one?
- Which small action would move you toward a value you believe in?
- Are you judging a decision only by its result?

PRACTICE — THE COURAGE CHECK
Write down the decision, the value involved, the known risks, the unknowns, the support available, and the smallest responsible next step.

KEY TAKEAWAY: Courage is steady action guided by values, preparation, and responsibility, not a performance of fearlessness.',
  '["Courage","Resolve","Grit"]'::jsonb, '', true, false
),
(
  'solitude', 5, 'solitude', 'assets/books/solitude.jpg',
  '["#6B7D75","#141414","#D8DDD9"]'::jsonb,
  'Winter Conservatory', 'CHAPTER 05 / SOLITUDE', '',
  1969, '1960s', 'Solitude', 101,
  'Personal Archive — Volume on Stillness & Reflection.',
  'Solitude and loneliness are not identical. Time alone can support reflection, creativity, and calm, while loneliness concerns an unmet need for connection.',
  'Central idea: Solitude and loneliness are not identical. Time alone can support reflection, creativity, and calm, while loneliness concerns an unmet need for connection.

CHAPTER 1 — ALONE DOES NOT ALWAYS MEAN LONELY

Being physically alone describes a situation. Loneliness describes an experience of disconnection. A person can feel lonely in a crowded room and feel peaceful while spending time alone.

This distinction matters because the solution depends on the need. If someone wants quiet, solitude may be restorative. If someone wants understanding or companionship, more isolation may deepen the problem.

The goal is not to praise aloneness in every circumstance. It is to recognize what kind of human need is present.

Lesson: Ask whether you need quiet, connection, or a little of both.

CHAPTER 2 — THE INNER CONVERSATION

Solitude can create room to notice thoughts that are easily drowned out by constant activity. A walk, a journal, a book, or a few minutes without digital interruption can help a person examine what matters.

However, reflection is most useful when it remains flexible. Repeating the same worry without gaining new perspective is not necessarily insight. A helpful inner conversation asks questions, considers alternatives, and eventually returns to life with greater clarity.

Lesson: Quiet becomes useful when it opens understanding rather than trapping attention in repetition.

CHAPTER 3 — CONNECTION CAN CONTINUE IN ABSENCE

People carry memories of conversations, lessons, and meaningful encounters. Remembering a supportive person or imagining what a wise mentor might advise can provide a sense of connection even when that person is not physically present.

Such inner representations can be comforting, but they are not a complete substitute for mutual, living relationships. Human beings need opportunities to be heard, understood, and supported by others.

Lesson: Solitude can contain remembered connection, but well-being also needs real opportunities for connection.

CHAPTER 4 — THE QUIET ROOM AFTER MIDNIGHT (LIVED EXPERIENCE)

Alone in a quiet rental room late at night, with only the hum of a laptop fan and open terminal windows, solitude stopped feeling like isolation and became a workshop. Away from crowded corridors and daytime noise, those solitary hours gave birth to local AI assistants, handwritten poetry couplets, and deep dives into philosophy—showing that when paired with craft, solitude is one of the most fertile environments a thinker can inhabit.

Lesson: Solitude is not emptiness; when paired with curiosity and craft, quiet hours alone become the most fertile ground for original creation.

Reflection:
- Does time alone restore you or leave you feeling disconnected?
- What kind of company helps you feel understood?
- When does reflection become repetitive rather than useful?

PRACTICE — A BALANCED HOUR
Spend a short period in a quiet activity, such as reading, walking, or writing. Then consider whether you would benefit from sharing an idea or experience with someone you trust.

KEY TAKEAWAY: Solitude can be a room for renewal. It should remain a choice that supports life, not a wall that prevents connection.',
  '["Solitude","Stillness","Reflection"]'::jsonb, '', true, false
),
(
  'wonder', 6, 'wonder', 'assets/books/wonder.jpg',
  '["#17224D","#F4F2ED","#E5B84B"]'::jsonb,
  'Atlas of Small Miracles', 'CHAPTER 06 / WONDER', '',
  1971, '1970s', 'Wonder', 112,
  'Personal Archive — Volume on Curiosity & Awe.',
  'Wonder begins when familiar things become questions again. Curiosity helps people notice complexity, tolerate uncertainty, and keep learning.',
  'Central idea: Wonder begins when familiar things become questions again. Curiosity helps people notice complexity, tolerate uncertainty, and keep learning.

CHAPTER 1 — THE WORLD IS LARGER THAN FIRST IMPRESSIONS

The mind is designed to interpret information quickly. This is useful, but quick interpretation can make the familiar seem simpler than it really is.

A tree becomes background scenery until someone notices its structure. The night sky becomes decoration until someone asks how stars form. A conversation becomes ordinary until someone wonders what experiences shaped another person’s point of view.

Wonder interrupts automatic perception. It invites a second look.

Lesson: The ordinary is not necessarily simple; sometimes it is merely familiar.

CHAPTER 2 — CURIOSITY BEFORE CERTAINTY

Uncertainty can feel uncomfortable. People may rush to an explanation because a definite answer feels safer than an open question. Yet curiosity often begins by allowing a question to remain unanswered long enough to investigate it.

A useful habit is to separate observation from explanation. “The light changed” is an observation. “The room feels different because the day is ending” is an interpretation. Both may be useful, but they are not the same kind of statement.

This distinction supports science, thoughtful conversation, and everyday decision-making.

Lesson: A good question can be more useful than a quick answer.

CHAPTER 3 — WONDER IN A TECHNOLOGICAL AGE

Technology can make information easier to reach, but access is not the same as understanding. Artificial intelligence, for example, can assist with explanation, summarization, and creative exploration. It can also produce errors or confident-sounding claims that need checking.

The best use of a tool is not to surrender curiosity to it. It is to use the tool to ask better questions, compare explanations, and explore ideas while retaining human judgment.

Local AI systems also raise interesting questions about privacy, efficiency, and access. Running some models directly on a personal device can reduce dependence on remote services, though performance and capability vary with the hardware and model.

Lesson: Let technology extend inquiry, not replace it.

CHAPTER 4 — SMALL THINGS NOTICED & COSMIC SCALES (LIVED EXPERIENCE)

Wonder often strikes at two extremes simultaneously: noticing a subtle, unspoken expression on a stranger’s face during a routine commute, and hours later reading about subatomic particle collisions, quantum superposition, and the geometry of string theory. Observing the overlooked details of everyday life alongside the invisible laws of nuclear physics proved that astonishment does not require leaving the room—it only requires refusing to stop asking why.

Lesson: Wonder thrives at both ends of scale—from subtle human expressions on a crowded street to the invisible vibrations of subatomic particles.

Reflection:
- What familiar thing have you stopped noticing?
- Which belief would benefit from a closer look?
- How do you check whether an explanation is reliable?

PRACTICE — FIVE WHY-NOT QUESTIONS
Choose an ordinary object, event, or idea. Ask five questions about how it works, why it exists, or what assumptions you make about it. Research one question using reliable sources.

KEY TAKEAWAY: Wonder is disciplined curiosity: the willingness to look again, ask carefully, and remain open to evidence.',
  '["Wonder","Curiosity","Awe"]'::jsonb, '', true, false
),
(
  'memory', 7, 'memory', 'assets/books/memory.jpg',
  '["#7D5A44","#F4F2ED","#4E7B7F"]'::jsonb,
  'Salt & Aperture', 'CHAPTER 07 / MEMORY', '',
  1973, '1970s', 'Memory', 96,
  'Personal Archive — Volume on Nostalgia & Time.',
  'Memory is not a perfect recording of the past. It is a reconstructive process that helps people build continuity, interpret experience, and maintain a sense of identity.',
  'Central idea: Memory is not a perfect recording of the past. It is a reconstructive process that helps people build continuity, interpret experience, and maintain a sense of identity.

CHAPTER 1 — THE PAST IS REBUILT, NOT REPLAYED

People often imagine memory as a library in which every event is stored exactly as it happened. In reality, remembering involves reconstruction. A present question, a later conversation, an emotion, or newly learned information can influence which details become prominent.

This does not mean every memory is false. It means that memory is more flexible and interpretive than a recording device. Confidence alone cannot guarantee accuracy.

A person may remember the broad meaning of an event while details shift over time. Recognizing this helps people become more careful when interpreting disagreements about the past.

Lesson: A sincere memory can still be incomplete.

CHAPTER 2 — MEMORY AND THE STORY OF SELF

People use memories to explain who they are. They remember challenges, choices, relationships, achievements, and turning points, then connect them into a story.

That story provides continuity, but it can also become restrictive. If someone defines themselves only through an old mistake, they may overlook later learning. If they remember only success, they may fail to recognize the help and circumstances that contributed to it.

Identity is not simply a collection of remembered events. It is also shaped by present choices and future possibilities.

Lesson: Your past contributes to your identity, but it does not have to imprison it.

CHAPTER 3 — THE VALUE OF REVISITING A MEMORY

Revisiting an experience can sometimes change the way it is understood. New information may reveal context that was missing. A person may recognize that an old interpretation was too harsh, too simple, or based on limited knowledge.

This should be approached carefully. Memory is not a tool for inventing a more convenient past. The aim is to distinguish what can be supported from what has been inferred, and to allow present understanding to become more nuanced.

CHAPTER 4 — THE PLATFORM & ARCHITECTING RECALL (LIVED EXPERIENCE)

A fleeting, unscripted encounter on a crowded railway platform lingers in the mind long after the train departs—not because every detail was recorded like a camera, but because of the emotional resonance attached to it. That same fascination with how human recall works inspired the building of a structured personal neural memory engine ("AI-Ego"): an attempt to preserve insights, milestones, and evolving thoughts deliberately so passing moments become lasting architecture.

Lesson: Fleeting encounters and personal milestones shape who we are; preserving them intentionally turns passing moments into lasting architecture.

Reflection:
- Which part of a remembered event is clear, and which part is uncertain?
- Has your interpretation changed as you have learned more?
- Are you using one memory as the entire definition of a person?

PRACTICE — FACT, FEELING, INTERPRETATION
Write about a non-sensitive, ordinary memory in three columns:
1. Details you can reasonably verify.
2. Feelings you associate with it.
3. Meanings you have attached to it.
Notice where the columns differ. Do not force certainty where it does not exist.

KEY TAKEAWAY: Memory gives life continuity, but humility about memory gives that continuity honesty.',
  '["Memory","Nostalgia","Time"]'::jsonb, '', true, false
),
(
  'patience', 8, 'patience', 'assets/books/patience.jpg',
  '["#B85D3B","#F4F2ED","#6E7348"]'::jsonb,
  'The Slow Meridian', 'CHAPTER 08 / PATIENCE', '',
  1975, '1970s', 'Patience', 118,
  'Personal Archive — Volume on Endurance & Calm.',
  'Patience is the ability to remain thoughtful and consistent while time, uncertainty, or gradual progress tests expectation.',
  'Central idea: Patience is the ability to remain thoughtful and consistent while time, uncertainty, or gradual progress tests expectation.

CHAPTER 1 — TIME IS PART OF THE PROCESS

Some outcomes cannot be rushed without damaging the process. Learning a subject, building trust, developing a skill, and understanding a complex problem all require repeated contact with difficulty.

Patience does not mean doing nothing. It means continuing useful action without demanding that every effort produce an immediate result.

A learner who practices regularly may not notice improvement every day. Progress becomes clearer when viewed across a longer period.

Lesson: Slow progress is still progress when it is moving in a meaningful direction.

CHAPTER 2 — PATIENCE WITH PEOPLE AND WITH YOURSELF

People develop at different speeds and under different conditions. Comparing two lives without considering their circumstances can create unfair conclusions.

Patience with others does not require accepting harmful behavior. Boundaries and patience can coexist. A person can allow time for growth while remaining clear about what is acceptable.

The same principle applies inward. Self-improvement built on constant self-criticism can become exhausting. A more sustainable approach combines honest evaluation with realistic expectations.

Lesson: Patience is not the absence of standards; it is the refusal to confuse growth with instant perfection.

CHAPTER 3 — WAITING WITH PURPOSE

Waiting can be passive or purposeful. Passive waiting simply hopes that circumstances will change. Purposeful waiting uses time to prepare, learn, observe, and adjust.

For example, while waiting for an opportunity, a person can strengthen a skill. While waiting for clarity, they can gather evidence. While a long project develops, they can review what is working.

Lesson: Give time a task.

CHAPTER 4 — THE LONG GAME OF ITERATIVE BUILDING (LIVED EXPERIENCE)

Debugging a stubborn backend integration, squeezing smooth local LLM performance out of a standard CPU laptop, or slowly mastering four years of engineering coursework never happens overnight. Playing the long game meant accepting incremental commits, testing one small fix at a time, and trusting that steady, quiet effort compounds even on days when visible breakthroughs refuse to appear.

Lesson: Meaningful growth compounds quietly; debugging complex systems and building real mastery require playing the long game.

Reflection:
- Which part of your life is developing more slowly than expected?
- What useful action is possible while you wait?
- Are your expectations realistic for the process involved?

PRACTICE — THE PATIENCE TRACKER
Choose one long-term skill or project. Record one small action each week, what you learned, and what you will adjust. Measure consistency and learning, not only final results.

KEY TAKEAWAY: Patience is active steadiness: continuing with care while allowing reality the time it needs.',
  '["Patience","Endurance","Calm"]'::jsonb, '', true, false
),
(
  'forgiveness', 9, 'forgiveness', 'assets/books/forgiveness.jpg',
  '["#5B9BD5","#141414","#8FA88B"]'::jsonb,
  'Open Windows', 'CHAPTER 09 / FORGIVENESS', '',
  1978, '1970s', 'Forgiveness', 127,
  'Personal Archive — Volume on Grace & Release.',
  'Forgiveness is a possible way to loosen the hold of resentment. It is not the same as excusing harm, forgetting what happened, or restoring trust automatically.',
  'Central idea: Forgiveness is a possible way to loosen the hold of resentment. It is not the same as excusing harm, forgetting what happened, or restoring trust automatically.

CHAPTER 1 — UNDERSTANDING WITHOUT EXCUSING

Understanding why someone acted in a certain way does not make the action acceptable. Behavior may be influenced by fear, habit, pressure, limited knowledge, or a person’s environment. These factors can explain part of a situation without removing responsibility.

This distinction matters because people sometimes believe they must choose between compassion and accountability. They do not. It is possible to understand contributing conditions while still naming harm and expecting responsibility.

Lesson: Explanation is not absolution.

CHAPTER 2 — FORGIVENESS AND BOUNDARIES

Forgiveness is often treated as a command to return to the relationship exactly as it was. That is not necessary. Trust depends on behavior over time, honesty, safety, and consistency.

A person may decide to release some resentment while maintaining distance. They may accept an apology without immediately restoring trust. They may also decide that reconciliation is not appropriate.

Forgiveness is personal and cannot be demanded on someone else’s schedule. In some situations, focusing first on safety and support is more important than trying to forgive.

Lesson: Forgiveness does not require removing boundaries.

CHAPTER 3 — THE FAIRNESS OF SELF-FORGIVENESS

People also need to examine how they respond to their own mistakes. Self-forgiveness is not pretending that no harm occurred. It involves acknowledging the action, understanding its impact, making amends where possible, and changing the conditions that could lead to repetition.

Endless self-punishment does not automatically repair anything. Responsible change is more useful than repeating the same condemnation.

Lesson: Accountability looks forward as well as backward.

CHAPTER 4 — RECONCILING EXPECTATIONS & AGENCY (LIVED EXPERIENCE)

Choosing a degree path shaped largely by family expectations—while quietly carrying the weight of personal dreams, misplaced documents, and early academic detours—can easily breed silent resentment. Over time, however, seeing the care behind family wishes made it possible to let go of bitterness without abandoning personal agency: honoring the path chosen while still carving out space after hours to build what truly mattered.

Lesson: Reconciling differing family expectations with personal agency requires grace toward others and patience with oneself.

Reflection:
- What can be understood without being excused?
- What boundary would protect well-being?
- What would meaningful repair look like?

PRACTICE — THE FOUR PARTS OF REPAIR
1. State what happened as accurately as possible.
2. Identify who was affected and how.
3. Decide what responsibility or repair is appropriate.
4. Identify a boundary or change that helps prevent repetition.

KEY TAKEAWAY: Forgiveness may open a window, but it does not require leaving the door unlocked. Compassion and boundaries can stand together.',
  '["Forgiveness","Grace","Release"]'::jsonb, '', true, false
),
(
  'ambition', 10, 'ambition', 'assets/books/ambition.jpg',
  '["#1F3FB0","#F4F2ED","#C93B3B"]'::jsonb,
  'Climbing Glass', 'CHAPTER 10 / AMBITION', '',
  1981, '1980s', 'Ambition', 99,
  'Personal Archive — Volume on Drive & Horizon.',
  'Ambition can provide direction and energy, but it becomes healthier when people understand what they are pursuing and separate meaningful goals from borrowed definitions of success.',
  'Central idea: Ambition can provide direction and energy, but it becomes healthier when people understand what they are pursuing and separate meaningful goals from borrowed definitions of success.

CHAPTER 1 — ASK WHAT SUCCESS MEANS

People pursue achievement for different reasons. A goal may offer learning, financial stability, meaningful work, recognition, social respect, or access to new opportunities. These motives can overlap.

The difficulty begins when a person follows a goal without examining why it matters. A prestigious destination may look attractive because of its reputation, while the daily work required to reach it may not match the person’s interests or values.

A useful decision asks not only “Can I reach this?” but also “What do I hope this will give me, and is this the right path toward it?”

Lesson: A goal becomes clearer when its underlying motive is named.

CHAPTER 2 — STATUS, PURPOSE, AND COMPARISON

Recognition can be motivating, but status is an unstable foundation for self-worth. There will almost always be someone with a higher title, larger audience, greater income, or more visible achievement.

Comparison can provide information when used carefully. It becomes harmful when another person’s progress is treated as proof of one’s own inadequacy.

Purpose offers a steadier measure. It asks whether the work is developing ability, contributing something worthwhile, or moving life toward a chosen direction.

Lesson: Let comparison inform your strategy, not define your value.

CHAPTER 3 — BUILDING WITHOUT BURNING OUT

Long-term ambition requires systems: learning plans, realistic milestones, feedback, rest, and the ability to revise a strategy. A person who treats every day as a final examination may struggle to sustain effort.

Ambition should also remain adaptable. New evidence can reveal that a goal needs a different route or that another goal is more meaningful. Changing direction after thoughtful evaluation is not automatically failure.

Lesson: Persistence means commitment to meaningful progress, not stubborn loyalty to an outdated plan.

CHAPTER 4 — TURNING CONSTRAINTS INTO FUEL (LIVED EXPERIENCE)

Working on a standard CPU laptop without high-end cloud budgets never slowed down the urge to build—from local AI bridges and Chrome extensions to interactive 3D bookshelves, full-stack platforms, and indie games. Every hardware constraint became a design puzzle rather than an excuse, proving that authentic ambition is measured not by the tools you wait to afford, but by what you ship with what you already have.

Lesson: True ambition is demonstrated through relentless building—turning hardware constraints into creative fuel rather than excuses.

Reflection:
- What need sits beneath your biggest goal?
- Would you still value the work if nobody praised it?
- What evidence would make you revise your plan?

PRACTICE — THE AMBITION AUDIT
For one goal, write:
- The result you want.
- The reason it matters.
- The skills it requires.
- The costs and trade-offs.
- One realistic milestone.
- A condition under which you would reconsider the route.

KEY TAKEAWAY: Ambition is most useful when it serves a considered purpose rather than an endless contest for approval.',
  '["Ambition","Drive","Horizon"]'::jsonb, '', true, false
),
(
  'silence', 11, 'silence', 'assets/books/silence.jpg',
  '["#5A5854","#F4F2ED","#B5653B"]'::jsonb,
  'Noon in Ashes', 'CHAPTER 11 / SILENCE', '',
  1985, '1980s', 'Silence', 103,
  'Personal Archive — Volume on Presence & Clarity.',
  'Silence can create room for attention and reflection, but it can also conceal avoidance or prevent necessary communication. Its value depends on what it makes possible.',
  'Central idea: Silence can create room for attention and reflection, but it can also conceal avoidance or prevent necessary communication. Its value depends on what it makes possible.

CHAPTER 1 — THE SPACE BETWEEN WORDS

Modern life offers constant input: notifications, commentary, entertainment, and information. Continuous stimulation can make it difficult to notice one’s own thoughts.

A deliberate pause can help. Silence gives attention a chance to settle and allows a person to hear what they were previously too distracted to notice.

Yet silence is not automatically wise. It can also be used to avoid a necessary conversation or leave another person confused. Its meaning depends on context and intention.

Lesson: Silence is valuable when it creates understanding, not when it replaces responsibility.

CHAPTER 2 — LISTENING IS AN ACTIVE SKILL

Listening is more than remaining quiet while another person speaks. It involves attention, patience, and a willingness to understand before responding.

People often prepare a reply while the other person is still talking. This can cause them to miss the actual concern. Asking a clarifying question or briefly summarizing what was heard can reduce misunderstanding.

Listening does not require agreeing with everything. It requires taking another person’s meaning seriously enough to understand it.

Lesson: The quality of a conversation often depends on the attention given before the reply.

CHAPTER 3 — WHEN WORDS ARE NECESSARY

Some situations require clear speech: setting boundaries, correcting misinformation, asking for help, acknowledging harm, or expressing an important need.

Silence in such moments may preserve temporary comfort while allowing confusion to grow. Thoughtful communication does not mean speaking constantly. It means recognizing when words are necessary and choosing them carefully.

Lesson: Speak when clarity, safety, honesty, or care requires it.

CHAPTER 4 — MOONLIGHT & UNFILTERED THOUGHT (LIVED EXPERIENCE)

In the stillness of moonlit nights—away from notifications, debates, and external expectations—silence strips away performance. Exploring philosophical thought experiments about consciousness and observation in complete quiet revealed how much of daily chatter is merely noise, and how clarity arrives only when you sit still long enough to hear your own unfiltered mind.

Lesson: Silence strips away noise and performance, forcing honest confrontation with one''s own thoughts and clarity of intent.

Reflection:
- Does quiet help you think, or help you avoid?
- When did careful listening change your understanding?
- What important conversation needs clarity rather than delay?

PRACTICE — THE PAUSE AND RESPONSE
Before responding to a difficult statement, pause. Identify what you heard, what you understood, and what you still need to ask. Then respond to the actual issue rather than an assumed one.

KEY TAKEAWAY: Silence can be a tool for attention. Wisdom lies in knowing when to keep it and when to replace it with honest words.',
  '["Silence","Presence","Clarity"]'::jsonb, '', true, false
),
(
  'gratitude', 12, 'gratitude', 'assets/books/gratitude.jpg',
  '["#D98A2B","#F4F2ED","#6E2535"]'::jsonb,
  'Golden Hour Tapes', 'CHAPTER 12 / GRATITUDE', '',
  1989, '1980s', 'Gratitude', 114,
  'Personal Archive — Volume on Warmth & Thankfulness.',
  'Gratitude is the practice of noticing value and acknowledging what contributes to life. It can deepen appreciation without requiring people to deny difficulty.',
  'Central idea: Gratitude is the practice of noticing value and acknowledging what contributes to life. It can deepen appreciation without requiring people to deny difficulty.

CHAPTER 1 — NOTICING WHAT SUPPORTS US

Many valuable parts of life become easy to overlook through familiarity. A useful tool, a skill learned over time, a safe place to rest, access to knowledge, or someone’s thoughtful effort may become part of the background.

Gratitude brings these contributions back into view. It is not a claim that everything is good. It is an effort to see the whole picture rather than allowing difficulty to occupy every part of attention.

Lesson: Appreciation begins with noticing.

CHAPTER 2 — GRATITUDE WITHOUT COMPARISON

Gratitude is sometimes presented as a competition: someone else has less, so a person should stop feeling disappointed. This approach can silence legitimate needs.

A healthier form of gratitude does not use another person’s hardship to invalidate one’s own. It allows two truths to coexist: something may be difficult, and something else may still be worth appreciating.

Lesson: Gratitude should widen perspective, not shame people for struggling.

CHAPTER 3 — TURNING APPRECIATION INTO ACTION

Gratitude becomes more meaningful when expressed through action. A person can acknowledge help, care for something they value, share knowledge, return kindness, or use an opportunity responsibly.

This does not mean every act of kindness creates a debt. Appreciation is not a ledger. It is a way of recognizing that life is supported by contributions beyond one’s own effort.

Lesson: Let appreciation become care, not obligation.

CHAPTER 4 — SHARED LABS, PRESENTATIONS & MILESTONES (LIVED EXPERIENCE)

Even the most independent builder relies on unseen scaffolding—teammates who stand beside you during physics lab demonstrations, peers who refine case studies late into the evening, and mentors who offer a single encouraging nod before a presentation. Looking back at each finished project, gratitude turns solo ambition into a shared story worth remembering.

Lesson: No meaningful project is built entirely alone; recognizing teammates, mentors, and small daily wins grounds ambition in gratitude.

Reflection:
- What ordinary support do you rarely notice?
- Can you appreciate something while still acknowledging what is difficult?
- How might you express appreciation through a small action?

PRACTICE — THE GOLDEN HOUR RECORD
Write three short notes:
1. Something you appreciate from the natural world or daily surroundings.
2. Something you learned or were able to do.
3. A contribution from another person or community.
If possible, express one appreciation directly and specifically.

KEY TAKEAWAY: Gratitude is clear-eyed appreciation. It notices what is valuable and encourages us to care for it.

============================================================
CLOSING NOTE — TWELVE WINDOWS, ONE HUMAN LIFE
============================================================

These twelve themes are not separate rooms with locked doors. They influence one another.

Happiness may require gratitude, but gratitude does not erase sorrow. Courage may help a person face uncertainty, while patience helps them remain steady afterward. Solitude can create room for wonder, and memory can give identity a sense of continuity. Forgiveness may require silence at first, followed by honest speech. Ambition can benefit from life lessons, while humility keeps ambition connected to reality.

The collection offers no formula for a perfect life. Its purpose is to encourage better questions:

- What am I feeling, and what might it be telling me?
- What do I know, and what am I assuming?
- Which parts of my behavior are shaped by my surroundings?
- What deserves my attention?
- What can I change, and what must I learn to meet with patience?
- How can I act with courage without becoming careless?
- What do I value, and how do I show it?

A thoughtful life is not one in which every answer is settled. It is one in which a person remains willing to observe, revise, learn, and act with care.

END OF MANUSCRIPT',
  '["Gratitude","Warmth","Archive"]'::jsonb, '', true, false
)
on conflict (id) do update set
  synopsis = excluded.synopsis,
  body = excluded.body,
  updated_at = now();

-- ============================================================================
-- User Dashboard, Preferences, Reading History, Bookmarks, Team & Storage
-- ============================================================================

alter table public.profiles
  add column if not exists avatar_url text not null default '',
  add column if not exists membership_status text not null default 'Active Member',
  add column if not exists preferences jsonb not null default '{"email_alerts":true,"in_app_alerts":true,"theme":"light"}'::jsonb;

-- Reading History table
create table if not exists public.reading_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  story_id text not null,
  story_title text not null,
  story_genre text not null default '',
  read_at timestamptz not null default now(),
  unique (user_id, story_id)
);

-- Saved Contents (Bookmarks for stories & audio)
create table if not exists public.saved_contents (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  item_type text not null check (item_type in ('story', 'audio')),
  item_id text not null,
  title text not null,
  subtitle text not null default '',
  saved_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);

-- Team Invitations table
create table if not exists public.team_invitations (
  id bigint generated always as identity primary key,
  email text not null,
  role text not null default 'reader' check (role in ('admin', 'reader')),
  permissions text not null default 'read_only',
  invited_by uuid references auth.users (id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked')),
  created_at timestamptz not null default now()
);

alter table public.reading_history enable row level security;
alter table public.saved_contents enable row level security;
alter table public.team_invitations enable row level security;

grant select, insert, update, delete on public.reading_history to authenticated;
grant select, insert, delete on public.saved_contents to authenticated;
grant select, insert, update, delete on public.team_invitations to authenticated;
grant usage, select on all sequences in schema public to authenticated;

drop policy if exists "Users manage own reading history" on public.reading_history;
create policy "Users manage own reading history"
  on public.reading_history for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own saved contents" on public.saved_contents;
create policy "Users manage own saved contents"
  on public.saved_contents for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Authenticated users can view team invitations" on public.team_invitations;
create policy "Authenticated users can view team invitations"
  on public.team_invitations for select
  to authenticated
  using (true);

drop policy if exists "Admins manage team invitations" on public.team_invitations;
create policy "Admins manage team invitations"
  on public.team_invitations for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Supabase Storage bucket for profile avatars (upsert requires SELECT + INSERT + UPDATE)
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set
  public = excluded.public;

drop policy if exists "Avatar images are readable by authenticated users" on storage.objects;
create policy "Avatar images are readable by authenticated users"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'avatars');

drop policy if exists "Users can upload own avatar" on storage.objects;
create policy "Users can upload own avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can update own avatar" on storage.objects;
create policy "Users can update own avatar"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
