"use client";

import { useState } from "react";
import { Calculator } from "@/components/Calculator";
import { Packages } from "@/components/Packages";
import { WaitlistForm } from "@/components/WaitlistForm";
import { CONTACT, LINKEDIN, type CalculatorInput } from "@/lib/offer";

export function Site() {
  const [calculator, setCalculator] = useState<CalculatorInput>({
    enquiriesPerMonth: 80,
    averageJobValue: 400,
    packageId: "never-miss-a-job",
    includeVoice: false,
  });
  const [formOpen, setFormOpen] = useState(false);
  const [heldPackage, setHeldPackage] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  function openForm(packageId: string | null) {
    setHeldPackage(packageId);
    setFormOpen(true);
  }

  return (
    <div className="shell">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="nav">
        <a className="wordmark" href="#top">
          <strong>Eli</strong>
          <span>Automations</span>
        </a>
        <nav className="nav-links" aria-label="Page">
          <a href="#services">Packages</a>
          <a href="#calculator">Savings Calculator</a>
          <a href="#about">About</a>
          <a className="nav-join" href="#waitlist" onClick={(event) => { event.preventDefault(); openForm(null); }}>
            Join the waitlist
          </a>
        </nav>
      </header>

      {notice ? <p className="page-banner">{notice}</p> : null}

      <main id="main">
        <section className="hero" id="top">
          <div>
            <h1>
              <a href={LINKEDIN}>Eli Searle</a>
            </h1>
            <p className="role">Business Automation Specialist</p>
            <p className="role">Western Sydney, NSW</p>
            <p className="kicker">Waitlist open — limited onboarding slots</p>
            <p className="pitch">I Help Businesses one on one, by developing systems that fit the business</p>
            <p className="guarantee">
              If the jobs and payments my system brings back in your first 30 days don&apos;t cover what you paid, then I GUARANTEE you will get a full refund.
            </p>
            <div className="hero-actions">
              <button className="btn" type="button" onClick={() => openForm(null)}>
                Join the waitlist
              </button>
            </div>
          </div>
          <div className="portrait-wrap">
            <img src="/images/eli-searle-cropped.jpg" alt="Portrait of Eli Searle" />
          </div>
        </section>

        <section className="film" aria-label="Get to know me">
          <div className="film-frame">
            <div className="sprocket" aria-hidden />
            <div className="film-copy">
              <span>Get to know me</span>
              <p>Add your Loom/YouTube video here</p>
            </div>
            <div className="sprocket" aria-hidden />
          </div>
        </section>

        <Packages />
        <Calculator value={calculator} onChange={setCalculator} />

        <section className="about" id="about">
          <img src="/images/eli-searle-cropped.jpg" alt="" />
          <div>
            <h2>About Eli</h2>
            <p>
              I&apos;m Eli, 16, based in Western Sydney. I&apos;ve completed a business diploma and a leadership and
              management qualification, and for the last two years I&apos;ve been working with systems that help
              businesses spend less time on admin and more time on paid work.
            </p>
            <p>
              I started this after talking to business owners who were losing work they&apos;d already earned: missed
              calls while they&apos;re on a job, quotes nobody followed up and invoices sitting unpaid. The fixes
              aren&apos;t complicated, but most owners don&apos;t have time to set them up. So I sit down with you one
              on one, work out where things slip through, and build the system around how you already work. I also
              offer a free audit to find the bottlenecks in your business.
            </p>
            <a className="signature" href={LINKEDIN}>
              Linkedin Profile
            </a>
          </div>
        </section>
      </main>

      <section className="close" id="waitlist">
        <div className="close-inner">
          <h2>Limited spots left in the waitlist, closing soon.</h2>
          <button className="btn" type="button" onClick={() => openForm(null)}>
            Secure your spot in the waitlist
          </button>
        </div>
      </section>

      <footer className="footer">
        <p>
          Contact: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
        </p>
        <p>Privacy: We only collect details needed to contact you about the waitlist and your requested services, and we do not sell your personal information.</p>
      </footer>

      <a
        className="dock"
        href="#waitlist"
        onClick={(event) => {
          event.preventDefault();
          openForm(null);
        }}
      >
        Secure your spot in the waitlist
      </a>

      <WaitlistForm
        open={formOpen}
        initialPackage={heldPackage}
        calculator={calculator}
        onClose={() => setFormOpen(false)}
        onSuccess={(message) => {
          setNotice(message);
          setFormOpen(false);
        }}
      />
    </div>
  );
}
