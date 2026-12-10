<!-- src/components/promotions/PromotionsList.vue -->
<template>
  <v-container fluid class="pa-3 pa-sm-6">
    <Breadcrumbs />

    <ContentHeader>
      <h1 class="text-h5 font-weight-bold">Promotion rules management</h1>
      <template #right>
        <div v-if="!mobile && !uxTestMode" class="bulk-csv-wrapper">
          <v-chip
            size="x-small"
            color="warning"
            variant="tonal"
            label
            prepend-icon="mdi-flask-outline"
            class="bulk-csv-badge"
          >Exploring</v-chip>
          <div class="bulk-csv-box">
            <v-icon color="warning" size="18" class="bulk-csv-icon">mdi-table-arrow-right</v-icon>
            <div class="bulk-csv-labels">
              <span class="bulk-csv-title">Bulk Data</span>
              <span class="bulk-csv-subtitle">CSV import / export</span>
            </div>
            <v-divider vertical class="bulk-csv-divider" />
            <v-btn variant="outlined" size="small" class="px-3" prepend-icon="mdi-download" @click="exportCSV">Export</v-btn>
            <v-btn variant="outlined" size="small" class="px-3" prepend-icon="mdi-upload" @click="csvImportOpen = true">Import</v-btn>
          </div>
        </div>
        <PageActionBtn @click="openNewRule">New Rule</PageActionBtn>
      </template>
    </ContentHeader>

    <div v-if="!serbiaMode" class="d-flex align-center flex-wrap search-row">
      <div class="list-search">
        <TextInput
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          placeholder="Search in all columns"
          hide-details
        />
      </div>
      <v-btn
        variant="outlined"
        :append-icon="filtersOpen ? 'mdi-chevron-up' : 'mdi-chevron-down'"
        data-testid="toggle-filters"
        @click="filtersOpen = !filtersOpen"
      >
        Filters
        <v-chip v-if="appliedConditions.length" size="x-small" class="ml-2 tab-count">{{ appliedConditions.length }}</v-chip>
      </v-btn>
      <a
        class="mr-2 clickable-link"
        :class="canSaveFilter ? 'text-primary' : 'text-disabled'"
        data-testid="save-filter"
        @click="openSaveFilter"
      >Save filter</a>
      <v-chip
        v-if="appliedSavedFilter"
        class="mr-1"
        color="primary"
        closable
        size="small"
        data-testid="applied-saved-filter"
        @click:close="applySavedFilter(null)"
      >{{ appliedSavedFilter.name }}</v-chip>
      <v-tooltip location="bottom" text="Apply filter">
        <template #activator="{ props: tipProps }">
          <v-btn
            v-bind="tipProps"
            icon="mdi-tag-multiple-outline"
            variant="plain"
            aria-label="Apply filter"
            data-testid="apply-filter"
            @click="selectFilterOpen = true"
          />
        </template>
      </v-tooltip>
    </div>

    <v-expand-transition>
      <div v-if="filtersOpen && !serbiaMode" class="mb-6">
        <PromotionFilterBuilder
          v-model="conditions"
          :fields="filterFields"
          :recent-key="`promotion-rules-list${basePath}_recent_filters`"
        />
      </div>
    </v-expand-transition>

    <v-card border elevation="0" class="list-card pa-4 pa-sm-6">
      <v-tabs v-model="activeTab" color="primary" density="comfortable" hide-slider class="status-tabs mb-4">
        <v-tab v-if="!serbiaMode" value="all">All</v-tab>
        <v-tab value="active">Active <v-chip size="x-small" class="ml-2 tab-count">{{ activeItems.length }}</v-chip></v-tab>
        <v-tab value="paused">Paused <v-chip size="x-small" class="ml-2 tab-count">{{ pausedItems.length }}</v-chip></v-tab>
        <v-tab value="draft">Draft <v-chip size="x-small" class="ml-2 tab-count">{{ draftItems.length }}</v-chip></v-tab>
        <v-tab value="ended">Ended <v-chip size="x-small" class="ml-2 tab-count">{{ endedItems.length }}</v-chip></v-tab>
        <v-tab v-if="!uxTestVariant" value="archived">Archived <v-chip size="x-small" class="ml-2 tab-count">{{ archivedItems.length }}</v-chip></v-tab>
      </v-tabs>

    <!-- Bulk actions toolbar -->
    <v-card
      v-if="selected.length && !serbiaMode"
      border
      elevation="0"
      class="pa-3 mb-3 bulk-toolbar"
    >
      <div class="d-flex align-center justify-space-between flex-wrap" style="gap: 8px">
        <div class="d-flex align-center" style="gap: 8px">
          <v-icon color="green-darken-2" size="20">mdi-check-circle</v-icon>
          <span class="font-weight-medium text-green-darken-2">{{ selected.length }} rule{{ selected.length > 1 ? 's' : '' }} selected</span>
          <v-btn variant="text" size="small" color="green-darken-2" @click="selected = []">
            <v-icon size="16" class="mr-1">mdi-close</v-icon>Clear
          </v-btn>
        </div>
        <div class="d-flex align-center flex-wrap" style="gap: 8px">
          <template v-if="activeTab !== 'ended' && activeTab !== 'archived'">
            <v-btn
              v-if="activeTab === 'draft' || activeTab === 'paused'"
              size="small"
              color="success"
              @click="bulkActivate"
            >
              <v-icon size="16" class="mr-1">mdi-lightning-bolt-outline</v-icon>Activate
            </v-btn>
            <v-btn
              v-if="activeTab === 'active' && !serbiaMode"
              size="small"
              variant="outlined"
              color="warning"
              @click="bulkPause"
            >
              <v-icon size="16" class="mr-1">mdi-pause</v-icon>Pause
            </v-btn>
          </template>
          <v-btn v-if="activeTab === 'active'" size="small" variant="outlined" color="error" @click="openBulkEnd">
            <v-icon size="16" class="mr-1">mdi-stop-circle-outline</v-icon>End
          </v-btn>
          <v-btn v-if="!uxTestMode" size="small" variant="outlined" @click="bulkDuplicate">
            <v-icon size="16" class="mr-1">mdi-content-copy</v-icon>Duplicate
          </v-btn>
          <v-btn v-if="activeTab === 'draft'" size="small" variant="outlined" color="error" @click="openBulkDelete">
            <v-icon size="16" class="mr-1">mdi-delete</v-icon>Delete
          </v-btn>
          <v-btn v-if="activeTab === 'ended' && !serbiaMode" size="small" variant="outlined" @click="openBulkArchive">
            <v-icon size="16" class="mr-1">mdi-archive-outline</v-icon>Archive
          </v-btn>
        </div>
      </div>
    </v-card>

    <!-- Draft tab banner -->
    <v-alert v-if="activeTab === 'draft'" color="grey" variant="tonal" density="compact" class="mb-3" icon="mdi-pencil-outline">
      Rules in draft are not applied at checkout. Activate them when ready to go live.
    </v-alert>

    <!-- Ended tab banner -->
    <v-alert v-if="activeTab === 'ended'" color="grey" variant="tonal" density="compact" class="mb-3" icon="mdi-history">
      Rules whose end date has passed. These rules are no longer applied at checkout.
    </v-alert>

    <!-- Archived tab banner -->
    <v-alert v-if="activeTab === 'archived'" color="grey" variant="tonal" density="compact" class="mb-3" icon="mdi-archive-outline">
      Archived rules are hidden from all other views and cannot be changed or restored. Ended rules are archived automatically one year after their end date.
    </v-alert>

    <!-- Shared table for all tabs -->
    <div>
      <v-data-table
        v-model="selected"
        :headers="headers"
        :items="tabItems"
        :loading="store.loading"
        item-value="id"
        :show-select="activeTab !== 'archived' && !serbiaMode"
        hover
        class="rules-table"
      >
        <template v-if="!mobile" #top>
          <div class="d-flex align-center">
            <v-tooltip location="bottom" text="Choose columns">
              <template #activator="{ props: tipProps }">
                <v-btn
                  v-bind="tipProps"
                  icon="mdi-view-column-outline"
                  variant="plain"
                  aria-label="Choose columns"
                  data-testid="choose-columns"
                  @click="columnDialogOpen = true"
                />
              </template>
            </v-tooltip>
          </div>
        </template>

        <template #item.name="{ item }">
          <div class="d-flex align-center gap-2">
            <RouterLink :to="`${basePath}/promotions/${item.id}/edit`" class="rule-name-link font-weight-medium">{{ item.name }}</RouterLink>
            <ConflictBadge
              v-if="!uxTestMode && conflictsMap.get(item.id)?.length"
              :conflicts="conflictsMap.get(item.id)"
            />
            <ConflictBadge
              v-if="collisionsMap.get(item.id)?.length"
              :conflicts="collisionsMap.get(item.id)"
            />
          </div>
        </template>

        <template #item.type="{ item }">
          <v-tooltip :text="typeLabel(item.type)" location="top">
            <template #activator="{ props }">
              <v-chip
                v-bind="props"
                color="default"
                variant="tonal"
                size="small"
                label
              >
                <v-icon size="14">{{ typeIcon(item.type) }}</v-icon>
              </v-chip>
            </template>
          </v-tooltip>
        </template>

        <template #item.status="{ item }">
          <StatusBadge :status="item.status" class="status-pill" />
        </template>

        <template #item.performance="{ item }">
          <span v-if="item.performance !== undefined" class="font-weight-bold text-success">{{ item.performance }}%</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>

        <template #item.revenue="{ item }">
          <span v-if="item.revenue" class="text-success">{{ item.revenue }}</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>

        <template #item.archivedAt="{ item }">
          <span class="text-caption">{{ item.archivedAt ? formatDate(item.archivedAt) : '—' }}</span>
          <div class="text-caption text-medium-emphasis">{{ item.archivedBy === 'Automatic' ? 'Automatically' : item.archivedBy }}</div>
        </template>

        <template #item.createdBy="{ item }">
          <span class="text-caption text-medium-emphasis">{{ item.createdBy ?? '—' }}</span>
        </template>

        <template #item.tags="{ item }">
          <div class="d-flex flex-wrap py-1" style="gap: 6px">
            <template v-if="(item.tags ?? []).length">
              <v-chip
                v-for="tagId in item.tags"
                :key="tagId"
                size="x-small"
                label
                variant="outlined"
              >
                {{ tagsStore.items.find(t => t.id === tagId)?.name ?? tagId }}
              </v-chip>
            </template>
            <span v-else class="text-caption text-medium-emphasis">—</span>
          </div>
        </template>

        <template #item.internalTags="{ item }">
          <div class="d-flex flex-wrap py-1" style="gap: 6px">
            <template v-if="(item.internalTags ?? []).length">
              <v-chip
                v-for="tagId in item.internalTags"
                :key="tagId"
                color="success"
                size="x-small"
                label
                variant="tonal"
              >
                {{ internalTagsStore.items.find(t => t.id === tagId)?.name ?? tagId }}
              </v-chip>
            </template>
            <span v-else class="text-caption text-medium-emphasis">—</span>
          </div>
        </template>

        <template #item.couponId="{ item }">
          <v-chip v-if="item.couponId" size="small" variant="tonal" label class="erp-chip">{{ item.couponId }}</v-chip>
          <span v-else class="text-caption text-medium-emphasis">—</span>
        </template>

        <template #item.startDate="{ item }">
          <span class="text-caption" :class="item.startDate ? '' : 'text-medium-emphasis'">{{ item.startDate ? formatDate(item.startDate) : '—' }}</span>
        </template>

        <template #item.endDate="{ item }">
          <span class="text-caption" :class="item.endDate ? '' : 'text-medium-emphasis'">{{ item.endDate ? formatDate(item.endDate) : '—' }}</span>
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex align-center justify-end">
          <v-btn
            v-if="item.status !== 'archived' && item.status !== 'ended'"
            icon="mdi-pencil"
            variant="text"
            size="small"
            color="medium-emphasis"
            :to="`${basePath}/promotions/${item.id}/edit`"
          />
          <v-btn
            v-if="item.status === 'archived' || item.status === 'ended'"
            icon="mdi-eye-outline"
            variant="text"
            size="small"
            color="medium-emphasis"
            aria-label="View detail"
            :to="`${basePath}/promotions/${item.id}/edit`"
          />
          <v-btn
            v-if="item.status === 'active'"
            icon="mdi-pause-circle-outline"
            variant="text"
            size="small"
            color="medium-emphasis"
            aria-label="Pause"
            data-testid="pause-btn"
            @click="openPause(item)"
          />
          <v-btn
            v-if="item.status === 'paused'"
            icon="mdi-play-circle-outline"
            variant="text"
            size="small"
            color="medium-emphasis"
            aria-label="Resume"
            data-testid="resume-btn"
            @click="openResume(item)"
          />
          <v-btn
            v-if="item.status === 'ended' && uxTestMode"
            icon="mdi-archive-outline"
            variant="text"
            size="small"
            color="medium-emphasis"
            aria-label="Archive"
            data-testid="archive-btn"
            @click="openArchive(item)"
          />
          <v-menu v-if="item.status !== 'archived' && !(item.status === 'ended' && uxTestMode)">
            <template #activator="{ props: menuProps }">
              <v-btn
                icon="mdi-dots-vertical"
                variant="text"
                size="small"
                data-testid="row-actions"
                v-bind="menuProps"
              />
            </template>
            <v-list density="compact" min-width="180">
              <v-list-item v-if="item.status !== 'ended'" prepend-icon="mdi-pencil" title="Edit" :to="`${basePath}/promotions/${item.id}/edit`" />
              <v-list-item v-if="!uxTestMode" prepend-icon="mdi-content-copy" title="Duplicate" @click="duplicateRule(item.id)" />
              <template v-if="item.status !== 'ended'">
                <v-list-item
                  v-if="!serbiaMode && item.status === 'draft'"
                  prepend-icon="mdi-lightning-bolt-outline"
                  title="Activate"
                  :disabled="!item.startDate || !item.endDate"
                  @click="activateRule(item.id)"
                />
                <v-list-item
                  v-if="item.status === 'active' || item.status === 'scheduled'"
                  prepend-icon="mdi-stop-circle-outline"
                  title="End"
                  @click="openEnd(item)"
                />
                <template v-if="item.status === 'draft'">
                  <v-divider />
                  <v-list-item
                    prepend-icon="mdi-delete"
                    title="Delete"
                    class="text-error"
                    @click="openDelete(item)"
                  />
                </template>
              </template>
              <template v-if="item.status === 'ended'">
                <v-divider />
                <v-list-item
                  prepend-icon="mdi-archive-outline"
                  title="Archive"
                  @click="openArchive(item)"
                />
              </template>
            </v-list>
          </v-menu>
          </div>
        </template>

        <template #no-data>
          <div class="text-center pa-8 text-medium-emphasis">No promotion rules found</div>
        </template>
      </v-data-table>
    </div>
    </v-card>

    <ConfirmModal ref="deleteModal" confirm-text="Delete" confirm-color="error" :loading="deleting">
      <template #header>Delete promotion rule?</template>
      <template #body>
        This action cannot be undone. The rule <strong>{{ deletingItem?.name }}</strong> will be permanently deleted.
      </template>
    </ConfirmModal>
    <ConfirmModal ref="bulkDeleteModal" confirm-text="Delete" confirm-color="error" :loading="store.loading">
      <template #header>Delete {{ selected.length }} rule{{ selected.length > 1 ? 's' : '' }}?</template>
      <template #body>
        This action cannot be undone. The selected {{ selected.length }} rule{{ selected.length > 1 ? 's' : '' }} will be permanently deleted.
      </template>
    </ConfirmModal>
    <ConfirmModal ref="archiveModal" confirm-text="Archive" confirm-color="primary" :loading="archiving">
      <template #header>Archive promotion rule?</template>
      <template #body>
        <strong>{{ archivingItem?.name }}</strong> will move to the Archived tab and be hidden from all other views. You can undo it for 1 minute.
      </template>
    </ConfirmModal>
    <ConfirmModal ref="pauseModal" confirm-text="Pause" confirm-color="primary" :loading="pausing">
      <template #header>Pause promotion rule?</template>
      <template #body>
        <strong>{{ pausingItem?.name }}</strong> will stop applying now ({{ pauseNowLabel }}) and stay paused until its end on {{ pausingItem ? formatRuleEnd(pausingItem) : '' }}. You can resume it from the Paused tab.
      </template>
    </ConfirmModal>
    <ConfirmModal ref="resumeModal" confirm-text="Resume" confirm-color="primary" :loading="resuming">
      <template #header>Resume promotion rule?</template>
      <template #body>
        The pause of <strong>{{ resumingItem?.name }}</strong> will end now ({{ pauseNowLabel }}) and the rule will apply again. The pause end is set to now.
      </template>
    </ConfirmModal>
    <ConfirmModal ref="bulkArchiveModal" confirm-text="Archive" confirm-color="primary" :loading="store.loading">
      <template #header>Archive {{ selected.length }} rule{{ selected.length > 1 ? 's' : '' }}?</template>
      <template #body>
        The selected {{ selected.length }} rule{{ selected.length > 1 ? 's' : '' }} will move to the Archived tab and be hidden from all other views. This can't be undone here.
      </template>
    </ConfirmModal>
    <ConfirmModal ref="endModal" confirm-text="End" confirm-color="error" :loading="ending">
      <template #header>End promotion rule?</template>
      <template #body>
        This action cannot be undone. <strong>{{ endingItem?.name }}</strong>'s end date will be automatically changed to today.
      </template>
    </ConfirmModal>
    <ConfirmModal ref="bulkEndModal" confirm-text="End" confirm-color="error" :loading="store.loading">
      <template #header>End {{ selected.length }} rule{{ selected.length > 1 ? 's' : '' }}?</template>
      <template #body>
        This action cannot be undone. The end date of the selected {{ selected.length }} rule{{ selected.length > 1 ? 's' : '' }} will be automatically changed to today.
      </template>
    </ConfirmModal>
    <ColumnSelectDialog
      v-model="columnDialogOpen"
      :columns="selectableHeaders"
      :selected="selectedSelectableKeys"
      @submit="applyColumns"
    />

    <SavedFilterSelectDialog
      v-model="selectFilterOpen"
      :mine="savedFilters.mine.value"
      :shared="savedFilters.shared.value"
      :selected-id="appliedSavedFilter?.id ?? null"
      @submit="applySavedFilter"
      @edit="openEditFilter"
      @remove="removeSavedFilter"
    />
    <SavedFilterFormDialog
      v-model="saveFilterOpen"
      :filter="editingFilter"
      :groups="SHAREABLE_GROUPS"
      @submit="submitSavedFilter"
    />

    <CsvImportDialog v-if="!uxTestMode" v-model="csvImportOpen" @import="onCSVImport" />

    <!-- New rule dialog -->
    <v-dialog v-model="newRuleDialogOpen" max-width="560" scrollable>
      <v-card>
        <v-card-title class="text-h6 pa-5 pb-3 d-flex align-center">
          <span>{{ newRuleStep === 'choose' ? 'New promotion rule' : 'Choose a template' }}</span>
          <v-spacer />
          <v-btn icon="mdi-close" size="x-small" variant="text" @click="closeNewRuleDialog" />
        </v-card-title>
        <v-divider />

        <!-- Step 1: choose mode -->
        <v-card-text v-if="newRuleStep === 'choose'" class="pa-5">
          <div class="new-rule-choices">
            <v-card border elevation="0" class="pa-4 new-rule-option" @click="router.push(`${basePath}/promotions/new`); newRuleDialogOpen = false">
              <div class="new-rule-option-inner">
                <v-avatar color="primary" variant="tonal" size="44">
                  <v-icon color="primary" size="24">mdi-plus</v-icon>
                </v-avatar>
                <div>
                  <div class="text-body-1 font-weight-bold">Start from scratch</div>
                  <div class="text-body-2 text-medium-emphasis">Build a new rule with a blank form</div>
                </div>
              </div>
            </v-card>
            <v-card border elevation="0" class="pa-4 new-rule-option" @click="newRuleStep = 'template'">
              <div class="new-rule-option-inner">
                <v-avatar color="success" variant="tonal" size="44">
                  <v-icon color="success" size="24">mdi-file-document-outline</v-icon>
                </v-avatar>
                <div>
                  <div class="text-body-1 font-weight-bold">Start from template</div>
                  <div class="text-body-2 text-medium-emphasis">Pre-fill the form using a saved template</div>
                </div>
              </div>
            </v-card>
          </div>
        </v-card-text>

        <!-- Step 2: template picker -->
        <v-card-text v-else class="pa-4">
          <div class="tpl-filter-row mb-4">
            <v-text-field
              v-model="tplPickerSearch"
              placeholder="Search templates…"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              class="tpl-search-field"
            />
            <v-select
              v-model="tplPickerType"
              :items="tplPickerTypeItems"
              item-title="label"
              item-value="value"
              label="Type"
              variant="outlined"
              density="compact"
              hide-details
              multiple
              class="tpl-type-filter"
            />
          </div>
          <div v-if="filteredPickerTemplates.length" class="tpl-list">
            <v-card
              v-for="tpl in filteredPickerTemplates"
              :key="tpl.id"
              border
              elevation="0"
              class="pa-4 new-rule-option"
              @click="applyTemplate(tpl)"
            >
              <div class="new-rule-option-inner">
                <v-avatar :color="tplTypeColor(tpl.ruleType)" variant="tonal" size="36">
                  <v-icon :color="tplTypeColor(tpl.ruleType)" size="20">{{ tplTypeIcon(tpl.ruleType) }}</v-icon>
                </v-avatar>
                <div class="flex-grow-1">
                  <div class="text-body-2 font-weight-bold">{{ tpl.label }}</div>
                  <div class="text-caption text-medium-emphasis">{{ tpl.description }}</div>
                </div>
                <v-icon color="primary" size="20">mdi-arrow-right</v-icon>
              </div>
            </v-card>
          </div>
          <v-alert v-else color="grey" variant="tonal" density="compact">No templates match.</v-alert>
        </v-card-text>

        <v-card-actions v-if="newRuleStep === 'template'" class="pa-4 pt-0">
          <v-btn variant="text" prepend-icon="mdi-arrow-left" @click="newRuleStep = 'choose'">Back</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-snackbar v-model="errorSnack" color="error" timeout="4000">{{ store.error }}</v-snackbar>
    <v-snackbar v-model="duplicateSnack" color="success" timeout="3000">Rule duplicated — added to Draft tab</v-snackbar>
    <v-snackbar v-model="bulkSnack" color="success" timeout="3000">{{ bulkSnackText }}</v-snackbar>
    <v-snackbar v-model="pauseSnack" color="success" timeout="8000" data-testid="pause-snack">{{ pauseSnackText }}</v-snackbar>
    <v-snackbar v-model="resumeSnack" color="success" timeout="60000" data-testid="resume-snack">
      {{ resumeSnackText }}
      <template #actions>
        <v-btn variant="text" @click="undoResume">Undo</v-btn>
      </template>
    </v-snackbar>
    <v-snackbar v-model="archiveSnack" color="success" timeout="60000">
      Rule archived. You can undo it for 1 minute.
      <template #actions>
        <v-btn variant="text" @click="undoArchive">Undo</v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDisplay } from 'vuetify'
