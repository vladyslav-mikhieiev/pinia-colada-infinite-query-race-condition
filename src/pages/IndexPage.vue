<template>
  <q-page class="q-pa-md">
    <div class="text-h5 q-mb-md">Pinia Colada — useInfiniteQuery bug repro</div>

    <q-banner class="bg-amber-1 q-mb-md" rounded>
      <strong>Bug repro:</strong>
      Switch between accordions back and forth several times (Overdue ↔ Next, Today ↔ Next). After a
      few switches, getNextPageParam receives stale data from a concurrent request and corrupts
      hasNextPage for the active tab.
    </q-banner>

    <!-- Debug -->
    <div class="row q-gutter-sm q-mb-md">
      <q-badge :color="openTabName ? 'primary' : 'grey'" class="q-pa-xs">
        tab: {{ openTabName }}
      </q-badge>
      <q-badge color="teal" class="q-pa-xs">items: {{ workItems.length }}</q-badge>
      <q-badge :color="hasNextPage ? 'orange' : 'grey'" class="q-pa-xs">
        hasNextPage: {{ hasNextPage }}
      </q-badge>
      <q-badge :color="isPending ? 'red' : 'grey'" class="q-pa-xs">
        pending: {{ isPending }}
      </q-badge>
    </div>

    <!-- Accordions — same pattern as SaleLeftSidebar.vue -->
    <div style="max-width: 600px">
      <q-expansion-item
        v-for="tab in tabs"
        :key="tab.name"
        :group="ACCORDION_GROUP"
        :label="`${tab.label} (userId=${tab.userId})`"
        :default-opened="tab.name === openTabName"
        @update:model-value="(v) => onAccordionToggle(tab.name, v)"
      >
        <q-card flat>
          <q-card-section>
            <template v-if="openTabName === tab.name">
              <div v-if="isPending" class="text-center q-py-md">
                <q-spinner color="primary" size="2em" />
              </div>

              <template v-else-if="workItems.length">
                <q-list separator>
                  <q-item v-for="post in workItems" :key="post.id" dense>
                    <q-item-section>
                      <q-item-label class="text-weight-medium">#{{ post.id }}</q-item-label>
                      <q-item-label caption lines="1">{{ post.title }}</q-item-label>
                    </q-item-section>
                  </q-item>
                </q-list>

                <div class="q-mt-sm text-center">
                  <q-btn
                    v-if="hasNextPage"
                    label="Load More"
                    color="primary"
                    flat
                    no-caps
                    :loading="isLoadingMore"
                    @click="loadMoreWorks"
                  />
                  <q-badge v-else color="positive" class="q-pa-xs">All loaded</q-badge>
                </div>
              </template>

              <div v-else class="text-grey text-center q-py-sm">No data</div>
            </template>
          </q-card-section>
        </q-card>
      </q-expansion-item>
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useClientWorks } from 'src/queries/works'

const ACCORDION_GROUP = 'sidebar'

const tabs = [
  { name: 'overdue', label: 'Overdue', userId: 99 },
  { name: 'today', label: 'Today', userId: 98 },
  { name: 'next', label: 'Next', userId: 3 },
]

const TAB_USER_MAP = Object.fromEntries(tabs.map((t) => [t.name, t.userId]))

const openTabName = ref('overdue')

const worksParamsGetter = () => ({
  tab: openTabName.value,
  userId: TAB_USER_MAP[openTabName.value] ?? 1,
})

const {
  allItems: workItems,
  hasNextPage,
  isPending,
  isLoadingMore,
  loadMoreWorks,
} = useClientWorks(worksParamsGetter)

const onAccordionToggle = (tabName, opened) => {
  if (!opened) return
  openTabName.value = tabName
}
</script>
