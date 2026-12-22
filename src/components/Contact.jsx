import { Reveal, Button, ArrowIcon, GithubIcon, CopyEmail } from "./ui";
import { PROFILE } from "../data";

export default function Contact() {
  return (
    <section id="contact" className="section contact">
      <Reveal className="container">
          <h2 className="contact__title">
            Let's build something <em>useful.</em>
          </h2>
          <p className="contact__sub">
            Open to AI / ML engineering roles, research collaborations and interesting side projects.
            I'm based in {PROFILE.location}, and the fastest way to reach me is email.
          </p>
          <CopyEmail email={PROFILE.email} className="contact__email" />
          <p className="contact__hint">Click the address to copy it</p>
          <div className="contact__links">
            <Button href={PROFILE.linkedin} variant="primary">
              LinkedIn <ArrowIcon />
            </Button>
            <Button href={PROFILE.github} variant="ghost">
              <GithubIcon /> GitHub
            </Button>
            <Button href={PROFILE.facebook} variant="ghost">
              Facebook <ArrowIcon />
            </Button>
            <Button href={PROFILE.phoneHref} variant="ghost">
              {PROFILE.phone}
            </Button>
          </div>
      </Reveal>
    </section>
  );
}
