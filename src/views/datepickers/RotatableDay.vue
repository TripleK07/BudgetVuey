<script setup>
import { ref, computed, onBeforeMount } from 'vue';
import { formattedDateDDMMM, formattedDate } from '@/helper/format.js';

const emit = defineEmits();
const currentDate = ref();

const yesterday = computed(() => {
  const prevDate = new Date(currentDate.value);
  prevDate.setDate(prevDate.getDate() - 1);
  return formattedDateDDMMM(prevDate);
});

const today = computed(() => {
  return formattedDate(currentDate.value);
});

const tomorrow = computed(() => {
  const nextDate = new Date(currentDate.value);
  nextDate.setDate(nextDate.getDate() + 1); 
  return formattedDateDDMMM(nextDate);
});

const previous = () => {
  const date = new Date(currentDate.value);
  date.setDate(date.getDate() - 1);
  currentDate.value = date;
  emit('update:day', date);
};

const next = () => {
  const date = new Date(currentDate.value);
  date.setDate(date.getDate() + 1);
  currentDate.value = date;
  emit('update:day', date);
};

onBeforeMount(() => {
  currentDate.value = new Date();
});
</script>

<template>
    <div class="day-rotator">
      <v-chip @click="previous" class="custom-chip"> 
        <VIcon size="20" icon="tabler-chevron-left"/>
        {{ yesterday }}&nbsp;&nbsp;
      </v-chip>
      
      <span class="current-date">{{ today }}</span>

      <v-chip @click="next" class="custom-chip"> 
        &nbsp;&nbsp;{{ tomorrow }}
        <VIcon size="20" icon="tabler-chevron-right"/>
      </v-chip>
    </div>
</template>
  
  <style scoped>
  .custom-chip {
    font-size: .7rem;
    padding: 13px 13px;
  }

  .current-date{
    font-size: .8rem;
    color: var(--initial-loader-color);
  }

  .day-rotator {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  span {
    margin: 0 20px;
    font-weight: bold;
  }
  </style>
  