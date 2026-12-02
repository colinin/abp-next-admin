import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      title: $t('abp.__module__.title'),
      icon: 'mdi:view-list-outline',
    },
    name: 'Vben5__Module__',
    path: '/__module__',
    children: [
      {
        meta: {
          title: $t('abp.__module__.__entities__'),
          icon: 'mdi:format-list-bulleted',
        },
        name: 'Vben5__Module____Entities__',
        path: '/__module__/__entities__',
        component: () => import('#/views/__module__/__entities__/index.vue'),
      },
    ],
  },
];

export default routes;
