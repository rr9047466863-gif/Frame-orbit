// Each question: [pair, side that "agree" supports, text]
const questions = [
  ["EI","E","I enjoy talking to new people at a function."],
  ["SN","S","I like clear steps when I learn something new."],
  ["TF","T","When a friend has a problem, I first think about how to fix it."],
  ["JP","J","I like to plan my day before it starts."],
  ["EI","I","After a busy day, I want some time alone."],
  ["SN","N","I often think about what could happen in the future."],
  ["TF","F","I think about people's feelings before I decide."],
  ["JP","P","I am happy to change my plans at the last minute."],
  ["EI","E","In a group project, I am usually one of the first to speak."],
  ["SN","S","I trust facts and past experience more than guesses."],
  ["TF","T","I give honest feedback, even if it is hard to hear."],
  ["JP","J","I finish my work well before the deadline."],
  ["EI","I","I like to think quietly before I share my idea."],
  ["SN","N","I enjoy thinking of new ways to do normal things."],
  ["TF","F","I feel upset when people around me are arguing."],
  ["JP","P","I often start my work close to the deadline."],
  ["EI","E","I feel more active when I spend time with friends."],
  ["SN","S","I notice small details, like changes in a room."],
  ["TF","T","I believe a fair rule should be the same for everyone."],
  ["JP","J","I keep my things in fixed places."]
];

const labels = ["Strongly disagree","Disagree","Neutral","Agree","Strongly agree"];
const names = {E:"Extraversion",I:"Introversion",S:"Sensing",N:"Intuition",T:"Thinking",F:"Feeling",J:"Judging",P:"Perceiving"};
const opposite = {E:"I",I:"E",S:"N",N:"S",T:"F",F:"T",J:"P",P:"J"};

// type: [name, description, strengths, challenges, careers]
const types = {
ISTJ:["The Organiser","You are careful, practical and dependable.","Responsible, detailed, steady","Sudden change, rigid habits","Accounting, software testing, administration"],
ISFJ:["The Supporter","You quietly look after people and details.","Loyal, patient, helpful","Saying no, hiding your needs","Nursing, teaching, customer support"],
INFJ:["The Guide","You look for meaning and want to help others grow.","Insightful, caring, focused","Perfectionism, tiredness from doing too much","Counselling, writing, UX research"],
INTJ:["The Strategist","You like long-term plans and smart systems.","Independent, logical, forward-thinking","Impatience, seeming distant","Software architecture, data science, research"],
ISTP:["The Problem Solver","You learn by doing and stay calm with problems.","Practical, flexible, calm","Long-term planning, sharing feelings","Engineering, networking, cybersecurity"],
ISFP:["The Creator","You are gentle, observant and creative.","Artistic, kind, adaptable","Conflict, planning ahead","Design, photography, healthcare"],
INFP:["The Dreamer","You are guided by your values and imagination.","Creative, sincere, open-minded","Taking criticism personally, delaying","Content writing, design, social work"],
INTP:["The Thinker","You love to understand how things work.","Curious, analytical, original","Finishing tasks, overthinking","Programming, AI/ML, research"],
ESTP:["The Doer","You are energetic and act quickly.","Bold, practical, persuasive","Impatience, risky choices","Sales, business, field engineering"],
ESFP:["The Entertainer","You bring energy and fun to people around you.","Friendly, lively, supportive","Routine work, long planning","Events, media, hospitality"],
ENFP:["The Explorer","You are full of ideas and enjoy people.","Enthusiastic, creative, warm","Losing focus, too many plans","Digital marketing, journalism, product design"],
ENTP:["The Inventor","You enjoy debate and new ideas.","Quick, inventive, confident","Arguing too much, boring details","Start-ups, product management, consulting"],
ESTJ:["The Manager","You like order and getting things done.","Organised, direct, reliable","Being strict, not listening","Management, operations, banking"],
ESFJ:["The Helper","You are friendly and keep groups together.","Caring, cooperative, organised","Needing approval, avoiding conflict","Human resources, teaching, healthcare"],
ENFJ:["The Mentor","You motivate people and bring out their best.","Encouraging, expressive, organised","Overcommitting, taking on others' stress","Training, public relations, team leading"],
ENTJ:["The Leader","You set goals and organise others to reach them.","Decisive, strategic, confident","Being blunt, impatience","Business strategy, project management, law"]
};

