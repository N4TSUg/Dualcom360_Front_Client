import type { IconName } from '@/types/icons';
import type { HeroPillar } from '@/components/sections/HomeHero.astro';
import type { MethodologyStep } from '@/components/sections/MethodologySteps.astro';

export const CORPORATE_SLOGAN =
  'Gestión que construye • Experiencia que respalda • Capacitación que transforma';

export const homeHeroPillars: readonly HeroPillar[] = [
  {
    title: 'Gestión que construye',
    description:
      'Planificación técnica ordenada, alcances transparentes y seguimiento estructurado para cada organización.',
    icon: 'wrench',
  },
  {
    title: 'Experiencia que respalda',
    description:
      'Criterio técnico y rigor preventivo orientados a proteger personas y sostener la continuidad operativa.',
    icon: 'shield-check',
  },
  {
    title: 'Capacitación que transforma',
    description:
      'Formación teórico-práctica diseñada para fortalecer competencias reales en equipos de campo y supervisión.',
    icon: 'graduation',
  },
];

export const trustHighlights: readonly {
  readonly title: string;
  readonly description: string;
  readonly icon: IconName;
}[] = [
  {
    title: 'Acreditaciones verificables',
    description:
      'Ponemos a disposición de cada organización las autorizaciones vigentes y sustentos técnicos requeridos para auditorías del SG-SST y consultoría.',
    icon: 'award',
  },
  {
    title: 'Trayectoria del equipo técnico',
    description:
      'Nuestros servicios se sustentan en la experiencia profesional de ingenieros, especialistas en SST e instructores con práctica multisectorial.',
    icon: 'users',
  },
  {
    title: 'Enfoque multisectorial',
    description:
      'Adaptamos controles, inspecciones y capacitaciones a la realidad operativa de pequeñas, medianas y grandes empresas en ocho sectores.',
    icon: 'building',
  },
  {
    title: 'Metodología estructurada',
    description:
      'Ejecución ordenada en cuatro etapas con entregables documentados, trazabilidad y acompañamiento cercano en la mejora continua.',
    icon: 'clipboard-check',
  },
];

export const trainingPreview = {
  eyebrow: 'DUALCOM TRAINING',
  title: 'Entrenamiento práctico para equipos preparados ante cualquier escenario',
  description:
    'Programas de capacitación técnica enfocados en fortalecer la respuesta operativa, la prevención de incidentes y la cultura de seguridad en campo, planta y oficina.',
  bullets: [
    'Formación de brigadistas y respuesta organizada ante emergencias',
    'Manejo seguro de materiales peligrosos y control de contingencias',
    'Trabajos de alto riesgo y gestión preventiva aplicada por sector',
  ],
} as const;

export const protegePreview = {
  eyebrow: 'DUALCOM Protege y Protege Escolar',
  title: 'Soluciones preventivas a medida para pequeñas y medianas empresas',
  description:
    'Acompañamos a comercios, hoteles, restaurantes, colegios e institutos con planes prácticos, escalables y sin burocracia innecesaria para proteger personas y continuidad operativa.',
  pillars: [
    {
      title: 'Accesibilidad real',
      description:
        'Planes claros y proporcionales al tamaño, presupuesto y realidad diaria de cada negocio o centro educativo.',
      icon: 'check-circle' as IconName,
    },
    {
      title: 'Cumplimiento normativo',
      description:
        'Orden documental e inspecciones preventivas alineadas a las exigencias legales vigentes.',
      icon: 'scale' as IconName,
    },
    {
      title: 'Continuidad y Protege Escolar',
      description:
        'Prevención de interrupciones en comercios y programas específicos de evacuación y brigadas para instituciones educativas.',
      icon: 'shield-check' as IconName,
    },
  ],
} as const;

export const corporateMethodology: readonly MethodologyStep[] = [
  {
    number: '1',
    title: 'Identificamos tus necesidades',
    description:
      'Levantamiento técnico inicial para comprender tu operación, obligaciones normativas y prioridades preventivas.',
  },
  {
    number: '2',
    title: 'Diseñamos soluciones a medida',
    description:
      'Estructuramos un plan de trabajo técnico ajustado a la escala, sector y recursos reales de tu organización.',
  },
  {
    number: '3',
    title: 'Ejecutamos con rigor técnico',
    description:
      'Desarrollamos auditorías, consultorías, inspecciones o entrenamientos con especialistas calificados y evidencia clara.',
  },
  {
    number: '4',
    title: 'Acompañamos la mejora continua',
    description:
      'Revisamos avances, facilitamos el cierre de brechas y damos soporte directo para sostener resultados en el tiempo.',
  },
];