import { usePromotionsStore } from '../../stores/promotions'
import { useStackingGroupsStore } from '../../stores/stackingGroups'
import { useTagsStore } from '../../stores/tags'
import { useInternalTagsStore } from '../../stores/internalTags'
import { useTemplatesStore } from '../../stores/templates'
import StatusBadge from '../shared/StatusBadge.vue'
import PageActionBtn from '../_common/PageActionBtn.vue'
import ConfirmModal from '../_common/ConfirmModal.vue'
import ContentHeader from '../_common/ContentHeader.vue'
import Breadcrumbs from '../_common/Breadcrumbs.vue'
import TextInput from '../_common/TextInput.vue'
import { detectConflicts } from '../../utils/ruleConflictDetector'
import { findCollisions, withConditionOverrides } from '../../utils/promotionCollisions'
import { serbiaConditionOverrides } from '../../mock/seed'
import ColumnSelectDialog from '../_common/ColumnSelectDialog.vue'
import { useColumnSelect } from '../../composables/useColumnSelect'
import PromotionFilterBuilder from './PromotionFilterBuilder.vue'
import SavedFilterFormDialog from './SavedFilterFormDialog.vue'
import SavedFilterSelectDialog from './SavedFilterSelectDialog.vue'
import { useSavedFilters, SHAREABLE_GROUPS, CURRENT_USER } from '../../composables/useSavedFilters'
import { DEFAULT_END_TIME, formatDateTime, formatRuleEnd, nowParts } from '../../utils/ruleDateTime.js'
import { isConditionComplete, matchesConditions } from '../../utils/promotionFilters'
import ConflictBadge from './ConflictBadge.vue'
import CsvImportDialog from './CsvImportDialog.vue'
import { downloadCSV, exportRulesToCSV } from '../../utils/csvRuleImportExport'
const router = useRouter()
const route = useRoute()
const uxTestMode = computed(() => route.path.startsWith('/uxtest') || route.path.startsWith('/serbia'))
const uxTestVariant = computed(() => route.path.startsWith('/uxtest'))
const serbiaMode = computed(() => route.path.startsWith('/serbia'))
const basePath = computed(() => route.path.startsWith('/uxtest') ? '/uxtest' : route.path.startsWith('/serbia') ? '/serbia' : '')
const store = usePromotionsStore()
const templatesStore = useTemplatesStore()

