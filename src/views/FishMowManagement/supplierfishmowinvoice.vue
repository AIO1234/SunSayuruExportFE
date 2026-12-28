```vue
<template>
  <div class="fish-mow-management">
    <div class="fish-mow-status-filter">
      
    </div>

    <div v-if="isLoading" class="mt-2" role="status">
      Loading Supplier Invoices…
    </div>

    <div v-else-if="loadError" class="alert alert-danger mt-2" role="alert">
      {{ loadError }}
    </div>

    <all-supplier-invoice-table
      v-show="!isLoading && !loadError"
      :fish-mow-data="fishMowData"
    />
  </div>
</template>

<script>
import fishMowApi from '@/Api/Modules/fishmow'
import AllSupplierInvoiceTable from './Components/AllSupplierInvoiceTable.vue'

export default {
  name: 'AllSupplierInvoice',

  components: {
    AllSupplierInvoiceTable,
  },

  data() {
    return {
      fishMowData: [],
      statusFilter: '',
      isLoading: true,
      loadError: '',
      loadRequestId: 0,
    }
  },

  created() {
    this.loadFishMows()
  },

  methods: {
    async loadFishMows() {
      const requestId = ++this.loadRequestId

      this.isLoading = true
      this.loadError = ''

      try {
        const { data } = await fishMowApi.allSupplierInvoice(
          this.statusFilter || undefined
        )

        if (requestId === this.loadRequestId) {
          this.fishMowData = data.data || []
        }
      } catch (error) {
        if (requestId === this.loadRequestId) {
          this.loadError = 'Could not load supplier invoices.'
        }
      } finally {
        if (requestId === this.loadRequestId) {
          this.isLoading = false
        }
      }
    },
  },
}
</script>
```