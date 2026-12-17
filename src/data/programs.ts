import type { IconName } from '@/types/icons';
import type { FaqItem } from '@/components/ui/AccordionFaq.astro';
import type { MethodologyStep } from '@/components/sections/MethodologySteps.astro';

export const servicesPageData = {
  valueHighlights: [
    {
      title: 'Criterio técnico independiente',
      description:
        'Separamos con claridad las auditorías legales del SG-SST de los servicios de implementación o asesoramiento continuo.',
      icon: 'scale' as IconName,
    },
    {
      title: 'Enfoque proporcional a tu empresa',
      description:
        'Desde MYPE y colegios hasta operaciones industriales y mineras, ajustamos alcances y entregables sin burocracia innecesaria.',
      icon: 'building' as IconName,
    },
    {
      title: 'Aplicación real en campo y sede',
      description:
        'Entregamos planes accionables, entrenamientos prácticos y acompañamiento cercano orientados a resultados sostenibles.',
      icon: 'shield-check' as IconName,
    },
  ],
  modalities: [
    {
      eyebrow: 'Intervención puntual',
      title: 'Auditorías e inspecciones',
      description:
        'Orientado a cumplir auditorías periódicas del SG-SST, diagnosticar condiciones de seguridad en sede o preparar revisiones documentales.',
      bullets: [
        'Alcance cerrado y cronograma definido',
        'Informe técnico con hallazgos priorizados',
      ],
    },
    {
      eyebrow: 'Gestión continua',
      title: 'Acompañamiento SSOMA',
      description:
        'Soporte técnico periódico para operaciones activas, proyectos, contratistas y comités de seguridad que requieren seguimiento continuo.',
      bullets: [
        'Visitas programadas y soporte al comité SST',
        'Seguimiento de cierre de brechas e IPERC',
      ],
    },
    {
      eyebrow: 'MYPE, PYME y formación',
      title: 'DUALCOM Protege y TRAINING',
      description:
        'Programas preventivos accesibles para negocios y centros educativos, junto con entrenamientos prácticos in-house para brigadas y personal.',
      bullets: [
        'Adaptado al tamaño y horario del negocio',
        'Capacitación práctica aplicada a cada rubro',
      ],
    },
  ],
  benefits: [
    'Cumplimiento ordenado del marco normativo de Seguridad y Salud en el Trabajo.',
    'Reducción preventiva de incidentes, observaciones y paradas operativas.',
    'Entregables claros, trazables y útiles para gerencia, supervisión y comités.',
    'Atención directa con el equipo técnico sin intermediarios.',
  ],
  faqs: [
    {
      question: '¿Cómo sé qué línea de servicio se ajusta mejor a mi empresa?',
      answer:
        'Puedes escribirnos a dualcomsrl@gmail.com indicando tu sector económico, número de sedes y necesidad principal; te orientaremos con una propuesta proporcional a tu operación.',
    },
    {
      question: '¿Atienden tanto a pequeñas empresas como a organizaciones corporativas?',
      answer:
        'Sí. Contamos con DUALCOM Protege para MYPE, PYME, comercios y colegios, además de líneas especializadas en auditorías MTPE, SSOMA, ingeniería de riesgos y DUALCOM TRAINING para medianas y grandes organizaciones.',
    },
    {
      question:
        '¿Las auditorías legales del SG-SST mantienen independencia frente a la consultoría?',
      answer:
        'Sí. Preservamos la independencia técnica del auditor autorizado ante el MTPE separando las auditorías legales de los servicios de implementación o asesoramiento continuo.',
    },
  ] satisfies readonly FaqItem[],
} as const;