// ── New rule dialog ───────────────────────────────────────────────────────────
const newRuleDialogOpen = ref(false)
const newRuleStep = ref('choose')
const tplPickerSearch = ref('')
const tplPickerType = ref([])

const tplPickerTypeItems = [
  { value: 'discount',      label: 'Standard discount' },
  { value: 'step_discount', label: 'Step discount' },
  { value: 'multi_buy',     label: 'Multi-buy' },
  { value: 'gift',          label: 'Free gift' },
]

watch(newRuleDialogOpen, v => {
  if (v) {
    newRuleStep.value = 'choose'
    tplPickerSearch.value = ''
    tplPickerType.value = []
    if (!templatesStore.items.length) templatesStore.fetchAll()
  }
})

function closeNewRuleDialog() {
  newRuleDialogOpen.value = false
}

function openNewRule() {
  if (serbiaMode.value) {
    router.push(`${basePath.value}/promotions/new`)
  } else {
    newRuleDialogOpen.value = true
  }
}

const filteredPickerTemplates = computed(() => {
  const q = tplPickerSearch.value.toLowerCase()
  const base = uxTestMode.value
    ? templatesStore.items.filter(t => templatesStore.sessionIds.has(t.id))
    : templatesStore.items
  return base
    .filter(t => !tplPickerType.value.length || tplPickerType.value.includes(t.ruleType))
    .filter(t => !q || t.label.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q))
})

