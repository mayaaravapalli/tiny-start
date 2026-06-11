import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Check,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from "lucide-react";

const TOTAL_SECONDS = 5 * 60;

const genericMoves = [
  "Open the thing and look at it for one minute.",
  "Do the easiest visible part, then stop if you want.",
  "Make a list of the next three tiny actions.",
  "Set up the space so future-you can begin faster.",
  "Work on it badly for five minutes. Badly is allowed.",
];

const taskMoveGroups = [
  {
    pattern: /\b(email|message|reply|text|inbox)\b/,
    moves: [
      "Write only the first sentence. You do not have to send it yet.",
      "Open the message and write three bullet points for your reply.",
      "Type a warm hello and one honest sentence. Leave the rest for later.",
    ],
  },
  {
    pattern: /\b(clean|cleaning|tidy|room|laundry|dishes|closet|declutter)\b/,
    moves: [
      "Put away five things. Five is a complete number.",
      "Clean one surface, not the whole room.",
      "Set a five-minute timer and only collect obvious trash.",
    ],
  },
  {
    pattern: /\b(write|writing|essay|report|blog|post|article|draft)\b/,
    moves: [
      "Write one intentionally rough sentence to break the blank page.",
      "Make a three-bullet outline with no complete sentences.",
      "Write the easiest paragraph first. Order is optional.",
    ],
  },
  {
    pattern: /\b(study|studying|learn|read|course|homework|exam)\b/,
    moves: [
      "Open to the right page and read one small section.",
      "Write down one question you want this study session to answer.",
      "Review one example, then explain it badly in your own words.",
    ],
  },
  {
    pattern: /\b(workout|exercise|gym|run|walk|yoga|stretch)\b/,
    moves: [
      "Put on the clothes or shoes. That is the whole first step.",
      "Do one stretch and decide what comes next afterward.",
      "Move for two minutes at an almost laughably easy pace.",
    ],
  },
  {
    pattern: /\b(code|coding|bug|program|app|apps|website|feature|deploy)\b/,
    moves: [
      "Open the relevant file and write one comment describing the next change.",
      "Reproduce the problem once and write down exactly what happened.",
      "Make the smallest version work, even if it is wonderfully ugly.",
    ],
  },
  {
    pattern: /\b(plan|planning|project|presentation|slides|meeting|organize)\b/,
    moves: [
      "Write the outcome you want in one plain sentence.",
      "List the next three actions without assigning dates.",
      "Create the empty document and add only the section headings.",
    ],
  },
  {
    pattern: /\b(bill|tax|budget|form|paperwork|admin|insurance)\b/,
    moves: [
      "Find the one document or login you need first.",
      "Open the form and complete only the easiest field.",
      "Write down what information is missing. Gathering it can be later.",
    ],
  },
  {
    pattern: /\b(call|appointment|doctor|dentist|book|schedule)\b/,
    moves: [
      "Find the phone number or booking page. You can stop there.",
      "Write one sentence explaining what you need before you call.",
      "Choose one possible date and time to ask for.",
    ],
  },
  {
    pattern: /\b(cook|cooking|dinner|lunch|meal|recipe|bake)\b/,
    moves: [
      "Put one ingredient and one pan on the counter.",
      "Choose the simplest acceptable meal, not the perfect one.",
      "Do only the first recipe instruction.",
    ],
  },
  {
    pattern: /\b(design|draw|paint|creative|music|song|video)\b/,
    moves: [
      "Make one deliberately bad version to give yourself something to react to.",
      "Collect three references that have the feeling you want.",
      "Create a blank canvas and add one shape, note, or sound.",
    ],
  },
] satisfies { moves: string[]; pattern: RegExp }[];

const getMovesForTask = (task: string) => {
  const normalized = task.toLowerCase();
  return (
    taskMoveGroups.find(({ pattern }) => pattern.test(normalized))?.moves ??
    genericMoves
  );
};

const getTinyMove = (task: string, previousMove = "") => {
  const moves = getMovesForTask(task);
  const availableMoves = moves.filter((move) => move !== previousMove);
  return availableMoves[Math.floor(Math.random() * availableMoves.length)];
};

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
};

