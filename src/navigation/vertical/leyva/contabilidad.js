export default [
  {
    title: 'Contabilidad',
    icon: { icon: 'tabler-businessplan' },
    children: [
      {
        title: 'Polizas',
        public: true,
        to: 'accounting-journal-entries',
      },
      {
        title: 'Agregar Poliza',
        public: true,
        to: 'accounting-create',
      },
    ],
  },
]