function tplTypeColor(type) {
  return { discount: 'orange-darken-2', step_discount: 'green-darken-2', multi_buy: 'blue-darken-2', gift: 'purple-darken-2' }[type] ?? 'grey-darken-1'
}

function tplTypeIcon(type) {
  return { discount: 'mdi-tag-outline', step_discount: 'mdi-stairs', multi_buy: 'mdi-package-variant', gift: 'mdi-gift' }[type] ?? 'mdi-tag-outline'
}

function applyTemplate(tpl) {
  store.resetDraft()
  if (tpl.ruleSnapshot) {
    Object.assign(store.formDraft, tpl.ruleSnapshot, { name: tpl.label, status: 'draft', startDate: null, endDate: null })
  } else {
    Object.assign(store.formDraft, {
      type: tpl.ruleType ?? 'discount',
      value: tpl.defaultValue ?? '',
      valueUnit: tpl.defaultValueUnit ?? '%',
      conditions: tpl.defaultConditions ? [...tpl.defaultConditions] : [],
      name: tpl.label,
    })
  }
  newRuleDialogOpen.value = false
  router.push({ path: `${basePath.value}/promotions/new`, query: { fromTemplate: '1' } })
}

function onRowClick(event, { item }) {
  // Skip navigation when clicking checkbox or the actions menu
  if (event.target.closest('.v-selection-control') || event.target.closest('[data-testid="row-actions"]')) return
  router.push(`${basePath.value}/promotions/${item.id}/edit`)
}
const sgStore = useStackingGroupsStore()
const tagsStore = useTagsStore()
const internalTagsStore = useInternalTagsStore()
const { mobile } = useDisplay()

