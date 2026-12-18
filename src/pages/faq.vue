<script setup>
import { helpSections } from '@/help'

const search = ref('')
const sections = computed(() => {
  const words = search.value.toLowerCase().match(/[\p{L}\p{N}]+/gu)
  if (!words)
    return helpSections

  return helpSections.map(section => ({
    ...section,
    topics: section.topics.filter((topic) => {
      const content = [section.title, topic.title, topic.text, ...(topic.steps || [])]
        .join(' ').toLowerCase().split(/[^\p{L}\p{N}]+/u)

      return words.every(word => content.some(term => term.startsWith(word)))
    }),
  })).filter(section => section.topics.length)
})
</script>

<template>
  <div class="help">
    <h1>Help Center</h1>
    <div class="help-search">
      <VIcon icon="tabler-search" aria-hidden="true" />
      <input v-model="search" type="search" aria-label="Search help" placeholder="Search guides and FAQs">
      <button v-if="search" type="button" class="link" @click="search = ''">
        Clear
      </button>
    </div>
    <div role="status">
      <p v-if="!sections.length" class="panel">
        No topics found. Try a shorter search or clear it to see all topics.
      </p>
    </div>
    <section v-for="section in sections" :key="section.title">
      <h2>{{ section.title }}</h2>
      <div class="panel">
        <details v-for="topic in section.topics" :key="topic.title">
          <summary>
            {{ topic.title }}
            <VIcon icon="tabler-chevron-down" size="20" aria-hidden="true" />
          </summary>
          <div class="answer">
            <p>{{ topic.text }}</p>
            <ol v-if="topic.steps">
              <li v-for="step in topic.steps" :key="step">
                {{ step }}
              </li>
            </ol>
          </div>
        </details>
      </div>
    </section>
  </div>
</template>

<style scoped>
.help {
  max-width: 960px;
}
.help-search, summary {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 54px;
}
.help-search {
  margin: 20px 0;
  padding: 0 16px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid var(--line);
  border-radius: 12px;
  color: var(--quiet);
}
.help-search:focus-within {
  border-color: var(--green);
}
input {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  color: rgb(var(--v-theme-on-surface));
}
input::-webkit-search-cancel-button, summary::-webkit-details-marker {
  display: none;
}
h2 {
  margin: 24px 0 10px;
}
section .panel {
  padding-block: 2px;
}
details + details {
  border-top: 1px solid var(--line);
}
summary {
  justify-content: space-between;
  padding: 13px 0;
  cursor: pointer;
  font-weight: 600;
  list-style: none;
}
summary:hover, details[open] summary {
  color: var(--green);
}
details[open] .v-icon {
  transform: rotate(180deg);
}
.answer {
  max-width: 72ch;
  line-height: 1.65;
  padding-bottom: 18px;
  color: var(--quiet);
}
.answer p {
  margin: 0;
}
ol {
  padding-inline-start: 22px;
  margin-top: 8px;
}
li + li {
  margin-top: 6px;
}
</style>
