export default [
  {
    title: 'Contabilidad',
    icon: { icon: 'tabler-businessplan' },
    children: [
      {
        title: 'Polizas',
        to: 'dashboards-analytics',
      },
      {
        title: 'Reportes',
        to: 'dashboards-crm',
      },
    ],
  },
  {
    title: 'Front Pages',
    icon: { icon: 'tabler-files' },
    children: [
      {
        title: 'Landing',
        to: 'front-pages-landing-page',
        target: '_blank',
      },
      {
        title: 'Pricing',
        to: 'front-pages-pricing',
        target: '_blank',
      },
      {
        title: 'Payment',
        to: 'front-pages-payment',
        target: '_blank',
      },
      {
        title: 'Checkout',
        to: 'front-pages-checkout',
        target: '_blank',
      },
      {
        title: 'Help Center',
        to: 'front-pages-help-center',
        target: '_blank',
      },
    ],
  },
]
