<template>
  <div class="fish-mow-management">
    <div class="fish-mow-status-filter">
      <label for="fish-mow-status-filter">Status</label>
      <select
        id="fish-mow-status-filter"
        v-model="statusFilter"
        class="custom-select"
        @change="loadFishMows"
      >
        <option value="">
          All
        </option>
        <option value="Dry">
          Dry
        </option>
        <option value="Not Dry">
          Not Dry
        </option>
      </select>
    </div>
    <div
      v-if="isLoading"
      class="mt-2"
      role="status"
    >
      Loading Fish Mow records…
    </div>
    <div
      v-else-if="loadError"
      class="alert alert-danger mt-2"
      role="alert"
    >
      {{ loadError }}
    </div>
    <all-fishmow-table
      v-show="!isLoading && !loadError"
      :fish-mow-data="fishMowData"
      @updated="replaceFishMow"
    />
  </div>
</template>

<script>
import fishMowApi from '@/Api/Modules/fishmow'
import AllFishmowTable from './Components/AllFishmowTable.vue'

export default {
  name: 'DryFishMowManagement',

  components: {
    AllFishmowTable,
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
      const requestId = this.loadRequestId + 1
      this.loadRequestId = requestId
      this.isLoading = true
      this.loadError = ''

      try {
        const { data } = await fishMowApi.allFishMows(this.statusFilter || undefined)
        if (requestId === this.loadRequestId) this.fishMowData = data.data
      } catch (error) {
        if (requestId === this.loadRequestId) {
          this.loadError = 'Could not load saved Fish Mow records.'
        }
      } finally {
        if (requestId === this.loadRequestId) this.isLoading = false
      }
    },

    replaceFishMow(record) {
      const index = this.fishMowData.findIndex(item => item.id === record.id)
      const matchesFilter = !this.statusFilter || record.status === this.statusFilter

      if (this.isLoading || (matchesFilter && index === -1)) {
        this.loadFishMows()
      } else if (index !== -1) {
        if (matchesFilter) this.fishMowData.splice(index, 1, record)
        else this.fishMowData.splice(index, 1)
      }
    },
  },
}
</script>
