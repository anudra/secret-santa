import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronRight,
  Copy,
  Gift,
  Heart,
  LayoutGrid,
  Link,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Mail,
  Menu,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  WandSparkles,
  X,
} from "lucide-react";
import { rpc, supabase } from "./lib/supabase";
import "./App.css";

const dateLabel = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const initials = (name) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function GiftArt({ small = false }) {
  return (
    <svg
      className={small ? "gift-art small" : "gift-art"}
      viewBox="0 0 540 410"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M92 342C50 283 64 176 122 112C182 48 335 35 428 109C510 174 504 293 445 348"
        fill="#F0DDD2"
      />
      <path
        d="M115 341C169 320 378 319 446 343"
        stroke="#E1C5B7"
        strokeWidth="2"
      />
      <g className="art-gift-back" transform="rotate(10 350 220)">
        <path d="M284 166H428V326H284z" fill="#7D8B68" />
        <path d="M273 160H438V187H273z" fill="#94A17D" />
        <path d="M343 162H367V326H343z" fill="#F5DDAC" />
        <path d="M273 173H438" stroke="#E8CCA1" strokeWidth="3" />
        <path
          d="M355 160C298 152 306 111 332 124C351 133 355 160 355 160ZM356 160C413 135 388 107 370 129C360 141 356 160 356 160Z"
          stroke="#F5DDAC"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <path
          d="M300 209l10 10m0-10-10 10m93 22 10 10m0-10-10 10m-91 46 10 10m0-10-10 10"
          stroke="#BAC3A4"
          strokeWidth="2"
        />
      </g>
      <g className="art-gift-front" transform="rotate(-8 223 280)">
        <path d="M120 239H309V347H120z" fill="#AD2E3D" />
        <path d="M110 220H319V252H110z" fill="#BD3D4B" />
        <path d="M195 221H224V348H195z" fill="#EEC0B5" />
        <path d="M111 237H319" stroke="#D16C74" strokeWidth="2" />
        <path
          d="M208 220C137 205 152 164 180 181C200 192 208 220 208 220ZM209 220C274 198 263 160 236 178C215 191 209 220 209 220Z"
          stroke="#EEC0B5"
          strokeWidth="12"
          strokeLinejoin="round"
        />
        <path
          d="M211 224C194 253 177 260 172 271M213 225C225 248 244 257 247 270"
          stroke="#EEC0B5"
          strokeWidth="9"
        />
        <circle cx="142" cy="278" r="3" fill="#D87980" />
        <circle cx="273" cy="286" r="3" fill="#D87980" />
        <circle cx="158" cy="325" r="3" fill="#D87980" />
        <circle cx="280" cy="327" r="3" fill="#D87980" />
      </g>
      <g transform="rotate(13 411 288)">
        <path d="M376 253L392 233H439V298H376V253Z" fill="#F7EACF" />
        <circle cx="399" cy="245" r="3" stroke="#8D4A3B" />
        <path d="M399 245C389 207 370 206 364 194" stroke="#8D4A3B" />
        <path
          d="M390 264H425M390 273H419M390 282H413"
          stroke="#A98768"
          strokeWidth="2"
        />
      </g>
      <path
        d="M134 130C127 104 107 96 98 99C94 116 111 133 134 130ZM133 131C132 104 144 89 158 89C164 109 154 126 133 131Z"
        fill="#6F805E"
      />
      <circle cx="130" cy="135" r="6" fill="#A82D3D" />
      <circle cx="141" cy="137" r="5" fill="#BE4D53" />
      <path
        d="M444 108V130M433 119H455M79 234V252M70 243H88M285 62V79M277 70H293M454 323V340M446 331H462"
        stroke="#AD7F43"
        strokeWidth="2"
      />
      <path
        d="m193 111 4 8 9 2-7 6 1 9-7-5-8 5 2-9-7-6 9-2 4-8Z"
        fill="#B5955E"
      />
      <path d="M95 299c-26-18-30-43-14-51 8 19 10 35 14 51Z" fill="#889371" />
      <path d="M94 300c4-26 20-40 30-34-4 17-17 30-30 34Z" fill="#A7AD88" />
      <path
        d="M339 355c28 4 51-1 67-10"
        stroke="#AD7F43"
        strokeWidth="2"
        strokeDasharray="3 5"
      />
    </svg>
  );
}