const conflictsMap = computed(() => detectConflicts(store.items))

const collisionsMap = computed(() => {
  const map = new Map()
  const rules = serbiaMode.value ? withConditionOverrides(store.items, serbiaConditionOverrides) : store.items
  rules.forEach((rule) => {
    if (!['active', 'scheduled'].includes(rule.status)) return
    const collisions = findCollisions(rule, rules, rule.id)
    if (collisions.length) map.set(rule.id, [{ message: `Conflicts with: ${collisions.map((c) => c.rule.name).join(', ')}` }])
  })
  return map
})

const search = ref('')
const VALID_TABS = ['all', 'active', 'paused', 'draft', 'ended', 'archived']
const activeTab = ref(
  VALID_TABS.includes(route.query.tab) &&
  !(route.path.startsWith('/serbia') && route.query.tab === 'all') &&
  !(uxTestVariant.value && route.query.tab === 'archived')
    ? route.query.tab
    : 'active'
)
const filtersOpen = ref(false)
const conditions = ref([])
const appliedConditions = computed(() => conditions.value.filter(isConditionComplete))
const deleteModal = ref(null)
const bulkDeleteModal = ref(null)
const deletingItem = ref(null)
const deleting = ref(false)
const archiveModal = ref(null)
const bulkArchiveModal = ref(null)
const archivingItem = ref(null)
const archiving = ref(false)
const endModal = ref(null)
const bulkEndModal = ref(null)
const endingItem = ref(null)
const ending = ref(false)
const selected = ref([])

watch(activeTab, () => {
  selected.value = []
})

const csvImportOpen = ref(false)
const duplicateSnack = ref(false)
const archiveSnack = ref(false)
const lastArchivedId = ref(null)
const bulkSnack = ref(false)
const bulkSnackText = ref('')

