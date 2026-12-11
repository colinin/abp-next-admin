<script lang="ts" setup>
import { Page } from '@vben/common-ui';

import { WorkdayCalendarTable } from '@abp/calendar-management';

defineOptions({
  name: 'Vben5CalendarManagementWorkdayCalendars',
});
</script>

<template>
  <Page>
    <WorkdayCalendarTable />
  </Page>
</template>
