<script setup>
  import { formattedDateMMM, formattedDateMMMYYYY } from '@/helper/format.js'

  const emit = defineEmits()
  const currentDate = ref()
  const previousMonth = computed(() => {
      const prevDate = new Date(currentDate.value)
      prevDate.setMonth(currentDate.value.getMonth() - 1)
      return formattedDateMMM(prevDate)
  })

  const currentMonth = computed(()=>{
    return formattedDateMMMYYYY(currentDate.value)
  })

  const nextMonth = computed(() => {
      const nextDate = new Date(currentDate.value)
      nextDate.setMonth(currentDate.value.getMonth() + 1)
      return formattedDateMMM(nextDate)
  })

  const previous = () => {
    var date = new Date(currentDate.value)
    date.setMonth(date.getMonth() - 1)
    currentDate.value = date

    emit('update:month', date)
  }

  const next = () => {
    var date = new Date(currentDate.value)
    date.setMonth(date.getMonth() + 1)
    currentDate.value = date
    
    emit('update:month', date)
  }

  onBeforeMount(()=>{
    currentDate.value = new Date()
  })
</script>

<template>
    <div class="month-rotator">
      <v-chip @click="previous" class="custom-chip"> 
        <VIcon size="20" icon="tabler-chevron-left"/>
        {{ previousMonth }}&nbsp;&nbsp;
      </v-chip>
      
      <span class="current-month">{{ currentMonth }}</span>

      <v-chip @click="next" class="custom-chip"> 
        &nbsp;&nbsp;{{ nextMonth }}
        <VIcon size="20" icon="tabler-chevron-right"/>
      </v-chip>
    </div>
</template>
  
  <style scoped>
  .custom-chip {
    font-size: 1rem;
    padding: 15px 15px;
  }

  .current-month{
    font-size: 1.2rem;
    color: var(--initial-loader-color);
  }

  .month-rotator {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  span {
    margin: 0 20px;
    font-weight: bold;
  }
  </style>
  