// Serbia only ever shows discount-type rules
const scopedItems = computed(() =>
  serbiaMode.value ? store.items.filter(r => r.type === 'discount') : store.items
)

// Tab computed lists
const endedItems = computed(() =>
  applyFiltersAll(scopedItems.value.filter(r => r.status === 'ended'))
)
const activeItems = computed(() =>
  applyFiltersAll(scopedItems.value.filter(r => r.status === 'active' || r.status === 'scheduled'))
)
const pausedItems = computed(() =>
  applyFiltersAll(scopedItems.value.filter(r => r.status === 'paused'))
)
const draftItems = computed(() =>
  applyFiltersAll(scopedItems.value.filter(r => r.status === 'draft'))
)
const archivedItems = computed(() =>
  applyFiltersAll(scopedItems.value.filter(r => r.status === 'archived'))
)

function applyFiltersAll(rules) {
  return applyFilters(rules)
}

const statusFilterIncludesArchived = computed(() =>
  appliedConditions.value.some(c => c.field === 'status' && c.values.includes('archived')),
)
const allItems = computed(() =>
  applyFiltersAll(scopedItems.value.filter(r => r.status !== 'archived' || statusFilterIncludesArchived.value)),
)

const TAB_STATUSES = {
  active: ['active', 'scheduled'],
  paused: ['paused'],
  draft: ['draft'],
  ended: ['ended'],
  archived: ['archived'],
}

watch(appliedConditions, () => {
  if (activeTab.value === 'all') return
  const status = appliedConditions.value.find(c => c.field === 'status')
  if (status && status.values.some(v => !TAB_STATUSES[activeTab.value].includes(v))) activeTab.value = 'all'
})

const tabItems = computed(() => {
  if (activeTab.value === 'all') return allItems.value
  if (activeTab.value === 'paused') return pausedItems.value
  if (activeTab.value === 'draft') return draftItems.value
  if (activeTab.value === 'ended') return endedItems.value
  if (activeTab.value === 'archived') return archivedItems.value
  return activeItems.value
})

// ── Extra filters ──────────────────────────────────────────────────────────

const TYPE_LABELS = {
  discount: 'Discount',
  gift: 'Gift',
  multi_buy: 'Multi-buy',
  step_discount: 'Step discount',
}
const TYPE_ICONS = {
  discount:      'mdi-tag-outline',
  step_discount: 'mdi-stairs',
  multi_buy:     'mdi-package-variant',
  gift:          'mdi-gift',
}
function typeLabel(t) { return TYPE_LABELS[t] ?? t }
function typeIcon(t)  { return TYPE_ICONS[t]  ?? 'mdi-tag-outline' }

const STATUS_LABELS = {
  active: 'Active',
  scheduled: 'Scheduled',
  paused: 'Paused',
  draft: 'Draft',
  ended: 'Ended',
  archived: 'Archived',
}

const filterFields = computed(() => [
  { key: 'createdAt', label: 'Created at', operator: 'is', type: 'date' },
  { key: 'validIn', label: 'Date valid', operator: 'is', type: 'date' },
  {
    key: 'createdBy',
    label: 'Created by',
    operator: 'is any of',
    items: [...new Set(store.items.map(r => r.createdBy).filter(Boolean))].sort().map(c => ({ title: c, value: c })),
  },
  {
    key: 'status',
    label: 'Status',
    operator: 'is any of',
    items: Object.entries(STATUS_LABELS)
      .filter(([value]) => scopedItems.value.some(r => r.status === value))
      .map(([value, title]) => ({ title, value })),
  },
  {
    key: 'type',
    label: 'Type',
    operator: 'is any of',
    items: [...new Set(store.items.map(r => r.type))].sort().map(t => ({ title: typeLabel(t), value: t })),
  },
])

function applyFilters(rules) {
  let result = rules
  if (search.value.trim()) {
    const q = search.value.toLowerCase()
    result = result.filter(r => {
      const tagNames = (r.tags ?? []).map(id => tagsStore.items.find(t => t.id === id)?.name ?? '').join(' ')
      const internalTagNames = (r.internalTags ?? []).map(id => internalTagsStore.items.find(t => t.id === id)?.name ?? '').join(' ')
      const groupName = sgStore.items.find(g => g.id === r.stackingGroupId)?.name ?? ''
      return (
        r.name.toLowerCase().includes(q) ||
        (r.description ?? '').toLowerCase().includes(q) ||
        (TYPE_LABELS[r.type] ?? r.type).toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        (r.createdBy ?? '').toLowerCase().includes(q) ||
        (r.startDate ?? '').includes(q) ||
        (r.endDate ?? '').includes(q) ||
        (r.startDate ? formatDate(r.startDate) : '').includes(q.replaceAll('.', '/')) ||
        (r.endDate ? formatDate(r.endDate) : '').includes(q.replaceAll('.', '/')) ||
        tagNames.toLowerCase().includes(q) ||
        internalTagNames.toLowerCase().includes(q) ||
        groupName.toLowerCase().includes(q)
      )
    })
  }
  if (!appliedConditions.value.length) return result
  return result.filter(r => matchesConditions(r, appliedConditions.value))
}

// ── Saved filters ──────────────────────────────────────────────────────────
const savedFilters = useSavedFilters({
  storageKey: computed(() => `promotion-rules-list${basePath.value}_filters`),
})
const appliedSavedFilter = ref(null)
const selectFilterOpen = ref(false)
const saveFilterOpen = ref(false)
const editingFilter = ref(null)

const canSaveFilter = computed(() => !!search.value.trim() || appliedConditions.value.length > 0)

watch([search, appliedConditions], () => {
  if (!canSaveFilter.value) appliedSavedFilter.value = null
})

function currentFilterOptions() {
  return {
    search: search.value.trim(),
    conditions: appliedConditions.value.map(({ field, values, dateMode, from, to }) => ({
      field, values: [...values], dateMode, from, to,
    })),
  }
}

