import { SectionHeader, Reveal } from "./ui";
import Journey from "./Journey";

export default function About() {
  return (
    <section id="about" className="section">
      <div className="container">
        <SectionHeader
          title={
            <>
              Research in, <em>product</em> out.
            </>
          }
        />
        <Reveal className="about__body">
          <p>
            I'm a Computer Science graduate of <strong>UIT (VNUHCM)</strong>, now an AI Engineer at{" "}
            <strong>LetranLaw</strong>, and I like the part of AI engineering where a paper stops being a paper. I focus on deep learning model design and robust
            data processing to drive practical business solutions.
          </p>
          <p>
            Lately that has meant automating a diffusion-based virtual try-on pipeline, building RAG systems
            over messy PDFs, and shipping an LLM agent that runs real tasks for a leadership team inside
            Microsoft Teams. The goal is always the same: transform research into scalable product features
            that make systems more efficient and people's days easier.
          </p>
        </Reveal>
        <Journey />
      </div>
    </section>
  );
}
