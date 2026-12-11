<template>
  <v-card variant="outlined" class="mb-4">
    <v-card-text>
      <form @submit.prevent="emit('submit')">
        <v-row density="comfortable" class="align-end">
          <slot />
          <v-col cols="auto" class="ml-auto align-self-end">
            <v-btn
              color="warning"
              class="mr-2"
              icon="mdi-close"
              aria-label="Reset"
              data-testid="filter-reset"
              @click="emit('reset')"
            />
            <v-btn
              type="submit"
              color="primary"
              icon="mdi-magnify"
              aria-label="Search"
              data-testid="filter-search"
            />
          </v-col>
        </v-row>
      </form>
    </v-card-text>
  </v-card>
</template>

<script setup>
const emit = defineEmits(['submit', 'reset'])
</script>
