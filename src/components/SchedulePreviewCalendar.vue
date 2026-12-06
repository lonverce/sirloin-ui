<template>
  <table class="schedule-calendar" :aria-label="`${year}年${month}月排班日历`">
    <thead>
      <tr>
        <th v-for="weekday in weekdays" :key="weekday" scope="col" :aria-label="`星期${weekday}`">
          {{ weekday }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(week, weekIndex) in weeks" :key="weekIndex">
        <td v-for="(day, dayIndex) in week" :key="dayIndex">
          <template v-if="day !== null">
            <time :datetime="`${monthPrefix}-${String(day.date).padStart(2, '0')}`" class="text-medium-emphasis">
              {{ day.date }}
            </time>
            <span class="shift-label">{{ day.shift.name }}</span>
            <span v-if="(day.shift.preOt ?? 0) > 0" class="shift-overtime text-medium-emphasis">
              <span class="overtime-direction">早加班</span> {{ day.shift.preOt }} 小时
            </span>
            <span v-if="(day.shift.postOt ?? 0) > 0" class="shift-overtime text-medium-emphasis">
              <span class="overtime-direction">晚加班</span> {{ day.shift.postOt }} 小时
            </span>
          </template>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { SchedulePreviewDay } from '@/utils/LorealWorkingSchedule'

const props = defineProps<{
  year: number
  month: number
  days: readonly SchedulePreviewDay[]
}>()

const weekdays = ['一', '二', '三', '四', '五', '六', '日']
const monthPrefix = computed(() => `${props.year}-${String(props.month).padStart(2, '0')}`)

const weeks = computed(() => {
  const firstWeekday = new Date(props.year, props.month - 1, 1).getDay()
  const offset = (firstWeekday + 6) % weekdays.length
  const weekCount = Math.ceil((offset + props.days.length) / weekdays.length)

  return Array.from({ length: weekCount }, (_, week) =>
    weekdays.map((_, weekday) => {
      const date = week * weekdays.length + weekday - offset + 1
      const shift = props.days[date - 1]
      return shift ? { date, shift } : null
    }),
  )
})
</script>

<style scoped>
.schedule-calendar {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 0.8125rem;
  line-height: 1.35;
}

th,
td {
  border: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
  padding: 0.25rem 0.125rem;
  text-align: center;
}

th {
  font-weight: 500;
}

td {
  height: 2.75rem;
  vertical-align: top;
}

.shift-label,
.shift-overtime {
  display: block;
  margin-top: 0.125rem;
  overflow-wrap: anywhere;
}

.shift-overtime {
  font-size: 0.75rem;
}

.overtime-direction {
  display: inline-block;
  max-width: 100%;
}
</style>
