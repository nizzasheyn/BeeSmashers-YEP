// Event content. Edit this file to change rules, schedule or game slots.
const EVENT = { name: "Not Your Typical Badminton Game", date: "2026-12-11" };

const GENERAL_RULES = [
  "Rally scoring: every rally scores a point. First to 11 wins.",
  "At 10-10 the next point wins (sudden death).",
  "Underhand serve unless a game says otherwise. The side that wins a rally serves next.",
  "Doubles boundaries unless a game says otherwise. A shuttle on the line is IN.",
  "Faults: out, into the net, touching the net, double hit, or hitting the ceiling/beams twice.",
  "Twist violations give the point to the other side. Referee's call is final.",
  "15-minute cap per game. If time runs out the higher score wins; a tie is one sudden-death point.",
  "Win = 3 standings points, loss = 1.",
  "Court shoes are required for everyone. No exceptions."
];

// round: 1-5 (5 = finale). court: A or B. slots: players needed per team.
const GAMES = [
  { id: "g1", n: 1, name: "Hit & Pose", round: 1, court: "A", slots: 3, min: 3, format: "3 v 3 (Court A)",
    twist: "After every hit, act out your sport. And the player who just returned cannot make the next return for their side.",
    rules: [
      "3 v 3 on the doubles court. Smashing is allowed. Games 1 and 2 are played at the same time, one on each court, and each is scored separately.",
      "Hot potato rule: the player who just returned (or served) cannot make the next return for their side. A teammate must. Example: A1 serves, B1 returns. A1 may NOT receive, but A2 or A3 may. Then B2 or B3 must return.",
      "One hit per return. The serve counts as the server's turn.",
      "Pose rule: every time you hit the shuttle (including serves), act out your sport right after, a clear mime of about 2 seconds. Basketball = dribble and shoot, swimming = freestyle stroke, boxing = jab-jab-hook, football = penalty kick, golf = full swing.",
      "No sports attire? Draw a sport card from the referee. That is your sport for the match.",
      "You may pose while the shuttle is in the air. Teammates keep playing.",
      "Faults (point to the other side): breaking the rotation, skipping or a lazy pose (referee and crowd decide), plus any normal fault.",
      "Players rotate one position clockwise after each point."
    ] },
  { id: "g2", n: 2, name: "Hit & Pose", round: 1, court: "B", slots: 3, min: 3, format: "3 v 3 (Court B)",
    twist: "After every hit, act out your sport. And the player who just returned cannot make the next return for their side.",
    rules: [
      "3 v 3 on the doubles court. Smashing is allowed. Games 1 and 2 are played at the same time, one on each court, and each is scored separately.",
      "Hot potato rule: the player who just returned (or served) cannot make the next return for their side. A teammate must. Example: A1 serves, B1 returns. A1 may NOT receive, but A2 or A3 may. Then B2 or B3 must return.",
      "One hit per return. The serve counts as the server's turn.",
      "Pose rule: every time you hit the shuttle (including serves), act out your sport right after, a clear mime of about 2 seconds. Basketball = dribble and shoot, swimming = freestyle stroke, boxing = jab-jab-hook, football = penalty kick, golf = full swing.",
      "No sports attire? Draw a sport card from the referee. That is your sport for the match.",
      "You may pose while the shuttle is in the air. Teammates keep playing.",
      "Faults (point to the other side): breaking the rotation, skipping or a lazy pose (referee and crowd decide), plus any normal fault.",
      "Players rotate one position clockwise after each point."
    ] },
  { id: "g3", n: 3, name: "Wrong Hand Friday", round: 2, court: "A", slots: 2, min: 2, format: "2 v 2",
    twist: "Everyone plays with their non-dominant hand, including serves.",
    rules: [
      "Racket stays in the non-dominant hand for the whole game.",
      "Switching hands mid-rally or a two-handed grip is a fault.",
      "Tell the referee your dominant hand before the game.",
      "Ambidextrous: use the hand you write with less. Referee decides."
    ] },
  { id: "g4", n: 4, name: "Midcourt Crisis", round: 2, court: "B", slots: 6, min: 3, format: "Whole team v whole team (6 each)",
    twist: "Midcourt returns only. No smashing and no drop shots. Hit once, then go to the back of your line.",
    rules: [
      "One player per side on court. The rest wait in a line behind the baseline.",
      "Legal landing area: singles side boundaries, from the FRONT service line to the DOUBLES BACK service line. Lines are in.",
      "A shot landing outside that area is a fault by the hitter.",
      "No smashes and no drop shots (anything landing in front of the front service line).",
      "After you hit, leave the court and join the back of your line. The next player steps in.",
      "Two players of the same side hitting in one exchange = fault."
    ] },
  { id: "g5", n: 5, name: "The Third Wheel", round: 3, court: "A", slots: 3, min: 3, format: "3 v 3 (linked trios)",
    twist: "Two outer players hold a racket in one hand and hold the middle player with the other. The middle player has no racket.",
    rules: [
      "Trio stands in a line: hitter, middle player, hitter.",
      "Only the two outer players hit. The middle player never hits or blocks.",
      "The link (hand to hand, or hand on wrist/forearm) must stay connected during a rally. A broken link = fault.",
      "The shuttle touching the middle player = fault.",
      "Max 2 hits per side per return. Smashing allowed.",
      "Uncomfortable? Swap out between rallies. Keep it light and respectful.",
      "Move in a controlled way. Let go if anyone loses balance."
    ] },
  { id: "g6", n: 6, name: "Sit Happens", round: 3, court: "B", slots: 4, min: 3, format: "4 v 4, seated on the floor",
    twist: "Stay on the floor. No standing or kneeling. Rolling is allowed.",
    rules: [
      "Singles width, half-length court. Net lowered if possible.",
      "Standing, kneeling, or pushing up onto feet/knees to hit is a fault.",
      "Rolling, scooting and dragging yourself are allowed.",
      "Any serve style is allowed, as long as the server is seated.",
      "Max 2 hits per team per return. A third touch is a fault.",
      "No pushing or tackling. Keep rackets low."
    ] },
  { id: "g7", n: 7, name: "Double Trouble", round: 4, court: "A", slots: 3, min: 3, format: "3 v 3",
    twist: "Two shuttles are in play at once. If either one goes dead, the rally ends.",
    rules: [
      "On 'GO!' both servers serve at the same time, one shuttle each.",
      "Any player may hit either shuttle. One hit per side per return; the same player cannot hit the same shuttle twice in a row.",
      "The rally ends the moment either shuttle goes dead. The side that failed to return it (or faulted) loses the point.",
      "Both shuttles landing on the same side = that side loses.",
      "Simultaneous dead shuttles on opposite sides, or a mid-air collision = let (replay).",
      "Smashing allowed."
    ] },
  { id: "g8", n: 8, name: "Long Live the King", round: 4, court: "B", slots: 7, min: 3, format: "Team relay, singles (7 each)",
    twist: "Winner stays, loser goes to the back of the line.",
    rules: [
      "One player per side on court, singles, full court. Others queue behind the baseline.",
      "The rally winner (the 'king') stays and scores 1 point for the team.",
      "The loser leaves and joins the back of their queue. The next player steps in within 30 seconds.",
      "The winner serves next.",
      "Crown bonus: 3 rally wins in a row = 2 points on the third win, then the king exits.",
      "First team to 11 or more wins."
    ] },
  { id: "g9", n: 9, name: "Shuttle Stampede", round: 5, court: "A + B", slots: 6, min: 4, format: "6 v 6, both courts side by side",
    twist: "Two courts side by side, two shuttles in play, and a shuttle can cross ANY net at any time.",
    rules: [
      "Two courts side by side. Each team holds one end of both courts and spreads its 6 players across its two half-courts however it likes.",
      "Two shuttles are in play at once. A shuttle may be hit over EITHER net, at any time. Players may hit any shuttle on their side.",
      "Each side may touch a shuttle at most 2 times before it crosses a net, and never twice in a row by the same player (no double touch). A double touch is a fault.",
      "A shuttle goes dead when it lands in bounds on a team's half-court, goes out, hits a net and drops, or a fault is called. The team it landed on (or whose player hit it out) concedes 1 point to the other team.",
      "The scoring team serves the dead shuttle straight back into play, underhand from its baseline, over either net. No waiting.",
      "The game runs for 10 minutes. The team with more points at the end wins. A tie is settled by the next shuttle to go dead.",
      "Safety: crowded courts. Call 'mine!', keep swings short and controlled, and stop at once on the referee's whistle."
    ] }
];

