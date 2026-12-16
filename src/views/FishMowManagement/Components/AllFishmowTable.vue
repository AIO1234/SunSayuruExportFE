<template>
  <b-card class="mt-5">
    <b-table
      responsive
      sticky-header="65vh"
      primary-key="id"
      :items="tableItems"
      :fields="fields"
      empty-text="No Fish Mow records found"
      show-empty
    >
      <template #cell(unit_price)="{ value }">
        {{ formatAmount(value) }}
      </template>

      <template #cell(total_cost)="{ value }">
        {{ value === null ? 'N/A' : value.toFixed(2) }}
      </template>

      <template #cell(dry_weight)="{ item, value }">
        <input
          type="text"
          required
          class="form-control form-control-sm"
          :class="{ 'is-invalid': dryWeightErrors[item.id] }"
          :value="dryWeightDrafts[item.id] === undefined ? value : dryWeightDrafts[item.id]"
          :disabled="savingDryWeights[item.id]"
          :aria-label="`Dry weight in grams for Fish Mow ${item.id}`"
          :aria-invalid="dryWeightErrors[item.id] ? 'true' : null"
          :aria-describedby="dryWeightErrors[item.id] ? `dry-weight-error-${item.id}` : null"
          @input="$set(dryWeightDrafts, item.id, $event.target.value)"
          @change="saveDryWeight(item, $event.target)"
          @keydown.enter.prevent="saveDryWeight(item, $event.target)"
        >
        <div
          v-if="dryWeightErrors[item.id]"
          :id="`dry-weight-error-${item.id}`"
          class="invalid-feedback"
          role="alert"
        >
          {{ dryWeightErrors[item.id] }}
        </div>
      </template>

      <!-- <template #cell(action)="{ item }">
        <button
          type="button"
          class="btn btn-sm btn-outline-primary"
          @click.stop="openEdit(item)"
        >
          Edit
        </button>
      </template> -->
    </b-table>

    <!-- <b-modal
      id="all-fishmow-edit-modal"
      v-model="isEditOpen"
      hide-footer
      scrollable
      title="Edit Fish Mow"
      title-class="modal_title_color"
      no-close-on-backdrop
      :no-close-on-esc="isSaving"
      :hide-header-close="isSaving"
      @hidden="selectedRecord = null"
    >
      <fish-mow-edit
        v-if="selectedRecord"
        :key="selectedRecord.id"
        :record="selectedRecord"
        @saved="$emit('updated', $event)"
        @close="isEditOpen = false"
        @saving="isSaving = $event"
      />
    </b-modal> -->
  </b-card>
</template>

<script>
import { BCard, BTable } from 'bootstrap-vue'
import fishMowApi from '@/Api/Modules/fishmow'
// import FishMowEdit from './Edit.vue'

export default {
  name: 'AllFishmowTable',

  components: {
    BCard,
    BTable,
    // FishMowEdit,
  },

  props: {
    fishMowData: {
      type: Array,
      default: () => [],
    },
  },

  data() {
    return {
      selectedRecord: null,
      isEditOpen: false,
      isSaving: false,
      dryWeightDrafts: {},
      savingDryWeights: {},
      dryWeightErrors: {},
      fields: [
        {
          key: 'suplier_id',
          label: 'Supplier',
          sortable: true,
          sortByFormatted: true,
          formatter: (id, key, item) => (item.supplier ? item.supplier.name : id),
        },
        {
          key: 'status',
          label: 'Status',
          sortable: true,
        },
        {
          key: 'seafood_type',
          label: 'Seafood Type',
          sortable: true,
        },
        {
          key: 'full_fish_weight',
          label: 'Full Fish Weight(Kg)',
          sortable: true,
        },
        {
          key: 'gender',
          label: 'Male/Female',
          sortable: true,
        },
        {
          key: 'grading',
          label: 'Gradings',
          sortable: true,
        },
        {
          key: 'quality',
          label: 'Quality',
          sortable: true,
          formatter: value => value || '—',
        },
        {
          key: 'weight',
          label: 'Fish Mow Weight(g)',
          sortable: true,
        },
        {
          key: 'number_of_pieces',
          label: 'Number Of Pieces',
          sortable: true,
        },
        {
          key: 'unit_price',
          label: 'Price',
          sortable: true,
        },
        {
          key: 'total_cost',
          label: 'Total Cost',
          sortable: true,
        },
        {
          key: 'dry_weight',
          label: 'Dry Weight (g)',
          thStyle: { minWidth: '9rem' },
        },
      ],
    }
  },

  computed: {
    tableItems() {
      return this.fishMowData.map(record => ({
        ...record,
        total_cost: this.calculateTotalCost(record.unit_price, record.number_of_pieces),
      }))
    },
  },

  methods: {
    async saveDryWeight(item, input) {
      const { id } = item
      if (this.savingDryWeights[id]) return

      const value = input.value.trim()
      const dryWeight = Number(value)
      if (!/^\d+$/.test(value) || dryWeight > 99999999) {
        this.$set(this.dryWeightErrors, id, 'Enter a whole weight from 0 to 99,999,999 g.')
        return
      }

      this.$delete(this.dryWeightErrors, id)

      if (item.status === 'Dry' && item.dry_weight != null && dryWeight === Number(item.dry_weight)) {
        this.$delete(this.dryWeightDrafts, id)
        return
      }

      this.$set(this.savingDryWeights, id, true)
      try {
        const { data } = await fishMowApi.updateDryWeight(id, dryWeight)
        this.$emit('updated', data.data)
        this.$delete(this.dryWeightDrafts, id)
      } catch (error) {
        this.$set(this.dryWeightErrors, id, 'Could not save dry weight. Press Enter to retry.')
      } finally {
        this.$delete(this.savingDryWeights, id)
      }
    },

    calculateTotalCost(price, pieces) {
      const missingValue = [price, pieces].some(
        value => value === null || value === undefined || value === '',
      )
      if (missingValue) return null

      const total = Number(price) * Number(pieces)
      return Number.isFinite(total) ? total : null
    },

    openEdit(record) {
      this.selectedRecord = record
      this.isEditOpen = true
    },

    formatAmount(value) {
      if (value === null || value === undefined || value === '') return 'N/A'

      return value
    },
  },
}
</script>
