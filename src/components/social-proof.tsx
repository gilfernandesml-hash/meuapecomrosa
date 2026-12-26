import { testimonials } from "@/data/testimonials";

export function SocialProof() {
  return (
    <section className="section bg-white">
      <div className="container-site">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Prova social</p>
          <h2 className="subtitle mt-3 text-4xl text-petroleo sm:text-5xl">Famílias atendidas pela Rosa desde 2015</h2>
          <p className="mt-5 leading-7 text-grafite/65">
            Os cartões abaixo estão prontos para receber depoimentos reais, revisados e autorizados. Enquanto isso, o atendimento continua direto com a Rosa.
          </p>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {testimonials.map((item) => (
            <article key={item.id} className="card p-7">
              {item.placeholder ? (
                <p className="text-[.68rem] font-extrabold uppercase tracking-[0.16em] text-rose">Espaço para preencher</p>
              ) : null}
              <p className="mt-4 text-lg leading-8 text-petroleo">“{item.quote}”</p>
              <p className="mt-6 font-bold text-petroleo">{item.name}</p>
              <p className="mt-1 text-sm text-grafite/60">{item.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