function Modal({ title, children, onClose, wide = false, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={`modal ${wide ? "wide" : ""} ${className}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-inner">
        <button
          className="icon-button modal-close"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>
        <h2 className="sr-only">{title}</h2>
        {children}
      </div>
    </dialog>
  );
}

function ErrorMessage({ children }) {
  return children ? (
    <div className="form-error" role="alert">
      {children}
    </div>
  ) : null;
}

function AuthForm({ onClose, onDone }) {
  const [signup, setSignup] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (!supabase) {
      setError(
        "Your workshop needs a Supabase connection first. Follow the setup steps in README, then restart Vite.",
      );
      return;
    }
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const credentials = {
        email: form.get("email").trim(),
        password: form.get("password"),
      };
      const result = signup
        ? await supabase.auth.signUp({
            ...credentials,
            options: {
              data: { name: form.get("name").trim() },
              emailRedirectTo: window.location.href.split("#")[0],
            },
          })
        : await supabase.auth.signInWithPassword(credentials);
      if (result.error) throw result.error;
      if (result.data.session) onDone();
      else
        setMessage(
          "Check your email to confirm your account, then come back and log in. If no email arrives, ask your organizer to check the Supabase SMTP settings.",
        );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={signup ? "Create your account" : "Welcome back"}
      onClose={onClose}
      wide
      className="auth-modal"
    >
      <div className="auth-art">
        <span className="eyebrow">YOU'RE ON THE NICE LIST</span>
        <h2>
          Good things
          <br />
          come wrapped.
        </h2>
        <GiftArt small />
        <p>
          A little secret. A thoughtful gift.
          <br />A team brought closer together.
        </p>
      </div>
      <div className="auth-form">
        <span className="section-kicker">LET THE MERRY BEGIN</span>
        <h2>{signup ? "Make yourself at home." : "Hello again, Santa."}</h2>
        <p>
          {signup
            ? "Your next favorite team tradition starts here."
            : "Your little holiday secret is safe with us."}
        </p>
        <form onSubmit={submit}>
          {signup && (
            <label>
              Your name
              <input
                name="name"
                autoComplete="name"
                placeholder="How should we call you?"
                required
                maxLength={60}
              />
            </label>
          )}
          <label>
            Work email
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@company.com"
              required
              maxLength={254}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete={signup ? "new-password" : "current-password"}
              placeholder="At least 8 characters"
              required
              minLength={signup ? 8 : 1}
              maxLength={128}
            />
          </label>
          <ErrorMessage>{error}</ErrorMessage>
          {message && (
            <div className="form-success" role="status">
              {message}
            </div>
          )}
          <button className="button primary full" disabled={busy}>
            {busy ? (
              <LoaderCircle className="spin" size={18} />
            ) : (
              <>
                {signup ? "Create my account" : "Log in"}
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
        <p className="auth-switch">
          {signup ? "Already part of the magic?" : "New to the nice list?"}{" "}
          <button
            onClick={() => {
              setSignup(!signup);
              setError("");
              setMessage("");
            }}
          >
            {signup ? "Log in" : "Sign up"}
          </button>
        </p>
        <div className="security-note">
          <LockKeyhole size={13} /> Your password and your pick stay private.
        </div>
      </div>
    </Modal>
  );
}

function CreateForm({ onClose, onCreated, user }) {
  const [players, setPlayers] = useState([
    { name: "", email: "" },
    { name: "", email: "" },
  ]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  function updatePlayer(index, field, value) {
    setPlayers((previous) =>
      previous.map((player, i) =>
        i === index ? { ...player, [field]: value } : player,
      ),
    );
  }
  async function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const game = await rpc("create_exchange", {
        p_title: data.get("title").trim(),
        p_budget: data.get("budget").trim(),
        p_date: data.get("date"),
        p_note: data.get("note").trim(),
        p_players: players,
      });
      onCreated(game);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title="Create an exchange" onClose={onClose} wide>
      <div className="form-heading">
        <span className="section-kicker">A NEW LITTLE TRADITION</span>
        <h2>Gather your good people.</h2>
        <p>You bring the team. We'll take care of the mystery.</p>
      </div>
      <form className="create-form" onSubmit={submit}>
        <label>
          Give your exchange a name
          <input
            name="title"
            placeholder="The office merry-makers"
            maxLength={80}
            required
            autoFocus
          />
        </label>
        <div className="form-row">
          <label>
            Gift budget
            <input
              name="budget"
              placeholder="e.g. ₹1,000 or $25"
              required
              maxLength={40}
            />
          </label>
          <label>
            Gift exchange date
            <input
              name="date"
              type="date"
              min={new Date().toLocaleDateString("en-CA")}
              required
            />
          </label>
        </div>
        <label>
          A note for your team <span className="optional">(optional)</span>
          <textarea
            name="note"
            placeholder="Handmade, heartfelt, or hilariously on-brand. Make it thoughtful!"
            maxLength={1000}
            rows={2}
          />
        </label>
        <div className="guest-heading">
          <h3>The nice list</h3>
          <span>{players.length + 1} people, including you</span>
        </div>
        <div className="self-player">
          <span className="avatar">
            {initials(user.user_metadata?.name || user.email)}
          </span>
          <div>
            <strong>
              {user.user_metadata?.name || "You"}{" "}
              <span className="optional">(you, the organizer)</span>
            </strong>
            <small>{user.email}</small>
          </div>
          <Check size={18} />
        </div>
        <div className="player-inputs">
          {players.map((player, index) => (
            <div className="player-input-row" key={index}>
              <input
                aria-label={`Teammate ${index + 1} name`}
                placeholder="Teammate's name"
                value={player.name}
                required
                maxLength={60}
                onChange={(e) => updatePlayer(index, "name", e.target.value)}
              />
              <input
                aria-label={`Teammate ${index + 1} email`}
                type="email"
                placeholder="their@company.com"
                value={player.email}
                required
                maxLength={254}
                onChange={(e) => updatePlayer(index, "email", e.target.value)}
              />
              <button
                type="button"
                className="icon-button"
                disabled={players.length <= 2}
                aria-label={`Remove teammate ${index + 1}`}
                onClick={() =>
                  setPlayers(players.filter((_, i) => i !== index))
                }
              >
                <X size={17} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="text-button"
          disabled={players.length >= 99}
          onClick={() => setPlayers([...players, { name: "", email: "" }])}
        >
          <Plus size={16} /> Add another teammate
        </button>
        <ErrorMessage>{error}</ErrorMessage>
        <div className="form-footer">
          <span>
            <Link size={15} /> Share one link in your group chat.
          </span>
          <button className="button primary" disabled={busy}>
            {busy ? (
              <LoaderCircle className="spin" size={18} />
            ) : (
              <>
                Create exchange <ArrowRight size={17} />
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function GamePanel({ initialGame, onClose, onUpdate }) {
  const [game, setGame] = useState(initialGame);
  const [wishlist, setWishlist] = useState(initialGame.wishlist);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [revealing, setRevealing] = useState(false);
  const [confirmStart, setConfirmStart] = useState(false);
  const revealTimer = useRef(null);
  useEffect(() => () => clearTimeout(revealTimer.current), []);
  const joined = game.players.filter((p) => p.joined).length;
  const ready = joined === game.players.length;
  async function action(name, args = {}) {
    setBusy(name);
    setError("");
    setMessage("");
    try {
      const updated = await rpc(name, { p_id: game.id, ...args });
      if (name === "reveal_recipient") {
        onUpdate(updated);
        setRevealing(true);
        revealTimer.current = setTimeout(() => {
          setGame(updated);
          setRevealing(false);
          setBusy("");
        }, 1600);
      } else {
        setGame(updated);
        onUpdate(updated);
        setBusy("");
        if (name === "save_wishlist")
          setMessage("Your wishlist is saved. Only your Santa can see it.");
      }
    } catch (err) {
      setError(err.message);
      setBusy("");
    }
  }
  async function copyInvite() {
    setError("");
    setMessage("");
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}${window.location.pathname}?invite=${game.invite}`,
      );
      setMessage("Invitation copied! Drop it in your team chat.");
    } catch {
      setError(
        "Clipboard access was blocked. Select and copy the invitation link below instead.",
      );
    }
  }
  return (
    <Modal title={game.title} onClose={onClose} wide>
      <div className="form-heading game-heading">
        <span className="section-kicker">
          {game.organizer
            ? "YOUR LITTLE GATHERING"
            : "YOU’RE PART OF THE MAGIC"}
        </span>
        <h2>{game.title}</h2>
        <div className="game-meta">
          <span>
            <CalendarDays size={15} /> {dateLabel(game.date)}
          </span>
          <span>
            <Gift size={15} /> {game.budget}
          </span>
        </div>
      </div>
      {game.note && <p className="organizer-note">“{game.note}”</p>}
      <div className="game-columns">
        <div>
          <div
            className={`reveal-card ${revealing ? "opening" : ""} ${game.revealed ? "opened" : ""}`}
          >
            <span className="section-kicker">
              {game.revealed ? "YOUR SECRET MISSION" : "FOR YOUR EYES ONLY"}
            </span>
            {game.revealed ? (
              <>
                <div className="recipient-avatar">
                  {initials(game.recipient.name)}
                </div>
                <p>You're making Christmas special for</p>
                <h2>{game.recipient.name}</h2>
                <span className="recipient-email">{game.recipient.email}</span>
                <div className="recipient-wishes">
                  <Heart size={16} />
                  <p>
                    {game.recipient.wishlist ||
                      "No wishlist yet. A thoughtful surprise is always a good idea."}
                  </p>
                </div>
                <span className="little-secret">
                  <LockKeyhole size={12} /> Keep it between us, Santa.
                </span>
              </>
            ) : (
              <>
                <div className="envelope">
                  <div className="envelope-flap" />
                  <Heart
                    className="envelope-seal"
                    size={24}
                    fill="currentColor"
                  />
                </div>
                <h3>
                  {revealing
                    ? "A little magic is happening…"
                    : game.started
                      ? "Someone has your name on it."
                      : "A little suspense is good."}
                </h3>
                <p>
                  {game.started
                    ? "Your person is picked. Ready for the big reveal?"
                    : "Once everyone joins, your organizer can open the draw."}
                </p>
                <button
                  className="button primary"
                  disabled={!game.started || Boolean(busy)}
                  onClick={() => action("reveal_recipient")}
                >
                  {revealing ? (
                    <LoaderCircle size={17} className="spin" />
                  ) : (
                    <>
                      <Sparkles size={16} /> Reveal my person
                    </>
                  )}
                </button>
                <span className="little-secret">
                  <ShieldCheck size={13} /> One person. One pick. Yours to keep.
                </span>
              </>
            )}
          </div>
          <form
            className="wishlist-form"
            onSubmit={(event) => {
              event.preventDefault();
              action("save_wishlist", { p_wishlist: wishlist });
            }}
          >
            <label>
              <Heart size={16} /> A few things you love
              <textarea
                value={wishlist}
                onChange={(e) => setWishlist(e.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Coffee, cozy socks, books… give your Santa a little nudge."
              />
            </label>
            <button className="text-button" disabled={Boolean(busy)}>
              Save my wishlist <ArrowRight size={14} />
            </button>
          </form>
        </div>
        <div className="guest-list">
          <div className="guest-heading">
            <h3>The nice list</h3>
            <button
              className="icon-button"
              title="Refresh guest list"
              aria-label="Refresh guest list"
              disabled={Boolean(busy)}
              onClick={() => action("exchange_details")}
            >
              <RefreshCw size={15} />
            </button>
          </div>
          <p className="muted small-text">
            {joined} of {game.players.length} have joined the fun
          </p>
          <div className="progress-track">
            <span
              style={{ width: `${(joined / game.players.length) * 100}%` }}
            />
          </div>
          <div className="guest-scroll">
            {game.players.map((p, index) => (
              <div className="guest" key={p.id}>
                <span className={`avatar color-${index % 4}`}>
                  {initials(p.name)}
                </span>
                <div>
                  <strong>
                    {p.name}
                    {p.me ? " (you)" : ""}
                  </strong>
                  <small>
                    {p.revealed
                      ? "Name drawn. Secret kept."
                      : p.joined
                        ? "Ready for the magic"
                        : "Invitation waiting"}
                  </small>
                </div>
                {p.joined ? (
                  <CheckCheck size={16} className="green-icon" />
                ) : (
                  <Mail size={15} className="muted" />
                )}
              </div>
            ))}
          </div>
          {game.organizer && (
            <div className="organizer-controls">
              {!game.started && (
                <>
                  <button
                    className="button secondary full"
                    onClick={copyInvite}
                  >
                    <Copy size={15} /> Copy invitation link
                  </button>
                  <input
                    className="invite-copy"
                    readOnly
                    aria-label="Invitation link"
                    value={`${window.location.origin}${window.location.pathname}?invite=${game.invite}`}
                    onFocus={(event) => event.target.select()}
                  />
                </>
              )}
              {!game.started ? (
                confirmStart ? (
                  <div className="confirm-box">
                    <p>
                      This permanently locks the guest list and assigns
                      everyone. Ready?
                    </p>
                    <button
                      className="button primary full"
                      disabled={Boolean(busy)}
                      onClick={() => action("start_exchange")}
                    >
                      <LockKeyhole size={15} /> Yes, lock & start
                    </button>
                    <button
                      className="text-button"
                      onClick={() => setConfirmStart(false)}
                    >
                      Not just yet
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      className="button primary full"
                      disabled={!ready || Boolean(busy)}
                      onClick={() => setConfirmStart(true)}
                    >
                      <WandSparkles size={16} /> Let the drawing begin
                    </button>
                    <small className="center-note">
                      {ready
                        ? "Everyone is here. Time to make some magic."
                        : "Waiting for everyone to join before locking the draw."}
                    </small>
                  </>
                )
              ) : (
                <div className="locked-note">
                  <ShieldCheck size={16} /> Draw locked. No repeats, no
                  reshuffles.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      {message && (
        <div className="form-success" role="status">
          {message}
        </div>
      )}
    </Modal>
  );
}

function Invitation({ token, user, onLogin, onClose, onJoined }) {
  const [invitation, setInvitation] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    rpc("invitation_details", { p_token: token })
      .then((data) => {
        if (active) setInvitation(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [token]);
  async function join() {
    setBusy(true);
    setError("");
    try {
      onJoined(await rpc("join_exchange", { p_token: token }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title="You're invited" onClose={onClose}>
      <div className="invitation-panel">
        <span className="large-icon">
          <Mail size={30} />
        </span>
        <span className="section-kicker">SOMETHING MERRY IS WAITING</span>
        <h2>You're on the nice list.</h2>
        {invitation ? (
          <>
            <p>
              You've been invited to <strong>{invitation.title}</strong>.
            </p>
            <div className="invitation-meta">
              <span>
                <CalendarDays size={16} /> {dateLabel(invitation.date)}
              </span>
              <span>
                <Gift size={16} /> {invitation.budget}
              </span>
            </div>
            <p className="small-text muted">
              Join using the same email your organizer invited.
            </p>
            <button
              className="button primary full"
              disabled={busy}
              onClick={user ? join : onLogin}
            >
              {busy ? (
                <LoaderCircle className="spin" size={18} />
              ) : (
                <>
                  {user ? "Join the exchange" : "Log in or sign up to join"}{" "}
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </>
        ) : (
          !error && <LoaderCircle className="spin" />
        )}
        <ErrorMessage>{error}</ErrorMessage>
      </div>
    </Modal>
  );
}

function Preview({ onClose, onCreate }) {
  const [opened, setOpened] = useState(false);
  return (
    <Modal title="Try the magic" onClose={onClose}>
      <div className={`preview-panel ${opened ? "confetti" : ""}`}>
        <span className="pill">JUST A LITTLE PREVIEW</span>
        <div className="preview-gift">
          <Gift size={65} strokeWidth={1} />
        </div>
        <h2>
          {opened ? "Meet your merry mission." : "The best part? The reveal."}
        </h2>
        <p>
          {opened
            ? "In a real exchange, your teammate’s name and wishlist appear right here. Only you can see your person."
            : "No awkward paper slips. No picking your own name. Just a little moment of holiday magic."}
        </p>
        {opened ? (
          <>
            <div className="example-recipient">
              <span className="avatar">JL</span>
              <div>
                <strong>Jamie, your future gift recipient</strong>
                <small>“Books, matcha & all things cozy.”</small>
              </div>
            </div>
            <button className="button primary full" onClick={onCreate}>
              Make it real <ArrowRight size={17} />
            </button>
          </>
        ) : (
          <button
            className="button primary full"
            onClick={() => setOpened(true)}
          >
            <Sparkles size={17} /> Unwrap a little preview
          </button>
        )}
        <span className="center-note">
          Illustration only. No account or real assignment created.
        </span>
      </div>
    </Modal>
  );
}

function App() {
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(Boolean(supabase));
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [selectedGame, setSelectedGame] = useState(null);
  const [tab, setTab] = useState("overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [inviteToken, setInviteToken] = useState(
    () => new URLSearchParams(window.location.search).get("invite") || "",
  );
  const [joinLink, setJoinLink] = useState("");
  const [joinError, setJoinError] = useState("");
  const [afterAuth, setAfterAuth] = useState("create");
  const user = session?.user;
  const userId = user?.id;
  const name = user?.user_metadata?.name || user?.email?.split("@")[0];
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data, error: authError }) => {
      if (!active) return;
      if (authError) setError(authError.message);
      setSession(data.session);
      setBooting(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) setGames([]);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);
  const loadGames = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      setGames(await rpc("exchange_list"));
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);
  useEffect(() => {
    if (!userId) return;
    const timeout = setTimeout(loadGames, 0);
    const interval = setInterval(loadGames, 20_000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [loadGames, userId]);
  function create() {
    if (user) setModal("create");
    else {
      setAfterAuth("create");
      setModal("auth");
    }
  }
  function updateGame(game) {
    setGames((previous) => [game, ...previous.filter((g) => g.id !== game.id)]);
  }
  function openGame(game) {
    setSelectedGame(game);
    setModal("game");
  }
  function joined(game) {
    updateGame(game);
    setInviteToken("");
    window.history.replaceState({}, "", window.location.pathname);
    openGame(game);
  }
  function closeInvite() {
    setInviteToken("");
    window.history.replaceState({}, "", window.location.pathname);
  }
  function parseInvite(event) {
    event.preventDefault();
    setJoinError("");
    try {
      const url = new URL(joinLink.trim());
      const value = url.searchParams.get("invite");
      if (!value || !/^[a-f0-9]{64}$/.test(value))
        throw new Error(
          "Paste a complete Dear Santa invitation link from your organizer.",
        );
      setInviteToken(value);
      setModal(null);
      window.history.replaceState({}, "", `?invite=${value}`);
    } catch (err) {
      setJoinError(
        err instanceof TypeError
          ? "That does not look like a valid invitation URL."
          : err.message,
      );
    }
  }
  async function logout() {
    const { error: logoutError } = await supabase.auth.signOut();
    if (logoutError) setError(logoutError.message);
    else {
      setGames([]);
      setTab("overview");
      setModal(null);
    }
  }
  const activeGames = games.filter((g) => !g.revealed).length;
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "mobile-open" : ""}`}>
        <a href="./" className="brand" aria-label="Dear Santa home">
          <span className="brand-mark">
            <Gift size={25} strokeWidth={1.5} />
          </span>
          <span>
            dear santa<span className="brand-period">.</span>
            <small>A LITTLE JOY, SECRETLY DELIVERED</small>
          </span>
        </a>
        <div className="workspace-label">
          YOUR HOLIDAY CORNER <span>✦</span>
        </div>
        <nav aria-label="Main navigation">
          <button
            className={tab === "overview" ? "nav-item active" : "nav-item"}
            onClick={() => {
              setTab("overview");
              setMobileMenu(false);
            }}
          >
            <LayoutGrid size={18} /> Overview <span className="nav-dot" />
          </button>
          <button
            className={tab === "exchanges" ? "nav-item active" : "nav-item"}
            onClick={() => {
              setTab("exchanges");
              setMobileMenu(false);
            }}
          >
            <Gift size={18} /> My exchanges{" "}
            {games.length > 0 && (
              <span className="nav-count">{games.length}</span>
            )}
          </button>
          <button
            className="nav-item"
            onClick={() => {
              setModal("how");
              setMobileMenu(false);
            }}
          >
            <WandSparkles size={18} /> How it works{" "}
            <span className="nav-new">THE MAGIC</span>
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <Sparkles size={21} />
            <p>
              A little thought.
              <br />
              <em>A lot of joy.</em>
            </p>
            <span>
              It's not about what's in the box.
              <br />
              It's about who's behind it.
            </span>
            <div className="note-doodle">
              with love, santa <Heart size={12} />
            </div>
          </div>
          <div className="sidebar-account">
            {user ? (
              <>
                <span className="avatar">{initials(name)}</span>
                <div>
                  <strong>{name}</strong>
                  <small>Certified joy-spreader</small>
                </div>
                <button
                  className="icon-button"
                  onClick={logout}
                  aria-label="Log out"
                >
                  <LogOut size={17} />
                </button>
              </>
            ) : (
              <>
                <span className="guest-avatar">
                  <Heart size={19} />
                </span>
                <div>
                  <strong>Your seat is waiting</strong>
                  <button
                    className="login-link"
                    onClick={() => {
                      setAfterAuth("home");
                      setModal("auth");
                    }}
                  >
                    Join the nice list <ArrowRight size={12} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </aside>
      {mobileMenu && (
        <button
          className="menu-backdrop"
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-toggle"
              aria-label="Open menu"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={21} />
            </button>
            <span>Your workspace</span>
            <ChevronRight size={13} />
            <strong>{tab === "overview" ? "Overview" : "My exchanges"}</strong>
          </div>
          <div className="topbar-right">
            <span className="holiday-tag">
              <span /> A season for giving
            </span>
            <button className="top-join" onClick={() => setModal("join")}>
              <Link size={15} /> Join an exchange <ArrowRight size={14} />
            </button>
            {!user && (
              <button
                className="top-login"
                disabled={booting}
                onClick={() => {
                  setAfterAuth("home");
                  setModal("auth");
                }}
              >
                {booting ? "Loading…" : "Log in"}
              </button>
            )}
            {user && (
              <span className="avatar top-avatar">{initials(name)}</span>
            )}
          </div>
        </header>
        <main>
          {error && (
            <div className="global-error" role="alert">
              {error}
              <button className="text-button" onClick={loadGames}>
                Try again
              </button>
            </div>
          )}
          {tab === "overview" ? (
            <>
              <section className="hero-section">
                <div className="hero-copy">
                  <span className="hero-eyebrow">
                    <span className="tiny-spark">✦</span> GOOD PEOPLE. GREAT
                    GIFTS. LITTLE SECRETS.
                  </span>
                  <h1>
                    A little mystery.
                    <br />A lot of <em>merry.</em>
                    <svg
                      className="heading-underline"
                      viewBox="0 0 200 16"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 9C54 0 129 1 195 7M34 14C85 6 140 7 172 11"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </h1>
                  <p>
                    Your team's favorite holiday tradition, minus the planning.
                    <br className="desktop-break" /> Gather your people. Draw a
                    name. Make someone's day.
                  </p>
                  <div className="hero-actions">
                    <button className="button primary" onClick={create}>
                      <Plus size={18} /> Create an exchange{" "}
                      <ArrowRight size={17} />
                    </button>
                    <button
                      className="text-button hero-how"
                      onClick={() => setModal("how")}
                    >
                      How the magic works <ArrowDown size={15} />
                    </button>
                  </div>
                  <div className="hero-proof">
                    <div className="avatar-stack">
                      <span>J</span>
                      <span>A</span>
                      <span>M</span>
                      <span>S</span>
                    </div>
                    <p>
                      Made for teams.
                      <br />
                      <strong>And the people who make them special.</strong>
                    </p>
                    <svg
                      className="proof-arrow"
                      width="48"
                      height="33"
                      viewBox="0 0 48 33"
                      aria-hidden="true"
                    >
                      <path
                        d="M43 3C43 26 19 30 3 19m0 0 3 9M3 19l10-1"
                        stroke="currentColor"
                        fill="none"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>
                </div>
                <div className="hero-illustration">
                  <div className="art-caption">
                    a little something,
                    <br />
                    <span>just for you</span>
                    <Heart size={18} />
                  </div>
                  <GiftArt />
                  <div className="illustration-seal">
                    <span>THOUGHTFULLY</span>
                    <Heart size={18} fill="currentColor" />
                    <span>SECRETLY YOURS</span>
                  </div>
                </div>
              </section>
              <div className="promise-strip">
                <span>
                  <ShieldCheck size={17} /> All the surprise. None of the
                  slip-ups.
                </span>
                <span>
                  <Check size={15} /> No picking yourself
                </span>
                <span>
                  <Check size={15} /> No duplicate names
                </span>
                <span>
                  <Check size={15} /> 100% secret, always
                </span>
                <Sparkles size={18} />
              </div>
              <section className="exchanges-section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">
                      {user
                        ? `THE MERRY STARTS HERE, ${name.toUpperCase()}`
                        : "A LITTLE LESS ADMIN. A LITTLE MORE JOY."}
                    </span>
                    <h2>
                      {user && games.length
                        ? "Your merry little gatherings"
                        : "Make room for a little magic"}
                    </h2>
                  </div>
                  {user && games.length > 0 ? (
                    <button
                      className="text-button"
                      onClick={() => setTab("exchanges")}
                    >
                      All exchanges <ArrowRight size={16} />
                    </button>
                  ) : (
                    <span className="handwritten">
                      good vibes, gift-wrapped <Sparkles size={16} />
                    </span>
                  )}
                </div>
                {user && games.length > 0 ? (
                  <div className="exchange-grid">
                    {games.slice(0, 3).map((g, i) => (
                      <ExchangeCard
                        key={g.id}
                        game={g}
                        index={i}
                        onClick={() => openGame(g)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="starter-grid">
                    <button
                      className="starter-card create-card"
                      onClick={create}
                    >
                      <div className="card-icon">
                        <Gift size={27} strokeWidth={1.4} />
                      </div>
                      <span className="card-tag">BE THE JOY-SPREADER</span>
                      <h3>Start something merry.</h3>
                      <p>
                        Bring your team together for a gift exchange
                        <br className="desktop-break" /> with a little mystery
                        and a lot of heart.
                      </p>
                      <span className="card-link">
                        Create an exchange <ArrowUpRightIcon />
                      </span>
                      <span className="card-corner-art">✳</span>
                    </button>
                    <button
                      className="starter-card join-card"
                      onClick={() => setModal("join")}
                    >
                      <div className="card-icon">
                        <Mail size={27} strokeWidth={1.4} />
                      </div>
                      <span className="card-tag">GOT A LITTLE INVITATION?</span>
                      <h3>You're on the list.</h3>
                      <p>
                        Your people are waiting. Grab your invite
                        <br className="desktop-break" /> link and step into the
                        holiday spirit.
                      </p>
                      <span className="card-link">
                        Join an exchange <ArrowUpRightIcon />
                      </span>
                      <span className="card-envelope" aria-hidden="true">
                        <Heart size={17} fill="currentColor" />
                      </span>
                    </button>
                    <button
                      className="starter-card preview-card"
                      onClick={() => setModal("preview")}
                    >
                      <div className="card-icon">
                        <Sparkles size={27} strokeWidth={1.4} />
                      </div>
                      <span className="card-tag">
                        A SNEAK PEEK, NOT A SPOILER
                      </span>
                      <h3>Meet the magic.</h3>
                      <p>
                        A name, a secret, a smile. Get a feel for
                        <br className="desktop-break" /> the moment that makes
                        it all worth it.
                      </p>
                      <span className="card-link">
                        Try a little preview <ArrowUpRightIcon />
                      </span>
                      <span className="card-corner-star" aria-hidden="true">
                        ✧
                      </span>
                    </button>
                  </div>
                )}
              </section>
              <section className="bottom-note">
                <div className="bottom-note-icon">
                  <Heart size={21} strokeWidth={1.4} />
                </div>
                <div>
                  <strong>The best gifts aren't always the biggest.</strong>
                  <p>
                    A thoughtful little something can make someone's whole
                    season.
                  </p>
                </div>
                <span className="handwritten">
                  make it personal. make it merry.
                </span>
              </section>
            </>
          ) : (
            <section className="all-exchanges">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">
                    YOUR HOLIDAY SOCIAL CALENDAR
                  </span>
                  <h1>
                    My exchanges<span className="red-period">.</span>
                  </h1>
                  <p className="muted">
                    {games.length
                      ? `${games.length} gatherings · ${activeGames} with a little mystery left`
                      : "Good company. Thoughtful gifts. A little secret to keep."}
                  </p>
                </div>
                <button className="button primary" onClick={create}>
                  <Plus size={17} /> New exchange
                </button>
              </div>
              {loading && !games.length ? (
                <div className="empty-state">
                  <LoaderCircle className="spin" />
                </div>
              ) : games.length ? (
                <div className="exchange-grid">
                  {games.map((g, i) => (
                    <ExchangeCard
                      key={g.id}
                      game={g}
                      index={i}
                      onClick={() => openGame(g)}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <Gift size={46} strokeWidth={1} />
                  <h2>Your next tradition starts here.</h2>
                  <p>
                    Create your first exchange or join your team's invitation.
                  </p>
                  <div className="hero-actions">
                    <button className="button primary" onClick={create}>
                      Create an exchange <Plus size={16} />
                    </button>
                    <button
                      className="button secondary"
                      onClick={() => setModal("join")}
                    >
                      I have an invite <Link size={16} />
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}
          <footer>
            <span className="footer-brand">dear santa.</span>
            <span>Less planning. More thoughtful giving.</span>
            <span>
              Made with a little holiday spirit <Heart size={12} />
            </span>
          </footer>
        </main>
      </div>
      {modal === "auth" && (
        <AuthForm
          onClose={() => setModal(null)}
          onDone={() => setModal(afterAuth === "create" ? "create" : null)}
        />
      )}
      {modal === "create" && user && (
        <CreateForm
          user={user}
          onClose={() => setModal(null)}
          onCreated={(game) => {
            updateGame(game);
            openGame(game);
          }}
        />
      )}
      {modal === "game" && selectedGame && (
        <GamePanel
          key={selectedGame.id}
          initialGame={selectedGame}
          onClose={() => setModal(null)}
          onUpdate={updateGame}
        />
      )}
      {inviteToken && modal !== "auth" && (
        <Invitation
          key={inviteToken}
          token={inviteToken}
          user={user}
          onClose={closeInvite}
          onJoined={joined}
          onLogin={() => {
            setAfterAuth("invite");
            setModal("auth");
          }}
        />
      )}
      {modal === "preview" && (
        <Preview onClose={() => setModal(null)} onCreate={create} />
      )}
      {modal === "join" && (
        <Modal title="Join an exchange" onClose={() => setModal(null)}>
          <div className="form-heading">
            <span className="large-icon">
              <Link size={27} />
            </span>
            <span className="section-kicker">
              YOUR INVITATION TO SOMETHING GOOD
            </span>
            <h2>Your people are waiting.</h2>
            <p>Paste the invitation link your organizer shared.</p>
          </div>
          <form className="join-form" onSubmit={parseInvite}>
            <label>
              Invitation link
              <input
                type="url"
                required
                autoFocus
                placeholder="https://your-team.app/?invite=…"
                value={joinLink}
                onChange={(e) => setJoinLink(e.target.value)}
              />
            </label>
            <ErrorMessage>{joinError}</ErrorMessage>
            <button className="button primary full">
              Find my exchange <ArrowRight size={17} />
            </button>
            <p className="center-note">
              <LockKeyhole size={12} /> Only invited email addresses can join.
            </p>
          </form>
        </Modal>
      )}
      {modal === "how" && (
        <Modal title="How the magic works" onClose={() => setModal(null)}>
          <div className="form-heading">
            <span className="section-kicker">NO PAPER SLIPS REQUIRED</span>
            <h2>Three steps. All the feels.</h2>
            <p>We handle the logistics. You handle the thoughtful part.</p>
          </div>
          <div className="how-steps">
            {[
              {
                icon: Users,
                title: "Gather the good people.",
                text: "Create an exchange, set a budget and date, and add your teammates’ names and emails. Share the invite link in your chat.",
              },
              {
                icon: WandSparkles,
                title: "A little name-drawing magic.",
                text: "Everyone joins with their invited email. The organizer locks the list, and we give everyone exactly one person. No repeats. No self-picks.",
              },
              {
                icon: Heart,
                title: "Make someone’s day.",
                text: "Open your secret envelope, peek at their wishlist, and find a gift that says “I thought of you.” Your pick stays yours, even after a refresh.",
              },
            ].map(({ icon: Icon, title, text }, i) => (
              <div className="how-step" key={title}>
                <span className={`step-icon color-${i}`}>
                  <Icon size={22} />
                </span>
                <div>
                  <span className="step-number">0{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="button primary full" onClick={create}>
            Let's make it merry <ArrowRight size={17} />
          </button>
        </Modal>
      )}
    </div>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path d="M6 18 18 6M6 6h12v12" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function ExchangeCard({ game, index, onClick }) {
  const joined = game.players.filter((p) => p.joined).length;
  return (
    <button
      className={`exchange-card exchange-color-${index % 3}`}
      onClick={onClick}
    >
      <div className="exchange-card-top">
        <span className="card-icon">
          <Gift size={24} strokeWidth={1.5} />
        </span>
        <span className={`status-badge ${game.started ? "live" : ""}`}>
          {game.revealed
            ? "Secret safely kept"
            : game.started
              ? "Ready to unwrap"
              : "Gathering the team"}
        </span>
      </div>
      <h3>{game.title}</h3>
      <div className="exchange-card-meta">
        <span>
          <CalendarDays size={14} /> {dateLabel(game.date)}
        </span>
        <span>
          <Gift size={14} /> {game.budget}
        </span>
      </div>
      <div className="exchange-card-bottom">
        <span>
          <Users size={15} /> {joined}/{game.players.length} joined{" "}
          {game.organizer ? "· You’re organizing" : ""}
        </span>
        <ArrowRight size={18} />
      </div>
    </button>
  );
}

export default App;
