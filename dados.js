// Tudo o que muda com frequência fica aqui.
const DADOS = {
  ano: 2028,
  etapas: [
    { id: "1", cidade: "Almirante Tamandaré", mes: "Abril", tema: "Primeiros passos", inicio: "2028-04-01" },
    { id: "2", cidade: "Piraquara", mes: "Junho", tema: "Inclusão e saúde", inicio: "2028-06-01" },
    { id: "3", cidade: "Curitiba", mes: "Agosto", tema: "Final e encerramento", inicio: "2028-08-01" }
  ],
  // idadeMinima: A CONFIRMAR na Norma 12 da CBAt antes de abrir as inscrições.
  distancias: [
    { km: 5, vagas: 900, idadeMinima: 14, primeiroNumero: 5001 },
    { km: 10, vagas: 500, idadeMinima: 16, primeiroNumero: 1001 }
  ],
  // Fotos: arquivo, descrição, etapa e os números de peito que aparecem nela.
  fotos: [
    { arquivo: "img/largada.jpg", texto: "Pernas de corredores no asfalto", etapa: "1", numeros: [5012, 1048] },
    { arquivo: "img/cidade.jpg", texto: "Corredores em uma avenida vista de cima", etapa: "3", numeros: [5012, 1048] },
    { arquivo: "img/chegada.jpg", texto: "Corredores e suas sombras vistos do alto", etapa: "2", numeros: [5012] },
    { arquivo: "img/ponte.jpg", texto: "Quatro corredores em uma ponte ao amanhecer", etapa: "2", numeros: [1048] },
    { arquivo: "img/capa.jpg", texto: "Tênis de um corredor na pista azul", etapa: "1", numeros: [5012] },
    { arquivo: "img/raias.jpg", texto: "Raias numeradas de uma pista", etapa: "3", numeros: [] }
  ]
};