const $ = id => document.getElementById(id);
let answers = Array(questions.length).fill(null); // stores -2 to 2
let current = 0;

function show(id) {
  ["home","quiz","result"].forEach(s => $(s).hidden = s !== id);
  window.scrollTo(0, 0);
}

function showQuestion() {
  $("question").textContent = questions[current][2];
  $("counter").textContent = `Question ${current + 1} of ${questions.length}`;
  $("progress").value = answers.filter(a => a !== null).length;
  $("options").innerHTML = "";
  labels.forEach((label, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", answers[current] === i - 2);
    btn.onclick = () => {
      answers[current] = i - 2;
      [...$("options").children].forEach(b => b.setAttribute("aria-checked", b === btn));
      $("progress").value = answers.filter(a => a !== null).length;
      $("nextBtn").disabled = false;
    };
    $("options").appendChild(btn);
  });
  $("backBtn").disabled = current === 0;
  $("nextBtn").disabled = answers[current] === null;
  $("nextBtn").textContent = current === questions.length - 1 ? "See Result" : "Next";
}

function scorePair(pair) {
  const [first, second] = pair;
  let total = 0;   // positive = first letter, negative = second
  let leaning = 0; // number of answers on each side
  questions.forEach(([p, side], i) => {
    if (p !== pair) return;
    const value = side === first ? answers[i] : -answers[i];
    total += value;
    leaning += Math.sign(value);
  });
  let letter;
  if (total !== 0) letter = total > 0 ? first : second;
  else if (leaning !== 0) letter = leaning > 0 ? first : second;
  else letter = second; // I, N, F, P
  const percent = (total + 10) * 5; // share for the first letter
  return { first, second, total, percent, letter };
}

function showResult() {
  const results = ["EI","SN","TF","JP"].map(scorePair);
  const type = results.map(r => r.letter).join("");
  const [name, desc, strengths, challenges, careers] = types[type];
  $("type").textContent = type;
  $("typeName").textContent = name;
  $("desc").textContent = desc;
  $("strengths").textContent = strengths;
  $("challenges").textContent = challenges;
  $("careers").textContent = careers;
  $("scores").innerHTML = results.map(r => {
    const tie = r.total === 0 ? ` (tied score, ${r.letter} chosen by tie rule)` : "";
    return `<div class="score">
      <div><span>${names[r.first]} (${r.first}) ${r.percent}%</span>
      <span>${100 - r.percent}% ${names[opposite[r.first]]} (${r.second})</span></div>
      <div class="bar"><span style="width:${r.percent}%"></span></div>
      <small>Result: ${r.letter}${tie}</small>
    </div>`;
  }).join("");
  show("result");
  $("type").focus();
}

// Start continues where you left off if you went Home in the middle
$("startBtn").onclick = () => { show("quiz"); showQuestion(); };
$("homeBtn").onclick = () => {
  $("startBtn").textContent = answers.some(a => a !== null) ? "Continue Test" : "Start Test";
  show("home");
};
$("backBtn").onclick = () => {
  if (current > 0) { current--; showQuestion(); $("question").focus(); }
};
$("nextBtn").onclick = () => {
  if (answers[current] === null) return;
  if (current < questions.length - 1) { current++; showQuestion(); $("question").focus(); }
  else showResult();
};
$("reviewBtn").onclick = () => { current = 0; show("quiz"); showQuestion(); };
$("retakeBtn").onclick = () => {
  answers.fill(null);
  current = 0;
  show("quiz");
  showQuestion();
};
