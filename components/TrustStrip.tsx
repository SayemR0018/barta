const CELLS = [
  ["Nothing is sent for you", "Copy the words, or open them in your own mail or WhatsApp."],
  ["You approve every word", "The draft waits while you edit, then you decide to send."],
  ["Receiver details never stored", "A profile is used for that one draft, then dropped."],
  ["No account needed", "What you keep lives in this browser."],
];

export function TrustStrip() {
  return (
    <section className="strip" aria-label="How BartaFlow handles your message">
      {CELLS.map(([title, body]) => (
        <article key={title}>
          <i />
          <div>
            <strong>{title}</strong>
            <p>{body}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
