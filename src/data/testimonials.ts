export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  detail: string;
  placeholder: boolean;
};

/** Edite este arquivo para publicar depoimentos reais. Não invente nomes. */
export const testimonials: Testimonial[] = [
  {
    id: "slot-1",
    quote: "Espaço pronto para o depoimento da primeira família atendida. Substitua este texto pelo relato autorizado.",
    name: "Nome da família",
    detail: "Bairro · ano",
    placeholder: true,
  },
  {
    id: "slot-2",
    quote: "Espaço pronto para o segundo depoimento. Inclua o resultado da compra ou da simulação, com autorização.",
    name: "Nome da família",
    detail: "Bairro · ano",
    placeholder: true,
  },
  {
    id: "slot-3",
    quote: "Espaço pronto para o terceiro depoimento. Mantenha o texto curto, verdadeiro e revisado pela Rosa.",
    name: "Nome da família",
    detail: "Bairro · ano",
    placeholder: true,
  },
];