export const trainingPageData = {
  lines: [
    {
      title: 'Formación integral de brigadistas',
      description:
        'Preparación práctica de brigadas internas en primeros auxilios, evacuación ordenada, rescate básico y control inicial de amagos de incendio.',
      icon: 'users' as IconName,
      focus: 'Brigadas de sede, planta y centros educativos',
    },
    {
      title: 'Respuesta ante emergencias',
      description:
        'Protocolos de actuación, organización de comandos de emergencia, conducción de simulacros y coordinación de contingencias operativas.',
      icon: 'shield-check' as IconName,
      focus: 'Planes de contingencia y simulacros guiados',
    },
    {
      title: 'Manejo de materiales peligrosos',
      description:
        'Identificación de sustancias peligrosas, interpretación de hojas de seguridad (HDS/SDS), almacenamiento seguro y respuesta inicial ante derrames.',
      icon: 'warning' as IconName,
      focus: 'Industria, almacenes, transporte y minería',
    },
    {
      title: 'Entrenamiento en trabajos de alto riesgo',
      description:
        'Prevención práctica en trabajos en altura, espacios confinados, trabajo en caliente, excavaciones y bloqueo y etiquetado de energías (LOTO).',
      icon: 'hard-hat' as IconName,
      focus: 'Construcción, industria, energía y minería',
    },
    {
      title: 'Gestión preventiva y capacitación empresarial',
      description:
        'Inducción en SST, liderazgo preventivo para supervisores, aplicación de IPERC, análisis de incidentes y fortalecimiento de cultura de seguridad para toda la organización.',
      icon: 'graduation' as IconName,
      focus: 'Supervisores, comités SST y equipos corporativos',
    },
  ],
  methodology: [
    {
      number: '1',
      title: 'Diagnóstico del equipo',
      description:
        'Revisamos el sector, riesgos críticos, perfil de los participantes y brechas clave.',
    },
    {
      number: '2',
      title: 'Diseño práctico a medida',
      description:
        'Adaptamos temarios, ejemplos y ejercicios a los escenarios reales de tu operación.',
    },
    {
      number: '3',
      title: 'Entrenamiento aplicado',
      description: 'Sesiones activas con demostraciones, casos reales y participación guiada.',
    },
    {
      number: '4',
      title: 'Evaluación y reporte',
      description:
        'Verificación del aprendizaje, registro de asistencia e informe de cierre técnico.',
    },
  ] satisfies readonly MethodologyStep[],
  modalities: [
    {
      title: 'Capacitación in-house en sede',
      description:
        'Desarrollo directo en las instalaciones del cliente, adaptado a horarios, turnos y condiciones reales de trabajo.',
      icon: 'building' as IconName,
    },
    {
      title: 'Talleres teórico-prácticos focalizados',
      description:
        'Módulos intensivos orientados a brigadas, supervisores o cuadrillas que ejecutan actividades críticas.',
      icon: 'wrench' as IconName,
    },
    {
      title: 'Programas anuales de formación SST',
      description:
        'Planificación progresiva de capacitaciones alineadas al programa anual de Seguridad y Salud en el Trabajo.',
      icon: 'clipboard-check' as IconName,
    },
  ],
  competencies: [
    'Identificación oportuna de peligros y aplicación práctica de controles preventivos.',
    'Reacción coordinada, serena y segura frente a sismos, amagos de incendio o emergencias médicas.',
    'Uso correcto de procedimientos escritos de trabajo seguro (PETS) y permisos de alto riesgo.',
    'Liderazgo preventivo en supervisores, jefaturas y miembros del comité de SST.',
  ],
  benefits: [
    'Equipos entrenados con enfoque realista y aplicable desde el primer día.',
    'Respaldo documental ordenado para evidenciar el cumplimiento formativo del SG-SST.',
    'Menor tasa de errores operativos y tiempos de respuesta más seguros en emergencias.',
    'Programas flexibles diseñados a la medida de cada empresa y sector.',
  ],
} as const;

export const protegePageData = {
  pillars: [
    {
      title: 'Accesibilidad real',
      description:
        'Intervenciones claras y escalables pensadas para la realidad diaria de micro, pequeñas y medianas empresas, sin tecnicismos innecesarios.',
      icon: 'check-circle' as IconName,
    },
    {
      title: 'Cumplimiento normativo práctico',
      description:
        'Orden documental esencial, inspección preventiva en sede y preparación frente a inspecciones para operar con tranquilidad.',
      icon: 'scale' as IconName,
    },
    {
      title: 'Continuidad del negocio',
      description:
        'Prevención de incidentes y observaciones que podrían interrumpir la atención a tus clientes o comprometer a tu equipo.',
      icon: 'shield-check' as IconName,
    },
  ],
  businessTypes: [
    {
      title: 'Microempresas y negocios locales',
      description:
        'Orden preventivo esencial y acompañamiento cercano desde el inicio de operaciones.',
      icon: 'store' as IconName,
    },
    {
      title: 'Pequeñas y medianas empresas',
      description:
        'Implementación progresiva del SG-SST, inspecciones y capacitación práctica del personal.',
      icon: 'building' as IconName,
    },
    {
      title: 'Comercios y tiendas',
      description:
        'Verificación de rutas de evacuación, orden locativo y seguridad para público y personal.',
      icon: 'store' as IconName,
    },
    {
      title: 'Restaurantes y cafeterías',
      description:
        'Prevención en zonas de cocina, manejo seguro ante amagos, primeros auxilios y evacuación.',
      icon: 'warning' as IconName,
    },
    {
      title: 'Hoteles y hospedajes',
      description:
        'Planes de emergencia, organización de brigadas de recepción y seguridad para huéspedes.',
      icon: 'building' as IconName,
    },
    {
      title: 'Oficinas administrativas',
      description: 'Gestión documental de SST, inspecciones preventivas y preparación ante sismos.',
      icon: 'users' as IconName,
    },
    {
      title: 'Talleres técnicos y de servicio',
      description:
        'Control de riesgos mecánicos, eléctricos, orden y limpieza, y uso seguro de herramientas.',
      icon: 'wrench' as IconName,
    },
    {
      title: 'Instituciones educativas',
      description:
        'Atención especializada mediante nuestra línea dedicada DUALCOM Protege Escolar.',
      icon: 'graduation' as IconName,
    },
  ],
  escolar: {
    eyebrow: 'Línea especializada · Centros educativos',
    title: 'DUALCOM Protege Escolar',
    description:
      'Acompañamiento técnico y preventivo diseñado especialmente para colegios, nidos, academias e institutos que buscan proteger a estudiantes, docentes y personal administrativo con orden y preparación real.',
    highlights: [
      'Evaluación preventiva de condiciones de seguridad en aulas, patios, accesos y áreas comunes.',
      'Diseño y actualización de planes de contingencia escolar y rutas de evacuación seguras.',
      'Organización y capacitación práctica de brigadas docentes y personal administrativo.',
      'Acompañamiento técnico en planificación y evaluación de simulacros escolares.',
    ],
  },
  solutions: [
    'Diagnóstico preventivo inicial en sede con lenguaje sencillo y acciones priorizadas.',
    'Acompañamiento para ordenar la documentación básica obligatoria de SST.',
    'Capacitación práctica en evacuación, primeros auxilios y respuesta inicial ante emergencias.',
    'Seguimiento técnico para verificar el cierre de observaciones sin frenar tu actividad diaria.',
  ],
} as const;