function applySavedFilter(filter) {
  appliedSavedFilter.value = filter ?? null
  if (!filter) {
    search.value = ''
    conditions.value = []
    return
  }
  const available = filterFields.value.map(f => f.key)
  search.value = filter.options.search ?? ''
  conditions.value = filter.options.conditions
    .filter(c => available.includes(c.field))
    .map((c, i) => ({ ...c, id: `saved-${filter.id}-${i}` }))
  filtersOpen.value = conditions.value.length > 0
}

function openSaveFilter() {
  if (!canSaveFilter.value) return
  editingFilter.value = null
  saveFilterOpen.value = true
}

function openEditFilter(filter) {
  editingFilter.value = filter
  saveFilterOpen.value = true
}

function submitSavedFilter({ name, sharedGroups }) {
  const payload = { name, sharedGroups, options: currentFilterOptions() }
  const saved = editingFilter.value
    ? savedFilters.update(editingFilter.value.id, payload)
    : savedFilters.save(payload)
  if (saved) appliedSavedFilter.value = saved
  editingFilter.value = null
  bulkSnackText.value = 'Filter saved'
  bulkSnack.value = true
}

function removeSavedFilter(filter) {
  savedFilters.remove(filter.id)
  if (appliedSavedFilter.value?.id === filter.id) appliedSavedFilter.value = null
  bulkSnackText.value = 'Filter removed'
  bulkSnack.value = true
}

function exportCSV() {
  downloadCSV(exportRulesToCSV(store.items), 'promotions.csv')
}

async function onCSVImport(rules) {
  try {
    await store.importFromCSV(rules)
  } catch {
    // store.error is set
  }
}

const errorSnack = computed({ get: () => !!store.error, set: () => {} })

const allHeaders = computed(() => [
  { title: 'Name', key: 'name', sortable: true, hiddenForColumnSelect: true },
  ...(mobile.value ? [] : [
    { title: 'Type', key: 'type', width: '72px' },
    { title: 'Status', key: 'status' },
    { title: 'Created by', key: 'createdBy' },
    ...(serbiaMode.value ? [
      { title: 'Coupon code', key: 'couponId' },
    ] : [
      { title: 'Action Labels', key: 'tags', sortable: false },
      { title: 'Internal Tags', key: 'internalTags', sortable: false },
    ]),
    { title: 'Starts', key: 'startDate' },
    { title: 'Ends', key: 'endDate' },
    ...(activeTab.value === 'archived' ? [{ title: 'Archived', key: 'archivedAt' }] : []),
  ]),
  { title: '', key: 'actions', sortable: false, width: 60, hiddenForColumnSelect: true },
])

const columnDialogOpen = ref(false)
const { selectableHeaders, visibleHeaders: headers, selectedSelectableKeys, applyColumns } = useColumnSelect({
  storageKey: computed(() => `promotion-rules-list${basePath.value}_columns`),
  headers: allHeaders,
})


function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB')
}

onMounted(async () => {
  await Promise.all([store.fetchAll(), sgStore.fetchAll(), tagsStore.fetchAll(), internalTagsStore.fetchAll()])
})

async function openDelete(item) {
  deletingItem.value = item
  const confirmed = await deleteModal.value.open()
  if (!confirmed) { deletingItem.value = null; return }
  deleting.value = true
  await store.remove(item.id)
  deleting.value = false
  deletingItem.value = null
}

async function openEnd(item) {
  endingItem.value = item
  const confirmed = await endModal.value.open()
  if (!confirmed) { endingItem.value = null; return }
  ending.value = true
  const today = new Date().toISOString().split('T')[0]
  await store.updateStatus(item.id, 'ended', { endDate: today })
  ending.value = false
  endingItem.value = null
}
async function openArchive(item) {
  archivingItem.value = item
  const confirmed = await archiveModal.value.open()
  if (!confirmed) { archivingItem.value = null; return }
  archiving.value = true
  await store.updateStatus(item.id, 'archived', { archivedAt: new Date().toISOString(), archivedBy: CURRENT_USER.name })
  archiving.value = false
  archivingItem.value = null
  lastArchivedId.value = item.id
  archiveSnack.value = true
}
async function undoArchive() {
  archiveSnack.value = false
  await store.updateStatus(lastArchivedId.value, 'ended', { archivedAt: null, archivedBy: null })
  lastArchivedId.value = null
}
const pauseModal = ref(null)
const resumeModal = ref(null)
const pausingItem = ref(null)
const resumingItem = ref(null)
const pausing = ref(false)
const resuming = ref(false)
const pauseSnack = ref(false)
const pauseSnackText = ref('')
const resumeSnack = ref(false)
const resumeSnackText = ref('')
const lastResumed = ref(null)
const pauseNowLabel = ref('')

function refreshNowLabel() {
  const { date, time } = nowParts()
  pauseNowLabel.value = formatDateTime(date, time)
}

async function openPause(item) {
  pausingItem.value = item
  refreshNowLabel()
  const confirmed = await pauseModal.value.open()
  if (!confirmed) { pausingItem.value = null; return }
  pausing.value = true
  const { date, time } = nowParts()
  await store.updateStatus(item.id, 'paused', {
    pauseScheduled: true,
    pauseStart: date,
    pauseStartTime: time,
    pauseEnd: item.endDate,
    pauseEndTime: item.endTime || DEFAULT_END_TIME,
  })
  pausing.value = false
  pausingItem.value = null
  pauseSnackText.value = `Rule paused from now (${formatDateTime(date, time)}) until its end on ${formatRuleEnd(item)}.`
  pauseSnack.value = true
}

async function openResume(item) {
  resumingItem.value = item
  refreshNowLabel()
  const confirmed = await resumeModal.value.open()
  if (!confirmed) { resumingItem.value = null; return }
  resuming.value = true
  const { date, time } = nowParts()
  lastResumed.value = { id: item.id, pauseEnd: item.pauseEnd, pauseEndTime: item.pauseEndTime }
  await store.updateStatus(item.id, 'active', { pauseEnd: date, pauseEndTime: time })
  resuming.value = false
  resumingItem.value = null
  resumeSnackText.value = `Rule resumed. The pause ended now (${formatDateTime(date, time)}) and the rule applies again.`
  resumeSnack.value = true
}