function App() {
  const [task, setTask] = useState("Reply to that email");
  const [activeTask, setActiveTask] = useState("");
  const [tinyMove, setTinyMove] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const progress = useMemo(
    () => ((TOTAL_SECONDS - secondsLeft) / TOTAL_SECONDS) * 100,
    [secondsLeft],
  );

  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          window.clearInterval(interval);
          setIsRunning(false);
          setIsDone(true);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning]);

  const makeTiny = (event?: FormEvent) => {
    event?.preventDefault();
    const trimmedTask = task.trim();
    if (!trimmedTask) return;

    setActiveTask(trimmedTask);
    setTinyMove(getTinyMove(trimmedTask, tinyMove));
    setSecondsLeft(TOTAL_SECONDS);
    setIsRunning(false);
    setIsDone(false);
  };

  const resetTimer = () => {
    setSecondsLeft(TOTAL_SECONDS);
    setIsRunning(false);
    setIsDone(false);
  };

  const resetAll = () => {
    setTask("Reply to that email");
    setActiveTask("");
    setTinyMove("");
    resetTimer();
  };

  const tryAnotherMove = () => {
    setTinyMove(getTinyMove(activeTask, tinyMove));
  };

  return (
    <main className="app-shell">
      <section className="start-card" aria-label="Tiny start timer">
        <header className="app-header">
          <div className="title-lockup">
            <span className="spark-mark" aria-hidden="true">
              <Sparkles size={18} strokeWidth={2.4} />
            </span>
            <div>
              <p className="eyebrow">for getting unstuck</p>
              <h1>Tiny Start</h1>
            </div>
          </div>
          <button
            aria-label="Reset everything"
            className="icon-button"
            onClick={resetAll}
            title="Reset"
            type="button"
          >
            <RotateCcw size={17} strokeWidth={2.2} />
          </button>
        </header>

        <form className="task-form" onSubmit={makeTiny}>
          <label className="task-label" htmlFor="task">
            What are you avoiding?
          </label>
          <div className="task-input-wrap">
            <input
              autoComplete="off"
              id="task"
              maxLength={54}
              onChange={(event) => setTask(event.target.value)}
              placeholder="Reply to that email"
              spellCheck="false"
              value={task}
            />
            <span aria-hidden="true">{task.length}/54</span>
          </div>
          <button className="make-tiny-button" disabled={!task.trim()} type="submit">
            make it tiny
            <Sparkles size={17} strokeWidth={2.4} />
          </button>
        </form>

        <section
          aria-live="polite"
          className={`tiny-plan ${activeTask ? "has-plan" : ""}`}
        >
          {activeTask ? (
            <>
              <div className="plan-heading">
                <div>
                  <p className="section-label">your only job</p>
                  <h2>{tinyMove}</h2>
                </div>
                <button
                  aria-label="Try another tiny step"
                  className="refresh-button"
                  onClick={tryAnotherMove}
                  title="Try another tiny step"
                  type="button"
                >
                  <RefreshCw size={15} strokeWidth={2.3} />
                </button>
              </div>

              <div className={`timer-panel ${isDone ? "is-done" : ""}`}>
                <div
                  aria-label={`${formatTime(secondsLeft)} remaining`}
                  className="timer-ring"
                  style={{ "--progress": `${progress}%` } as React.CSSProperties}
                >
                  {isDone ? (
                    <Check aria-hidden="true" size={38} strokeWidth={2.4} />
                  ) : (
                    <span>{formatTime(secondsLeft)}</span>
                  )}
                </div>
                <div className="timer-copy">
                  <p className="section-label">
                    {isDone ? "tiny start complete" : activeTask}
                  </p>
                  <p>
                    {isDone
                      ? "You started. That was the whole point."
                      : "Five minutes. No finishing required."}
                  </p>
                </div>
                <div className="timer-actions">
                  <button
                    aria-label={isRunning ? "Pause timer" : "Start timer"}
                    className="play-button"
                    disabled={isDone}
                    onClick={() => setIsRunning((running) => !running)}
                    type="button"
                  >
                    {isRunning ? (
                      <Pause size={18} fill="currentColor" />
                    ) : (
                      <Play size={18} fill="currentColor" />
                    )}
                  </button>
                  <button
                    aria-label="Reset timer"
                    className="timer-reset"
                    onClick={resetTimer}
                    type="button"
                  >
                    <RotateCcw size={15} strokeWidth={2.4} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="section-label">tiny philosophy</p>
              <p className="empty-plan">
                You do not need to finish it. You only need to make starting
                smaller.
              </p>
            </>
          )}
        </section>

        <footer>
          <span>five minutes counts</span>
          <strong>promise</strong>
        </footer>
      </section>
    </main>
  );
}

export default App;
