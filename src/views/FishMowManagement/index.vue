<template>
  <div class="fish-mow-management">
    <div class="mt-2 fish-mow-actions">
      <b-button
        variant="none"
        class="check_search_button fish-mow-add-button"
        :disabled="isLoading"
        @click="openFishMowModal"
      >
        <span class="search_text">Add Fish Mow</span>
      </b-button>
    </div>

    <div v-if="loadError" class="alert alert-danger mt-2" role="alert">
      {{ loadError }}
    </div>
    <FishMowTable :fish-mow-data="fishMowData" @updated="replaceFishMows" />

    <b-modal
      ref="fishMowCreateModal"
      size="lg"
      hide-footer
      scrollable
      title="Add Fish Mow"
      title-class="modal_title_color"
      no-close-on-backdrop
      :no-close-on-esc="isSaving"
      :hide-header-close="isSaving"
      @show="resetCreateQuantity"
    >
      <FishMowCreate
        ref="fishMowCreateForm"
        @create="addFishMows"
        @close="closeFishMowModal"
        @saving="isSaving = $event"
      />
    </b-modal>

  </div>
</template>

<script>
import { BButton, BModal } from "bootstrap-vue";
import fishMowApi from "@/Api/Modules/fishmow";
import FishMowTable from "./Components/Table.vue";
import FishMowCreate from "./Components/Create.vue";

const NOT_DRY_STATUS = "Not Dry";

export default {
  name: "FishMowManagement",

  components: {
    BButton,
    BModal,
    FishMowTable,
    FishMowCreate,
  },

  data() {
    return {
      fishMowData: [],
      isLoading: true,
      isSaving: false,
      loadError: "",
    };
  },

  created() {
    this.loadFishMows();
  },

  methods: {
    async loadFishMows() {
      try {
        const { data } = await fishMowApi.allFishMows(NOT_DRY_STATUS);
        this.fishMowData = data.data;
      } catch (error) {
        this.loadError = "Could not load saved Fish Mow records.";
      } finally {
        this.isLoading = false;
      }
    },

    openFishMowModal() {
      this.$refs.fishMowCreateModal.show();
    },

    resetCreateQuantity() {
      const form = this.$refs.fishMowCreateForm;
      if (form) form.resetNumberOfPieces();
    },

    closeFishMowModal() {
      this.$refs.fishMowCreateModal.hide();
    },

    addFishMows(records) {
      this.fishMowData.unshift(...records.slice().reverse());
    },

    replaceFishMows([record, ...newRecords]) {
      const index = this.fishMowData.findIndex((item) => item.id === record.id);

      if (index !== -1) {
        if (record.status === NOT_DRY_STATUS) {
          this.fishMowData.splice(index, 1, record);
        } else {
          this.fishMowData.splice(index, 1);
        }
      }

      this.fishMowData = this.fishMowData.map(item => {
        if (!record.order || item.fish_mows_order_id !== record.fish_mows_order_id) return item

        return {
          ...item,
          suplier_id: record.suplier_id,
          supplier: record.supplier,
          order: record.order,
        }
      })

      this.addFishMows(newRecords);
    },
  },
};
</script>