const SCHEDULE = [
  { id: "ci", name: "Check-in & warm-up", min: 20, note: "Collect balances, raffle tickets. Hand out sport cards to anyone without sports attire." },
  { id: "r1", name: "Round 1", min: 20, round: 1 },
  { id: "r2", name: "Round 2", min: 20, round: 2 },
  { id: "b1", name: "Break 1", min: 15, note: "Raffle draw #1. Best Attire runway and voting opens. Set up Court B for Sit Happens (mats, lowered net) before Round 3." },
  { id: "r3", name: "Round 3", min: 20, round: 3 },
  { id: "r4", name: "Round 4", min: 20, round: 4 },
  { id: "b2", name: "Break 2", min: 10, note: "Raffle draw #2. Best Attire voting closes." },
  { id: "fin", name: "Finale", min: 15, round: 5 },
  { id: "bf", name: "Buffer", min: 5, note: "Overruns, tie-break, count Best Attire votes." },
  { id: "aw", name: "Awards & final raffle", min: 20, note: "Winning team, Best Sports Attire, final raffle, photos." },
  { id: "cl", name: "Clear courts", min: 10, note: "Take down mats and tape. Restore the net." }
];
const START_MIN = 20 * 60; // 8:00 PM

const EXTRAS = [
  { title: "Best Sports Attire", items: [
    "Any sport that is NOT badminton (basketball, swim, football...). Optional but recommended.",
    "Won by fan favorite vote. One vote each, no voting for yourself.",
    "Court shoes are still required."
  ] },
  { title: "Raffle", items: [
    "Every player gets a raffle ticket at check-in.",
    "Draws: Break 1, Break 2, and the final draw at Awards.",
    "Winners must be present to claim. If absent, redraw."
  ] }
];

const ROSTER_SIZE = 10; // players per team
