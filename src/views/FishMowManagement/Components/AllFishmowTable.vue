<template>
  <b-card class="mt-5">
    <b-table
      responsive
      sticky-header="65vh"
      primary-key="key"
      :items="tableItems"
      :fields="fields"
      empty-text="No Fish Mow orders found"
      show-empty
    >
      <template #cell(action)="{ item }">
        <button type="button" class="btn btn-sm btn-outline-primary" @click="openOrder(item)">
          View
        </button>
      </template>
    </b-table>

    <b-modal
      id="all-fishmow-order-modal"
      v-model="isOrderOpen"
      size="xl"
      scrollable
      ok-only
      ok-title="Close"
      :title="orderTitle"
      title-class="modal_title_color"
    >
      <div v-if="isOrderLoading" role="status">Loading Fish Mow records…</div>
      <div v-else-if="orderLoadError" class="alert alert-danger" role="alert">
        {{ orderLoadError }}
      </div>
      <b-table
        v-else
        responsive
        primary-key="id"
        :items="productItems"
        :fields="productFields"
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

      </b-table>
    </b-modal>
  </b-card>
</template>

<script>
import { BCard, BModal, BTable } from 'bootstrap-vue'
import fishMowApi from '@/Api/Modules/fishmow'

export default {
  name: 'AllFishmowTable',

  components: {
    BCard,
    BModal,
    BTable,
  },

  props: {
    fishMowData: {
      type: Array,
      default: () => [],
    },
  },

  data() {
    return {
      isOrderOpen: false,
      selectedOrderId: null,
      isOrderLoading: false,
      orderLoadError: '',
      orderRequestId: 0,
      orderProducts: [],
      dryWeightDrafts: {},
      savingDryWeights: {},
      dryWeightErrors: {},
      fields: [
        {
          key: 'orderId',
          label: 'Order ID',
        },
        {
          key: 'supplier',
          label: 'Supplier',
          sortable: true,
        },
        { key: 'action', label: 'Action' },
      ],
      productFields: [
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
      const orders = new Map()
      for (const record of this.fishMowData) {
        const orderId = record.fish_mows_order_id ?? record.order?.id ?? null
        const key = orderId == null ? `record-${record.id}` : `order-${orderId}`
        if (!orders.has(key)) {
          orders.set(key, {
            key,
            orderId,
            supplier: record.supplier?.name ?? record.order?.supplier_id ?? record.suplier_id,
            record,
          })
        }
      }

      return Array.from(orders.values()).sort((first, second) => (second.orderId ?? 0) - (first.orderId ?? 0))
    },

    orderTitle() {
      return this.selectedOrderId == null ? 'Fish Mow Order' : `Fish Mow Order #${this.selectedOrderId}`
    },

    productItems() {
      return this.orderProducts.map(record => ({
        ...record,
        total_cost: this.calculateTotalCost(record.unit_price, record.number_of_pieces),
      }))
    },
  },

  methods: {
    async openOrder({ orderId, record }) {
      const requestId = ++this.orderRequestId
      this.selectedOrderId = orderId
      this.orderProducts = []
      this.orderLoadError = ''
      this.isOrderLoading = true
      this.isOrderOpen = true

      try {
        const products = orderId == null ? [record] : (await fishMowApi.orderProducts(orderId)).data.data
        if (requestId === this.orderRequestId) this.orderProducts = products
      } catch (error) {
        if (requestId === this.orderRequestId) this.orderLoadError = 'Could not load products for this order.'
      } finally {
        if (requestId === this.orderRequestId) this.isOrderLoading = false
      }
    },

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
        const index = this.orderProducts.findIndex(product => product.id === id)
        if (index !== -1) this.orderProducts.splice(index, 1, data.data)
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

    formatAmount(value) {
      if (value === null || value === undefined || value === '') return 'N/A'

      return value
    },
  },
}
</script>
