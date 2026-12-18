-- Run this once in Supabase SQL Editor.
-- Public users can read the published mechanics. Only authorized competition admins can insert/update it.

create table if not exists public.competition_mechanics (
  id integer primary key check (id = 1),
  content text not null,
  updated_at timestamptz not null default now()
);

alter table public.competition_mechanics enable row level security;

grant select on public.competition_mechanics to anon, authenticated;
grant insert, update on public.competition_mechanics to authenticated;

drop policy if exists "Anyone can read competition mechanics" on public.competition_mechanics;
create policy "Anyone can read competition mechanics"
  on public.competition_mechanics for select
  to anon, authenticated
  using (true);

drop policy if exists "Competition admins can insert mechanics" on public.competition_mechanics;
create policy "Competition admins can insert mechanics"
  on public.competition_mechanics for insert
  to authenticated
  with check (public.is_competition_admin());

drop policy if exists "Competition admins can update mechanics" on public.competition_mechanics;
create policy "Competition admins can update mechanics"
  on public.competition_mechanics for update
  to authenticated
  using (public.is_competition_admin())
  with check (public.is_competition_admin());

insert into public.competition_mechanics (id, content)
values (1, $mechanics$
SUNDAY FUNDAY DANCE COMPETITION 2026
OFFICIAL MECHANICS AND GUIDELINES

PERFORMANCE DATE AND VENUE
December 27, 2026 – Ligao City Pavilion, Ligao City, Albay. All qualified groups must be ready at their designated call time. The official program and performance sequence will be announced by the organizers.

I. GENERAL MECHANICS AND ELIGIBILITY
1. Each group must consist of exactly ten (10) members.
2. Every participant must be at least seven (7) years old.
3. Each group must have at least two (2) members aged 7–12 years old. The remaining members may also be 7–12 years old or older. There is no upper age limit.
4. Each group may register in only one category.
5. Each group must designate one Group Leader as its official representative and contact person.
6. All registration information must be complete and accurate.
7. Parent/guardian permission must be secured for all participants below 18 years old.
8. Groups that have previously won or become champions in a Sunday Funday Dance Competition are not eligible.
9. Registration is subject to screening and confirmation by the organizers.
10. Changes to the registered roster require approval from the organizers.

II. HIP-HOP COMPETITION
1. Present an original or creatively arranged hip-hop dance routine.
2. The performance should primarily feature hip-hop styles, techniques, and movements.
3. Different hip-hop elements, formations, transitions, and creative choreography are allowed.
4. Music must be appropriate for a family-friendly public event.
5. Costumes and props are allowed if safe and appropriate. Dangerous stunts, unsafe lifts, and movements that may cause injury are prohibited.

JUDGING CRITERIA – HIP-HOP
• Choreography and Creativity – 30%
• Execution and Synchronization – 25%
• Musicality and Interpretation – 20%
• Stage Presence and Overall Impact – 15%
• Costume and Presentation – 10%
TOTAL: 100%

III. TIKTOK MASHUP DANCE COMPETITION
1. Prepare a creative dance mashup featuring popular TikTok dance trends, challenges, or viral choreography.
2. Combine multiple dance routines into one continuous presentation.
3. Smooth transitions between dance segments are encouraged.
4. Original choreography and creative interpretations are allowed.
5. Music, gestures, costumes, and choreography must be appropriate for a family-friendly public event.
6. Costumes and props are allowed if safe and appropriate.

JUDGING CRITERIA – TIKTOK MASHUP
• Creativity and Dance Mashup Concept – 30%
• Execution and Synchronization – 25%
• Music Selection and Transitions – 20%
• Stage Presence and Entertainment Value – 15%
• Costume and Presentation – 10%
TOTAL: 100%

IV. DANCESPORT COMPETITION
1. Each entry shall consist of exactly two (2) dancers forming a dance pair.
2. The pair shall present a coordinated dancesport routine demonstrating rhythm, technique, partnership, timing, and floor presentation.
3. Music, costumes, choreography, and movements must be appropriate for a family-friendly public event.
4. Costumes and footwear must be safe and suitable for the performance surface.
5. Dangerous lifts, unsafe stunts, or movements that may cause injury are not allowed.

JUDGING CRITERIA – DANCESPORT
• Technique, Posture, and Footwork – 30%
• Timing, Rhythm, and Musicality – 25%
• Partnering and Coordination – 20%
• Performance Quality and Floorcraft – 15%
• Costume and Presentation – 10%
TOTAL: 100%

V. DISQUALIFICATION AND PENALTIES
A group may be disqualified or penalized for false or misleading information, failure to meet the membership or age requirements, participation of ineligible members, inappropriate music/choreography/costumes, failure to follow official instructions, or misconduct and unsportsmanlike behavior.

V. FINAL PROVISIONS
The organizers reserve the right to verify eligibility, interpret and implement these mechanics, and issue additional event instructions. The decision of the Board of Judges shall be final, subject to the rules and procedures established by the organizers.
$mechanics$)
on conflict (id) do update
set content = excluded.content, updated_at = now();
