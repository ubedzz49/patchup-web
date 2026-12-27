"use client";
import { Testimonials } from "@/components/panel-tools";
import { Faq, GentleWays } from "@/components/reach";
import { InstallButton } from "@/components/pwa";
import { CATEGORIES, tr } from "@/content/catalog";
import { DISPUTES } from "@/content/disputes";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, BookOpen, Brain, CalendarCheck, Gift, Globe2, HandCoins, HandHeart, Lock, MessageCircleHeart, PhoneCall, ShieldCheck, UserRound, Users, Video } from "lucide-react";
import { Aurora, CountUp, Float, KintsugiSeam, Reveal, Stagger, StaggerItem, WordReveal } from "@/components/motion";
import { QuoteOriginal } from "@/components/quote-card";
import { Wordmark } from "@/components/brand";
import { ButtonLink } from "@/components/button-link";
import { LangToggle } from "@/components/shell";
import { StoryStrip } from "@/components/story-strip";
import { HelpNumbers } from "@/components/help-numbers";
import { QUOTES } from "@/content/quotes";
import { homeFor, useSession } from "@/lib/session";

const fade = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6 } };

const JOURNEY = [
  { icon: MessageCircleHeart, title: "Tell us what's happening", body: "One person fills a short, private form for everyone (up to four people in one case), and can record a voice note instead of typing. A few safety questions come first." },
  { icon: Users, title: "Choose your panel", body: "A verified psychologist, a scholar of your faith, or both. See the languages each one speaks, their experience, and how many families they've helped mend, together and alone." },
  { icon: CalendarCheck, title: "Pick times together", body: "We show times when your whole panel is free; you pick a few, they confirm. Everyone gets an SMS with the date and a link. No app needed." },
  { icon: Video, title: "Talk, step by step", body: "Short one-to-one sittings so each person is heard, then three guided family sittings within 30 days: Listening, Understanding, Mending. Small homework in between." },
];

const SITTINGS = [
  { t: "30 min", what: "Each person alone with the panel: 15 with each expert, or 30 with one" },
  { t: "60 min", what: "Family sitting 1 · Listening: everyone together (75 or 90 min for three or four people)" },
  { t: "15 min", what: "Check-in with each person" },
  { t: "60 min", what: "Family sitting 2 · Understanding" },
  { t: "15 min", what: "Check-in with each person" },
  { t: "60 min", what: "Family sitting 3 · Mending" },
];

