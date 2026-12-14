export type Cor = { nome: string; hex: string; foto: number }
export type Tipo = { nome: string; controle: string; forma: string; cores: Cor[] }
export type Estado = { tipo: string; cor: string; sala: 'sala' | 'casal' | 'solteiro'; noite: boolean; abrir: number; parede: string }
export const tipos: Record<string, Tipo> = {
 "pvc": {
  "nome": "Persiana vertical de Pvc",
  "controle": "Girar as lâminas",
  "forma": "vertical",
  "cores": [
   {
    "nome": "Branco",
    "hex": "#e8e5dc",
    "foto": 2
   },
   {
    "nome": "Bege",
    "hex": "#d9b98c",
    "foto": 4
   },
   {
    "nome": "Preto",
    "hex": "#303033",
    "foto": 1
   }
  ]
 },
 "vtecido": {
  "nome": "Persiana vertical de Tecido",
  "controle": "Girar as lâminas",
  "forma": "vertical",
  "cores": [
   {
    "nome": "Branco",
    "hex": "#e6e6e2",
    "foto": 5
   }
  ]
 },
 "blackout": {
  "nome": "Persiana painel blackout",
  "controle": "Correr os painéis",
  "forma": "painel",
  "cores": [
   {
    "nome": "Branco",
    "hex": "#e9e8e3",
    "foto": 6
   },
   {
    "nome": "Cinza",
    "hex": "#a4a8aa",
    "foto": 8
   },
   {
    "nome": "Marrom claro",
    "hex": "#aa9d8d",
    "foto": 9
   }
  ]
 },
 "solar": {
  "nome": "Persiana rolô, tela solar",
  "controle": "Recolher",
  "forma": "rolo",
  "cores": [
   {
    "nome": "Branca",
    "hex": "#e4e0d4",
    "foto": 12
   },
   {
    "nome": "Preta",
    "hex": "#45443f",
    "foto": 13
   }
  ]
 },
 "aluminio": {
  "nome": "Persiana de alumínio",
  "controle": "Inclinar as lâminas",
  "forma": "aluminio",
  "cores": [
   {
    "nome": "Marrom claro",
    "hex": "#8f857a",
    "foto": 14
   },
   {
    "nome": "Azul",
    "hex": "#59649a",
    "foto": 15
   }
  ]
 },
 "madeira": {
  "nome": "Persiana de madeira",
  "controle": "Inclinar as lâminas",
  "forma": "madeira",
  "cores": [
   {
    "nome": "Marrom escuro",
    "hex": "#5a3522",
    "foto": 16
   },
   {
    "nome": "Avermelhada",
    "hex": "#94452c",
    "foto": 17
   },
   {
    "nome": "Marrom claro",
    "hex": "#b9752f",
    "foto": 18
   }
  ]
 },
 "vision": {
  "nome": "Persiana rolô vision",
  "controle": "Alinhar as faixas",
  "forma": "vision",
  "cores": [
   {
    "nome": "Cinza",
    "hex": "#85868a",
    "foto": 19
   },
   {
    "nome": "Branca",
    "hex": "#d9d9d6",
    "foto": 20
   },
   {
    "nome": "Preta",
    "hex": "#37373a",
    "foto": 21
   },
   {
    "nome": "Marrom",
    "hex": "#a8935f",
    "foto": 22
   }
  ]
 },
 "romana": {
  "nome": "Persiana romana",
  "controle": "Recolher",
  "forma": "romana",
  "cores": [
   {
    "nome": "Cinza",
    "hex": "#97908a",
    "foto": 23
   },
   {
    "nome": "Bege",
    "hex": "#c5b294",
    "foto": 24
   },
   {
    "nome": "Branca",
    "hex": "#e8e6e0",
    "foto": 25
   },
   {
    "nome": "Marrom escuro",
    "hex": "#5b443c",
    "foto": 27
   }
  ]
 },
 "japonesa": {
  "nome": "Persiana japonesa",
  "controle": "Correr os painéis",
  "forma": "japonesa",
  "cores": [
   {
    "nome": "Branca",
    "hex": "#e6e4de",
    "foto": 31
   },
   {
    "nome": "Bege",
    "hex": "#b7aea0",
    "foto": 29
   }
  ]
 },
 "wave": {
  "nome": "Cortina prega wave",
  "controle": "Abrir a cortina",
  "forma": "wave",
  "cores": [
   {
    "nome": "Branca",
    "hex": "#efece5",
    "foto": 33
   },
   {
    "nome": "Bege",
    "hex": "#d8ccb8",
    "foto": 34
   }
  ]
 },
 "americana": {
  "nome": "Cortina prega americana",
  "controle": "Abrir a cortina",
  "forma": "americana",
  "cores": [
   {
    "nome": "Branca",
    "hex": "#eeeae0",
    "foto": 36
   },
   {
    "nome": "Bege",
    "hex": "#e2d6ae",
    "foto": 37
   }
  ]
 },
 "macho": {
  "nome": "Cortina prega macho",
  "controle": "Abrir a cortina",
  "forma": "macho",
  "cores": [
   {
    "nome": "Branca",
    "hex": "#edeae2",
    "foto": 38
   }
  ]
 }
}