export const aboutInstitutionalData = {
  presentation:
    'DUALCOM INGENIEROS S.R.L. es una empresa peruana dedicada a la ingeniería, seguridad y salud en el trabajo, consultoría empresarial y capacitación especializada. A través del ecosistema DUALCOM 360 acompañamos a organizaciones de todos los tamaños con rigor técnico y cercanía profesional.',
  purpose:
    'Proteger a las personas y fortalecer la continuidad operativa de cada organización mediante soluciones de ingeniería, prevención y capacitación aplicables a su realidad.',
  mission: {
    statement:
      'Brindar servicios técnicos de ingeniería, auditoría legal del SG-SST, asesoramiento SSOMA, prevención empresarial y capacitación práctica con criterio objetivo, trato directo y soluciones viables para cada sector económico.',
    approvalStatus: 'pending-formal-signoff' as const,
  },
  vision: {
    statement:
      'Consolidar a DUALCOM 360 como un aliado técnico multisectorial reconocido en el Perú por la solvencia de sus intervenciones, la claridad de sus entregables y su aporte sostenido a la cultura preventiva.',
    approvalStatus: 'pending-formal-signoff' as const,
  },
  ecosystem:
    'El ecosistema DUALCOM 360 articula consultoría técnica y auditorías independientes, entrenamiento práctico mediante DUALCOM TRAINING y soluciones preventivas accesibles para MYPE, PYME y centros educativos a través de DUALCOM Protege.',
  values: [
    {
      title: 'Seguridad',
      description:
        'Priorizamos la prevención efectiva de riesgos laborales y el cumplimiento serio del marco normativo vigente.',
      icon: 'shield-check' as IconName,
    },
    {
      title: 'Personas',
      description:
        'Diseñamos entornos de trabajo y capacitaciones prácticas enfocadas en el cuidado real de cada colaborador.',
      icon: 'users' as IconName,
    },
    {
      title: 'Resultados',
      description:
        'Entregamos diagnósticos claros, planes accionables y seguimiento técnico orientados a la continuidad del negocio.',
      icon: 'clipboard-check' as IconName,
    },
    {
      title: 'Sostenibilidad',
      description:
        'Impulsamos prácticas preventivas responsables que puedan mantenerse en el tiempo dentro de la operación diaria.',
      icon: 'scale' as IconName,
    },
  ],
  teamAndExperience: {
    teamTrajectoryTitle: 'Trayectoria profesional del equipo',
    teamTrajectoryDescription:
      'Nuestras líneas de servicio integran ingenieros, especialistas en Seguridad y Salud en el Trabajo, consultores SSOMA e instructores de formación práctica con experiencia profesional en campo, planta y gestión empresarial.',
    companyTrackRecordTitle: 'Compromiso contractual de DUALCOM INGENIEROS S.R.L.',
    companyTrackRecordDescription:
      'Diferenciamos con total transparencia la trayectoria individual de nuestros especialistas de la cartera contractual de DUALCOM INGENIEROS S.R.L. Cada propuesta comercial se respalda con alcances claros, responsabilidades definidas y documentación verificable acorde al servicio contratado.',
    rolesSummary: [
      'Dirección y evaluación técnica en ingeniería y gestión de riesgos',
      'Auditoría independiente del SG-SST con registro autorizado ante el MTPE',
      'Consultoría SSOMA, inspecciones preventivas y acompañamiento normativo',
      'Instrucción teórico-práctica en emergencias, brigadas y trabajos críticos',
    ],
  },
  verifiableAccreditations: {
    title: 'Respaldo técnico y acreditaciones verificables',
    description:
      'Ponemos a disposición de las empresas solicitantes las credenciales profesionales del equipo asignado, las autorizaciones vigentes para auditorías legales del SG-SST ante el MTPE y el sustento técnico pertinente durante el proceso de evaluación comercial.',
    items: [
      'Autorización vigente para ejecución independiente de auditorías legales del SG-SST (MTPE), verificable previa solicitud.',
      'Credenciales y colegiaturas de los profesionales asignados según la especialidad requerida.',
      'Separación expresa entre auditorías independientes y servicios de implementación o asesoramiento SSOMA.',
    ],
  },
} as const;

export const sectorScaleComparison = [
  {
    eyebrow: 'MYPE y PYME · DUALCOM Protege',
    title: 'Pequeñas y medianas empresas',
    description:
      'Soluciones preventivas ágiles, claras y proporcionales para comercios, restaurantes, hoteles, colegios, oficinas y negocios en crecimiento que requieren orden normativo y continuidad operativa sin burocracia excesiva.',
    highlights: [
      'Inspecciones preventivas en sede con plan de acción priorizado',
      'Implementación escalable del SG-SST y documentación esencial',
      'DUALCOM Protege Escolar para instituciones educativas',
      'Capacitación práctica de brigadas, evacuación y primeros auxilios',
    ],
    ctaLabel: 'Solicitar asesoría para MYPE y PYME',
    ctaSubject: 'Asesoría DUALCOM Protege (MYPE / PYME) — DUALCOM INGENIEROS S.R.L.',
  },
  {
    eyebrow: 'Operaciones corporativas y multisede',
    title: 'Medianas y grandes organizaciones',
    description:
      'Intervenciones técnicas especializadas para operaciones industriales, construcción, transporte, minería y corporativos multisede con exigencias normativas y contractuales de alto nivel.',
    highlights: [
      'Auditorías legales del SG-SST con auditor autorizado MTPE',
      'Consultoría SSOMA continua e ingeniería de gestión de riesgos críticos',
      'Evaluación e implementación de sistemas de gestión multisede',
      'Entrenamiento especializado in-house mediante DUALCOM TRAINING',
    ],
    ctaLabel: 'Solicitar propuesta corporativa',
    ctaSubject: 'Propuesta corporativa multisectorial — DUALCOM INGENIEROS S.R.L.',
  },
] as const;
