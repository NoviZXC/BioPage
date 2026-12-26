const icons = {
  settings:'M12 2l3 3 4 .2.2 4L22 12l-3 3-.2 4-4 .2L12 22l-3-3-4-.2-.2-4L2 12l3-3 .2-4 4-.2Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  eye:'M2 12Q12-3 22 12 12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  home:'M3 10L12 2 21 10V21H15V14H9V21H3Z',
  list:'M4 6H20M4 12H20M4 18H20',
  wallet:'M20 7V3L3 6V21H21V7H3M21 12H15V16H21',
  pie:'M10 3A9 9 0 1 0 21 14H10ZM14 2V10H22Q21 3 14 2Z',
  graph:'M5 20V14M12 20V5M19 20V10',
  check:'M4 12l5 5L20 6',
  coffee:'M3 9H17V15Q17 21 11 21H9Q3 21 3 15ZM17 10H19A3 3 0 1 1 17 16M6 2V5M10 2V5M14 2V5',
  bag:'M4 7H20L21 21H3ZM8 10V6A4 4 0 0 1 16 6V10',
  car:'M2 17V11L5 5H19L22 11V17ZM3 11H21M6 14H7M17 14H18M5 17V20M19 17V20'
}
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'