export default function Landing() {
  const { me, t, lang } = useSession();
  const startHref = me ? (me.role === "user" ? "/app/cases/new" : homeFor(me.role)) : "/login?next=/app/cases/new";

  return (
    <div className="grain min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-transparent bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <Wordmark compact />
          <nav className="ml-6 hidden gap-5 text-sm text-muted-foreground md:flex">
            <a href="#how" className="hover:text-foreground">{t("howItWorks")}</a>
            <a href="#panel" className="hover:text-foreground">Your panel</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
            <a href="#give" className="hover:text-foreground">Give</a>
            <a href="#safety" className="hover:text-foreground">Safety</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <LangToggle />
            {me ? (
              <ButtonLink href={homeFor(me.role)} size="lg">Open Patch Up</ButtonLink>
            ) : (
              <ButtonLink href="/login" variant="outline" size="lg">{t("signIn")}</ButtonLink>
            )}
          </div>
        </div>
      </header>

      {/* hero */}
      <section className="relative overflow-hidden">
        <Aurora />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-20 pt-14 md:grid-cols-[1.1fr_0.9fr] md:pt-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-accent/70 px-3 py-1 text-xs font-medium text-accent-foreground">
              <HandHeart className="size-3.5" /> {t("tagline")}
            </span>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.1] md:text-6xl" data-testid="hero-title">
              {(() => {
                // first sentence plain, the second (the promise) in gold
                const parts = t("heroTitle").match(/^(.+?[.।۔])\s*(.*)$/);
                return parts ? (
                  <>
                    <WordReveal text={parts[1]} />{" "}
                    <WordReveal text={parts[2]} gold delay={0.5} />
                  </>
                ) : (
                  <WordReveal text={t("heroTitle")} />
                );
              })()}
            </h1>
            <KintsugiSeam className="mt-4 w-72 md:w-96" delay={1.2} />
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 0.8 }} className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">{t("heroSub")}</motion.p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={startHref} size="lg" className="h-12 rounded-full px-6 text-base" data-testid="hero-start">
                {t("startCase")} <ArrowRight className="size-4 rtl:rotate-180" />
              </ButtonLink>
              <ButtonLink href="#how" variant="outline" size="lg" className="h-12 rounded-full px-6 text-base">
                {t("howItWorks")}
              </ButtonLink>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Lock className="size-4 text-primary" /> Private and confidential</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-4 text-primary" /> Every expert verified</span>
              <span className="inline-flex items-center gap-1.5"><PhoneCall className="size-4 text-primary" /> Others join by SMS link</span>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.94, rotate: -1.5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }} className="relative">
            <Float amplitude={6} duration={7}>
            <div dir="ltr" className="ring-glow rounded-[2rem] border bg-card/90 p-6 shadow-2xl shadow-primary/10 backdrop-blur">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3">
                  {["bg-[#2f7d6d]", "bg-[#2e3a87]", "bg-primary"].map((c, i) => (
                    <span key={i} className={`grid size-11 place-items-center rounded-full border-2 border-card text-sm font-semibold text-white ${c}`}>
                      {["P", "S", "You"][i]}
                    </span>
                  ))}
                </div>
                <div>
                  <div className="text-sm font-semibold">Together · Listening</div>
                  <div className="text-xs text-muted-foreground">Psychologist · Scholar · Both of you</div>
                </div>
                <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800"><span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" /><span className="relative inline-flex size-2 rounded-full bg-emerald-600" /></span>Live</span>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  { c: "max-w-[85%] rounded-2xl rounded-tl-sm bg-muted p-3 text-sm", t: "Before we begin, each of you will speak for five minutes. The other only listens." },
                  { c: "ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-primary/10 p-3 text-sm", t: "I didn\u2019t know he felt left out when Papa fell ill\u2026" },
                  { c: "font-display max-w-[85%] rounded-2xl rounded-tl-sm bg-accent p-3 text-base italic", t: "\u201cSeek first to understand, then to be understood.\u201d" },
                ].map((b, i) => (
                  <motion.div key={i} className={b.c} initial={{ opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 1.1 + i * 0.7, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                    {b.t}
                  </motion.div>
                ))}
              </div>
            </div>
            </Float>
            <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 2.4, duration: 0.6 }} className="absolute -bottom-6 -left-6 hidden rounded-2xl border bg-card px-4 py-3 shadow-lg md:block">
              <div className="text-xs text-muted-foreground">Families helped to talk again</div>
              <div className="font-heading text-2xl font-semibold">within 30 days</div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* numbers that matter */}
      <section className="border-y bg-card/50">
        <Stagger className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 text-center md:grid-cols-4">
          {[
            { n: 30, s: " days", l: "from first word to the last sitting" },
            { n: 6, s: "", l: "languages: English, हिन्दी, اردو, தமிழ், తెలుగు, മലയാളം" },
            { n: 3, s: " free", l: "first cases with every new expert" },
            { n: 1, p: "₹", s: "/min", l: "is where expert rates start" },
          ].map((x) => (
            <StaggerItem key={x.l}>
              <div className="font-heading text-4xl font-semibold text-primary md:text-5xl"><CountUp to={x.n} prefix={x.p} suffix={x.s} /></div>
              <div className="mx-auto mt-1 max-w-[14rem] text-xs text-muted-foreground">{x.l}</div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* story */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <motion.div {...fade} className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">{t("firstCrack")}</p>
          <h2 className="mt-2 text-3xl font-semibold md:text-4xl">Fix it before it&apos;s <span className="font-display italic text-gold-shimmer">too late</span></h2>
          <KintsugiSeam className="mx-auto mt-2" />
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">Patch Up is for the matters that can still be solved by talking: before lawyers, before years of silence.</p>
        </motion.div>
        <StoryStrip />
      </section>

      {/* every kind of disagreement has its own page */}
      <section id="types" className="mx-auto max-w-6xl px-4 pb-16">
        <motion.h2 {...fade} className="text-center text-2xl font-semibold md:text-3xl">What families bring to Patch Up</motion.h2>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.filter((c) => DISPUTES[c.id]).map((c) => (
            <Link key={c.id} href={`/help/${c.id}`} data-testid={`type-${c.id}`} className="lift group rounded-2xl border bg-card p-4">
              <div className="font-medium">{tr(c.label, lang)}</div>
              <div className="mt-1 line-clamp-2 text-xs text-muted-foreground">{DISPUTES[c.id].title}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* how */}
      <section id="how" className="bg-card/60 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <motion.h2 {...fade} className="text-center text-3xl font-semibold md:text-4xl">{t("howItWorks")}</motion.h2>
          <Stagger className="mt-12 grid gap-6 md:grid-cols-4">
            {JOURNEY.map((j, i) => (
              <StaggerItem key={j.title} className="lift group relative rounded-3xl border bg-background p-6">
                <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                  <j.icon className="size-6" />
                </span>
                <span className="absolute right-6 top-6 font-heading text-3xl text-gold/50">0{i + 1}</span>
                <h3 className="mt-5 text-lg font-semibold">{j.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{j.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <motion.div {...fade} className="mt-14 rounded-3xl border bg-background p-6 md:p-8">
            <h3 className="text-xl font-semibold">The sittings, all within 30 days</h3>
            <p className="mt-1 text-sm text-muted-foreground">With two or more experts, your panel meets for 10 minutes before each family sitting to prepare. You are never charged for that.</p>
            <ol className="mt-6 grid gap-3 md:grid-cols-7">
              {SITTINGS.map((s, i) => (
                <motion.li key={i} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.5 }} className={`rounded-2xl p-4 text-sm ${s.t === "60 min" ? "bg-gradient-to-br from-primary to-[#9a3f25] text-primary-foreground shadow-md shadow-primary/20" : "bg-muted"}`}>
                  <div className="font-heading text-lg font-semibold">{s.t}</div>
                  <div className={s.t === "60 min" ? "text-primary-foreground/85" : "text-muted-foreground"}>{s.what}</div>
                </motion.li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted-foreground">Things settle sooner? Close the case after any family sitting and pay only for the minutes used.</p>
          </motion.div>
        </div>
      </section>

      {/* panel */}
      <section id="panel" className="mx-auto max-w-6xl px-4 py-20">
        <motion.h2 {...fade} className="text-center text-3xl font-semibold md:text-4xl">A panel that listens to everyone</motion.h2>
        <motion.p {...fade} className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground" data-testid="panel-choice">You choose: a psychologist, a scholar of your faith, or both. Just one expert is enough.</motion.p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { icon: Brain, title: "Psychologist", tag: "If you wish", body: "A verified, licensed psychologist who keeps the conversation safe, fair and moving forward.", color: "from-[#e1eee8] to-card", ic: "text-[#2f7d6d]" },
            { icon: BookOpen, title: "Scholar of your faith", tag: "If you wish", body: "A Maulana, Pandit, Father or Granthi who brings wisdom from your tradition. Two scholars when the two sides follow different faiths.", color: "from-[#e6e7f5] to-card", ic: "text-[#2e3a87]" },
            { icon: UserRound, title: "Someone you both trust", tag: "Optional", body: "An elder or friend you both respect can sit in on the family sittings. Added only by you.", color: "from-accent to-card", ic: "text-primary" },
          ].map((p, i) => (
            <motion.div key={p.title} {...fade} transition={{ duration: 0.6, delay: i * 0.1 }} className={`lift rounded-3xl border bg-gradient-to-b p-7 ${p.color}`}>
              <p.icon className={`size-9 ${p.ic}`} />
              <div className="mt-5 flex items-center gap-2">
                <h3 className="text-xl font-semibold">{p.title}</h3>
                <span className="rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground">{p.tag}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* words that mend: a slow wall of lines from every tradition */}
      <section id="words-that-mend" className="relative overflow-hidden bg-gradient-to-b from-card/40 via-accent/40 to-transparent py-16" data-testid="quote-wall">
        <Reveal className="mx-auto max-w-3xl px-4 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Every tradition says it</p>
          <h2 className="font-display mt-2 text-4xl font-medium italic md:text-5xl">Words that <span className="text-gold-shimmer">mend</span></h2>
          <KintsugiSeam className="mx-auto mt-2" />
        </Reveal>
        <div className="mt-10 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <div className="marquee gap-5 px-2" dir="ltr">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex gap-5" aria-hidden={dup === 1}>
                {(["islam", "hinduism", "christianity", "sikhism", "humanity"] as const).flatMap((r) => QUOTES[r].slice(0, 3).map((q) => ({ q, r }))).map(({ q, r }, k) => (
                  <figure key={`${r}${k}`} className="lift flex w-[22rem] shrink-0 flex-col justify-between rounded-3xl border bg-card/90 p-6 shadow-sm">
                    <div>
                      <QuoteOriginal q={q} className="mb-2 line-clamp-2" />
                      <blockquote className="font-display text-xl italic leading-snug">&ldquo;{q.meaning}&rdquo;</blockquote>
                    </div>
                    <figcaption className="mt-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary"><span className="h-px w-6 bg-gold" />{q.ref}</figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* in families' own words */}
      <section id="words" className="mx-auto max-w-6xl px-4 pb-20">
        <h2 className="text-center text-3xl font-semibold">In families&apos; own words</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-muted-foreground">Left anonymously after their case closed. We never show names.</p>
        <div className="mt-8"><Testimonials limit={6} showExpert /></div>
      </section>

      {/* pricing */}
      <section id="pricing" className="bg-card/60 py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-2">
          <motion.div {...fade}>
            <h2 className="text-3xl font-semibold md:text-4xl">Honest, per-minute pricing</h2>
            <p className="mt-4 text-muted-foreground">Each expert sets their own rate, from ₹1 to ₹20 a minute. You see every rate before you choose, and you pay before each sitting, not all at once.</p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                "Unused minutes come back automatically. A sitting that ends at 49 of 60 minutes refunds 11.",
                "If an expert doesn't show up, you don't pay for them.",
                "New experts take their first three cases free.",
                "Panel prep time is never charged.",
              ].map((x) => (
                <li key={x} className="flex gap-3">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-gold" />
                  {x}
                </li>
              ))}
            </ul>
          </motion.div>
          <motion.div {...fade} className="rounded-3xl border bg-background p-7">
            <div className="text-sm text-muted-foreground">Example: psychologist ₹5/min + scholar ₹5/min, full plan</div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span>Four 15-minute one-to-ones</span><span>₹300</span></div>
              <div className="flex justify-between"><span>Three 60-minute family sittings</span><span>₹1,800</span></div>
              <div className="flex justify-between"><span>Four 15-minute check-ins</span><span>₹600</span></div>
              <div className="flex justify-between border-t pt-3 text-base font-semibold"><span>Total, if every minute is used</span><span>₹2,700</span></div>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">One person pays for everyone. Paid securely before each sitting.</p>
          </motion.div>
        </div>
      </section>

      {/* v7: someone else can pay */}
      <section id="give" className="mx-auto max-w-6xl px-4 py-20">
        <Reveal className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Far away, still family</p>
          <h2 className="mt-2 text-3xl font-semibold md:text-4xl">Someone else can pay</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">A brother in Dubai, a daughter in Toronto, an aunt who wants everyone at her table again. They pay by card from any country; refunds always go back to whoever paid.</p>
        </Reveal>
        <Stagger className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { icon: HandCoins, title: "Send a pay link", body: "From your case, send a link by SMS or WhatsApp. They see the sittings and amounts, never what's said, and pay for one sitting or all of them." },
            { icon: Globe2, title: "Pay ahead, from anywhere", body: "Money paid ahead pays each sitting the moment it's booked. Whatever isn't used goes back to them when the case closes." },
            { icon: Gift, title: "Gift sittings", body: "For someone who keeps saying it's too late. The gift waits on their number and pays for their sittings when they're ready.", href: "/gift" },
          ].map((x) => (
            <StaggerItem key={x.title} className="lift group rounded-3xl border bg-card p-7">
              <span className="grid size-12 place-items-center rounded-2xl bg-gold/15 text-[#8a6416] transition-transform duration-500 group-hover:scale-110"><x.icon className="size-6" /></span>
              <h3 className="mt-5 text-xl font-semibold">{x.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{x.body}</p>
              {x.href && <Link href={x.href} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline" data-testid="landing-gift">Gift sittings <ArrowRight className="size-3.5 rtl:rotate-180" /></Link>}
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <GentleWays />

      {/* safety */}
      <section id="safety" className="mx-auto max-w-6xl px-4 py-20">
        <motion.div {...fade} className="grid gap-8 rounded-3xl border bg-card p-8 md:grid-cols-2">
          <div>
            <ShieldCheck className="size-9 text-primary" />
            <h2 className="mt-4 text-3xl font-semibold">Some things need more than a conversation</h2>
            <p className="mt-3 text-muted-foreground">
              We don&apos;t take cases with violence, threats, abuse, dowry demands, humiliation or harassment, or matters already in court. If any of these is happening, please call for help now.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">Patch Up is a guided conversation service. It is not legal mediation, legal advice or medical treatment.</p>
          </div>
          <HelpNumbers />
        </motion.div>
      </section>

      <Faq />

      {/* cta */}
      <section className="px-4 pb-20">
        <motion.div {...fade} className="relative mx-auto max-w-4xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-[#b4502f] to-[#8a3a22] px-8 py-14 text-center text-primary-foreground shadow-xl shadow-primary/20">
          <div aria-hidden className="aurora-blob -right-20 -top-24 size-72 bg-white/10" />
          <div aria-hidden className="aurora-blob aurora-delay -bottom-24 -left-16 size-72 bg-[#f6dd8f]/20" />
          <h2 className="font-display relative text-4xl font-medium italic md:text-5xl">{t("tagline")}</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-primary-foreground/85">It takes about five minutes to start. Your panel usually replies within a day.</p>
          <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href={startHref} size="lg" variant="secondary" className="h-12 rounded-full px-7 text-base">
              {t("startCase")} <ArrowRight className="size-4 rtl:rotate-180" />
            </ButtonLink>
            <InstallButton className="h-12 rounded-full border-white/40 bg-transparent px-6 text-primary-foreground hover:bg-white/10" />
          </div>
        </motion.div>
      </section>

      <footer className="border-t bg-card/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-start md:justify-between">
          <div>
            <Wordmark />
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">{t("tagline")}</p>
          </div>
          <div className="flex gap-10 text-sm">
            <div className="space-y-2">
              <div className="font-semibold">Join us</div>
              <Link href="/login?as=psychologist" className="block text-muted-foreground hover:text-foreground">Psychologists</Link>
              <Link href="/login?as=scholar" className="block text-muted-foreground hover:text-foreground">Scholars</Link>
            </div>
            <div className="space-y-2">
              <div className="font-semibold">Give</div>
              <Link href="/gift" className="block text-muted-foreground hover:text-foreground" data-testid="footer-gift">Gift sittings</Link>
            </div>
            <div className="space-y-2">
              <div className="font-semibold">Help</div>
              <a href="tel:112" className="block text-muted-foreground hover:text-foreground">Emergency 112</a>
              <a href="tel:14416" className="block text-muted-foreground hover:text-foreground">Tele-MANAS 14416</a>
            </div>
          </div>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-8 text-xs text-muted-foreground">
          Patch Up offers guided conversations. It is not mediation under the Mediation Act 2023, not legal advice, and not a substitute for medical or psychiatric care. Nothing agreed on Patch Up is a legally binding settlement.
        </p>
      </footer>
    </div>
  );
}
