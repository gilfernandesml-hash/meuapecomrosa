"use client";

import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import { housingClassifications } from "@/lib/properties";

export function HomePropertyFilter() {
  const [finalidade, setFinalidade] = useState("venda");
  const salePrices = [
    ["", "Qualquer valor"],
    ["300000", "Até R$ 300 mil"],
    ["400000", "Até R$ 400 mil"],
  ] as const;
  const rentPrices = [
    ["", "Qualquer valor"],
    ["2500", "Até R$ 2.500/mês"],
    ["4000", "Até R$ 4.000/mês"],
    ["6000", "Até R$ 6.000/mês"],
  ] as const;
  const prices = finalidade === "aluguel" ? rentPrices : salePrices;

  return (
    <form
      action="/imoveis"
      className="container-site card grid gap-3 p-5 md:grid-cols-2 md:p-7 xl:grid-cols-[1.2fr_repeat(5,minmax(0,1fr))_auto]"
      aria-label="Buscar imóveis"
    >
      <label className="label">
        Onde quer morar?
        <span className="relative">
          <MapPin className="absolute left-3 top-3.5 text-rose" size={18} />
          <input className="field pl-10" name="local" placeholder="Bairro ou região" />
        </span>
      </label>

      <label className="label">
        Quero
        <select className="field" name="finalidade" value={finalidade} onChange={(event) => setFinalidade(event.target.value)}>
          <option value="venda">Comprar</option>
          <option value="aluguel">Alugar</option>
        </select>
      </label>

      <label className="label">
        Faixa de preço
        <select className="field" name="preco" key={finalidade} defaultValue="">
          {prices.map(([value, label]) => (
            <option key={label} value={value}>{label}</option>
          ))}
        </select>
      </label>

      <label className="label">
        Dormitórios
        <select className="field" name="dormitorios" defaultValue="">
          <option value="">Todos</option>
          <option value="studio">Studio</option>
          <option value="1">1 dormitório</option>
          <option value="2">2 dormitórios</option>
          <option value="3">3 dormitórios</option>
        </select>
      </label>

      <label className="label">
        Fase
        <select className="field" name="fase" defaultValue="">
          <option value="">Todas</option>
          <option>Lançamento</option>
          <option>Em construção</option>
          <option>Pronto</option>
        </select>
      </label>

      <label className="label">
        Classificação
        <select className="field" name="classificacao" defaultValue="">
          <option value="">Todas</option>
          {housingClassifications.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>

      <button className="btn btn-primary self-end md:col-span-2 lg:col-span-1" aria-label="Buscar imóveis">
        <Search size={19} />
        <span className="lg:hidden">Buscar</span>
      </button>
    </form>
  );
}
