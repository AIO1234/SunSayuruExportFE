
<template>
  <b-card class="mt-5">
    <!-- Main Supplier Invoice Table -->
    <b-table
      responsive
      sticky-header="65vh"
      primary-key="id"
      :items="tableItems"
      :fields="fields"
      empty-text="No Supplier Invoices Found"
      show-empty
    >
      <template #cell(total_order_amount)="{ value }">
        {{ formatAmount(value) }}
      </template>

      <template #cell(action)="{ item }">
        <button
          type="button"
          class="btn btn-sm btn-outline-primary"
          @click="openOrder(item)"
        >
          View
        </button>
      </template>
    </b-table>

    <!-- Order Products Modal -->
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
      <div v-if="isOrderLoading" role="status">
        Loading Fish Mow records…
      </div>

      <div
        v-else-if="orderLoadError"
        class="alert alert-danger"
        role="alert"
      >
        {{ orderLoadError }}
      </div>

      <template v-else>
        <b-table
          responsive
          primary-key="id"
          :items="productItems"
          :fields="productFields"
          empty-text="No Fish Mow records found"
          show-empty
        >
          <template #cell(seafood_type)="{ value }">
            {{ displayValue(value) }}
          </template>

          <template #cell(full_fish_weight)="{ value }">
            {{ displayValue(value) }}
          </template>

          <template #cell(full_fish_unit_price)="{ value }">
            {{ formatAmount(value) }}
          </template>

          <template #cell(grading)="{ value }">
            {{ displayValue(value) }}
          </template>

          <template #cell(quality)="{ value }">
            {{ displayValue(value) }}
          </template>

          <template #cell(weight)="{ value }">
            {{ displayValue(value) }}
          </template>

          <template #cell(number_of_pieces)="{ value }">
            {{ displayValue(value) }}
          </template>

          <template #cell(unit_price)="{ value }">
            {{ formatAmount(value) }}
          </template>

          <template #cell(total_cost)="{ value }">
            {{ formatAmount(value) }}
          </template>
        </b-table>

        <!-- Grand Total -->
        <div
          v-if="productItems.length"
          class="d-flex justify-content-end mt-3 p-3 border-top"
        >
          <h5 class="mb-0">
            Grand Total:
            <strong>
              {{ formatAmount(grandTotal) }}
            </strong>
          </h5>
        </div>
      </template>
    </b-modal>
  </b-card>
</template>

<script>
import { BCard, BModal, BTable } from 'bootstrap-vue'
import fishMowApi from '@/Api/Modules/fishmow'

export default {
  name: 'AllSupplierInvoiceTable',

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
      selectedInvoiceNo: '',
      isOrderLoading: false,
      orderLoadError: '',
      orderRequestId: 0,
      orderProducts: [],

      // Main invoice table fields
      fields: [
        {
          key: 'id',
          label: 'Order ID',
          sortable: true,
        },
        {
          key: 'invoice_no',
          label: 'Invoice No',
          sortable: true,
        },
        {
          key: 'supplier_name',
          label: 'Supplier Name',
          sortable: true,
        },
        {
          key: 'total_order_amount',
          label: 'Total Amount',
          sortable: true,
        },
        {
          key: 'action',
          label: 'Action',
        },
      ],

      // Modal product table fields
      // Dry Weight removed
      productFields: [
        {
          key: 'seafood_type',
          label: 'Fish Mow Type',
          sortable: true,
        },
        {
          key: 'full_fish_weight',
          label: 'Full Fish Weight (Kg)',
          sortable: true,
        },
        {
          key: 'full_fish_unit_price',
          label: 'Full Fish Unit Price',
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
        },
        {
          key: 'weight',
          label: 'Fish Mow Weight (g)',
          sortable: true,
        },
        {
          key: 'number_of_pieces',
          label: 'Number Of Pieces',
          sortable: true,
        },
        {
          key: 'unit_price',
          label: 'Fish Mow Unit Price',
          sortable: true,
        },
        {
          key: 'total_cost',
          label: 'Total Cost',
          sortable: true,
        },
      ],
    }
  },

  computed: {
    // Main invoice table data
    tableItems() {
      return this.fishMowData.map(order => ({
        ...order,
        supplier_name: order.supplier?.name || 'N/A',
      }))
    },

    orderTitle() {
      return this.selectedInvoiceNo
        ? `Invoice ${this.selectedInvoiceNo}`
        : `Fish Mow Order #${this.selectedOrderId}`
    },

    // Calculate each product's total cost
    productItems() {
      return this.orderProducts.map(record => ({
        ...record,

        total_cost: this.calculateTotalCost(
          record.full_fish_weight,
          record.full_fish_unit_price,
          record.unit_price,
          record.number_of_pieces
        ),
      }))
    },

    // Calculate all product totals
    grandTotal() {
      if (!this.productItems.length) {
        return null
      }

      // Do not show an incomplete total
      if (
        this.productItems.some(item => item.total_cost === null)
      ) {
        return null
      }

      return this.productItems.reduce(
        (total, item) => total + item.total_cost,
        0
      )
    },
  },

  methods: {
    // Open selected invoice and load products
    async openOrder(order) {
      const requestId = ++this.orderRequestId

      this.selectedOrderId = order.id
      this.selectedInvoiceNo = order.invoice_no || ''

      this.orderProducts = []
      this.orderLoadError = ''
      this.isOrderLoading = true
      this.isOrderOpen = true

      try {
        const { data } = await fishMowApi.orderProducts(order.id)

        if (requestId === this.orderRequestId) {
          this.orderProducts = data.data || []
        }
      } catch (error) {
        if (requestId === this.orderRequestId) {
          this.orderLoadError =
            'Could not load products for this order.'
        }
      } finally {
        if (requestId === this.orderRequestId) {
          this.isOrderLoading = false
        }
      }
    },

    // Display dash for null or empty values
    displayValue(value) {
      if (
        value === null ||
        value === undefined ||
        value === ''
      ) {
        return '-'
      }

      return value
    },

    // Calculate product total cost
    calculateTotalCost(
      fullFishWeight,
      fullFishUnitPrice,
      unitPrice,
      numberOfPieces
    ) {
      const hasValue = value =>
        value !== null &&
        value !== undefined &&
        value !== ''

      // Priority 1: Full Fish Weight × Full Fish Unit Price
      if (hasValue(fullFishWeight)) {
        if (!hasValue(fullFishUnitPrice)) {
          return null
        }

        const weight = Number(fullFishWeight)
        const price = Number(fullFishUnitPrice)

        if (
          !Number.isFinite(weight) ||
          !Number.isFinite(price)
        ) {
          return null
        }

        return weight * price
      }

      // Priority 2: Number of Pieces × Unit Price
      if (!hasValue(unitPrice) || !hasValue(numberOfPieces)) {
        return null
      }

      const price = Number(unitPrice)
      const pieces = Number(numberOfPieces)

      if (
        !Number.isFinite(price) ||
        !Number.isFinite(pieces)
      ) {
        return null
      }

      return price * pieces
    },

    // Format amount
    formatAmount(value) {
      if (
        value === null ||
        value === undefined ||
        value === '' ||
        !Number.isFinite(Number(value))
      ) {
        return 'N/A'
      }

      return Number(value).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    },
  },
}
</script>