async function undoResume() {
  resumeSnack.value = false
  const prev = lastResumed.value
  if (!prev) return
  await store.updateStatus(prev.id, 'paused', { pauseEnd: prev.pauseEnd, pauseEndTime: prev.pauseEndTime })
  lastResumed.value = null
}
async function activateRule(id) {
  const item = store.items.find(i => i.id === id)
  const today = new Date().toISOString().split('T')[0]
  const status = item?.startDate && item.startDate > today ? 'scheduled' : 'active'
  await store.updateStatus(id, status)
}
async function duplicateRule(id) {
  await store.duplicate(id)
  activeTab.value = 'draft'
  duplicateSnack.value = true
}

async function bulkActivate() {
  const today = new Date().toISOString().split('T')[0]
  const ids = selected.value
  const scheduledIds = ids.filter(id => {
    const item = store.items.find(i => i.id === id)
    return item?.startDate && item.startDate > today
  })
  const activeIds = ids.filter(id => !scheduledIds.includes(id))
  if (scheduledIds.length) await store.bulkUpdateStatus(scheduledIds, 'scheduled')
  if (activeIds.length) await store.bulkUpdateStatus(activeIds, 'active')
  bulkSnackText.value = `${ids.length} rule${ids.length > 1 ? 's' : ''} activated`
  selected.value = []
  activeTab.value = 'active'
  bulkSnack.value = true
}

async function bulkPause() {
  await store.bulkUpdateStatus(selected.value, 'paused')
  bulkSnackText.value = `${selected.value.length} rule${selected.value.length > 1 ? 's' : ''} paused`
  selected.value = []
  activeTab.value = 'paused'
  bulkSnack.value = true
}

async function bulkDuplicate() {
  const count = selected.value.length
  await store.bulkDuplicate(selected.value)
  bulkSnackText.value = `${count} rule${count > 1 ? 's' : ''} duplicated — added to Draft tab`
  selected.value = []
  activeTab.value = 'draft'
  bulkSnack.value = true
}

async function openBulkDelete() {
  const confirmed = await bulkDeleteModal.value.open()
  if (!confirmed) return
  const count = selected.value.length
  await store.bulkRemove(selected.value)
  bulkSnackText.value = `${count} rule${count > 1 ? 's' : ''} deleted`
  selected.value = []
  bulkSnack.value = true
}

async function openBulkEnd() {
  const confirmed = await bulkEndModal.value.open()
  if (!confirmed) return
  const count = selected.value.length
  const today = new Date().toISOString().split('T')[0]
  await store.bulkUpdateStatus(selected.value, 'ended', { endDate: today })
  bulkSnackText.value = `${count} rule${count > 1 ? 's' : ''} ended`
  selected.value = []
  activeTab.value = 'ended'
  bulkSnack.value = true
}

async function openBulkArchive() {
  const confirmed = await bulkArchiveModal.value.open()
  if (!confirmed) return
  const count = selected.value.length
  await store.bulkUpdateStatus(selected.value, 'archived')
  bulkSnackText.value = `${count} rule${count > 1 ? 's' : ''} archived`
  selected.value = []
  activeTab.value = 'archived'
  bulkSnack.value = true
}
</script>

<style scoped>
.title-row {
  gap: 12px;
}

.bulk-csv-wrapper {
  position: relative;
  padding-top: 10px;
}

.bulk-csv-badge {
  position: absolute;
  top: 0;
  left: 12px;
  z-index: 1;
  pointer-events: none;
  font-weight: 600;
  letter-spacing: 0.4px;
}

.bulk-csv-box {
  border: 1.5px dashed rgba(245, 158, 11, 0.55);
  border-radius: 8px;
  padding: 10px 14px;
  background: rgba(245, 158, 11, 0.04);
  display: flex;
  align-items: center;
  gap: 10px;
}

.bulk-csv-icon {
  opacity: 0.75;
}

.bulk-csv-labels {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin-right: 2px;
}

.bulk-csv-title {
  font-size: 11px;
  font-weight: 700;
  color: #78350f;
  line-height: 1.3;
  white-space: nowrap;
}

.bulk-csv-subtitle {
  font-size: 10px;
  color: #92400e;
  opacity: 0.7;
  line-height: 1.3;
  white-space: nowrap;
}

.bulk-csv-divider {
  height: 28px;
  opacity: 0.25;
}


.search-row {
  gap: 12px;
  margin-bottom: 16px;
}

.list-search {
  flex: 0 1 300px;
}

.list-card {
  border-radius: 8px;
}

.status-tabs {
  width: fit-content;
  max-width: 100%;
  background: rgba(var(--v-theme-on-surface), 0.04);
}
.status-tabs :deep(.v-tab) {
  min-width: 96px;
  padding: 0 24px;
  height: 48px;
}
.status-tabs :deep(.v-tab--selected) {
  background: rgba(var(--v-theme-primary), 0.12);
}
.tab-count {
  min-width: 24px;
  justify-content: center;
  border-radius: 12px;
}

.rules-table :deep(th) {
  font-weight: 600 !important;
  font-size: 1rem !important;
  color: rgba(var(--v-theme-on-surface), 0.87) !important;
  height: 56px !important;
  white-space: nowrap;
}
.rules-table :deep(td) {
  font-size: 1rem;
  height: 64px !important;
}
.status-pill {
  border-radius: 16px !important;
  padding: 0 14px;
}

.bulk-toolbar {
  background-color: #f0fdf4;
  border-color: #86efac;
}

.rule-name-link {
  color: inherit;
  text-decoration: none;
}
.rule-name-link:hover {
  color: rgb(var(--v-theme-primary));
  text-decoration: underline;
}

.new-rule-option {
  cursor: pointer;
  transition: border-color .15s, background .15s;
}
.new-rule-option:hover {
  border-color: rgb(var(--v-theme-primary)) !important;
  background: rgba(var(--v-theme-primary), 0.04);
}

.new-rule-choices {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.new-rule-option-inner {
  display: flex;
  align-items: center;
  gap: 16px;
}

.tpl-filter-row {
  display: flex;
  gap: 16px;
}

.tpl-search-field {
  flex: 1;
}

.tpl-type-filter {
  max-width: 180px;
}

.tpl-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
