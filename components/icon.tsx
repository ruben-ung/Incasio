// Authored icon set: 24px grid, 1.75 stroke, round caps.
const paths: Record<string, React.ReactNode> = {
  panou: <><rect x="3.5" y="3.5" width="7" height="8" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="5" rx="1.5" /><rect x="13.5" y="11.5" width="7" height="9" rx="1.5" /><rect x="3.5" y="14.5" width="7" height="6" rx="1.5" /></>,
  facturi: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
  clienti: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.6 3-5.5 6-5.5s5.4 1.9 6 5.5" /><path d="M16 5.5a3 3 0 0 1 0 5.5M18.5 14.5c1.4.8 2.3 2.6 2.5 5.5" /></>,
  remindere: <><path d="M4 6h16v13H4z" /><path d="M4 6l8 7 8-7" /><circle cx="19" cy="5" r="2.6" fill="currentColor" stroke="none" /></>,
  setari: <><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  import: <><path d="M12 3v11M7.5 9.5 12 14l4.5-4.5" /><path d="M4 15v5h16v-5" /></>,
  contabil: <><path d="M5 4h11v16H5z" /><path d="M8 4v-1M8 21v-1M16 7h3v14H8" /><path d="M8 9h5M8 13h5" /></>,
  sageata: <path d="M5 12h14M13 6l6 6-6 6" />,
  inapoi: <path d="M19 12H5M11 6l-6 6 6 6" />,
  check: <path d="M4.5 12.5l5 5L19.5 7" />,
  trimite: <><path d="M4 12 20 4l-5 16-3.5-6.5z" /><path d="M11.5 13.5 20 4" /></>,
  email: <><path d="M3 6h18v12H3z" /><path d="M3 6l9 7 9-7" /></>,
  sms: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" strokeWidth="2.4" /></>,
  whatsapp: <><path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.6 19z" /><path d="M9 9.5c.3 2 2.3 4.3 5 5l1.2-1.3-1.8-1-.9.8c-1-.4-2-1.4-2.4-2.4l.8-.9-1-1.8z" strokeWidth="1.2" /></>,
  print: <><path d="M7 9V3h10v6" /><path d="M5 9h14v8h-2M7 17H5" /><path d="M7 14h10v7H7z" /></>,
  sterge: <><path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13" /></>,
  pauza: <path d="M9 5v14M15 5v14" />,
  porneste: <path d="M7 4.5v15l12-7.5z" />,
  cauta: <><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5" /></>,
  plata: <><path d="M3 7h18v11H3z" /><circle cx="12" cy="12.5" r="2.5" /><path d="M6 10v5M18 10v5" /></>,
  copie: <><path d="M8 8h12v12H8z" /><path d="M16 8V4H4v12h4" /></>,
  somatie: <><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4" /><path d="M12 10v5M12 18h.01" strokeWidth="2.2" /></>,
  iesire: <><path d="M14 4h6v16h-6" /><path d="M4 12h11M10 7l-5 5 5 5" /></>,
  meniu: <path d="M4 7h16M4 12h16M4 17h10" />,
  inchide: <path d="M6 6l12 12M18 6 6 18" />,
  descarca: <><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" /><path d="M5 20h14" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13 7l4 4" /></>,
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 22, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}
    >
      {paths[name]}
    </svg>
  );
}
