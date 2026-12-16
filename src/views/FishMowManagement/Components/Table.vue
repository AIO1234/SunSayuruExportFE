<template>
  <b-card class="mt-5">
    <b-table
      responsive="sm"
      sticky-header
      :items="tableItems"
      :fields="fields"
      empty-text="No Fish Mow records found"
      show-empty
    >
      <template #cell(unit_price)="data">
        {{ formatAmount(data.value) }}
      </template>

      <template #cell(total_cost)="data">
        {{ data.value === null ? "N/A" : data.value.toFixed(2) }}
      </template>

      <template #cell(action)="{ item }">
        <button type="button" class="btn btn-sm btn-outline-primary" @click.stop="openEdit(item)">
          Edit
        </button>
      </template>
    </b-table>

    <b-modal
      id="fish-mow-edit-modal"
      v-model="isEditOpen"
      size="lg"
      hide-footer
      scrollable
      title="Edit Fish Mow"
      title-class="modal_title_color"
      no-close-on-backdrop
      :no-close-on-esc="isSaving"
      :hide-header-close="isSaving"
      @hidden="selectedRecord = null"
    >
      <FishMowEdit
        v-if="selectedRecord"
        :key="selectedRecord.id"
        :record="selectedRecord"
        @saved="$emit('updated', $event)"
        @close="isEditOpen = false"
        @saving="isSaving = $event"
      />
    </b-modal>
  </b-card>
</template>

<script>
import { BCard, BModal, BTable } from "bootstrap-vue";
import FishMowEdit from "./Edit.vue";

export default {
  name: "FishMowTable",

  components: {
    BCard,
    BModal,
    BTable,
    FishMowEdit,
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
      fields: [
        {
          key: "suplier_id",
          label: "Supplier",
          sortable: true,
          sortByFormatted: true,
          formatter: (id, key, item) => (item.supplier ? item.supplier.name : id),
        },
        {
          key: "status",
          label: "Status",
          sortable: true,
        },
        {
          key: "seafood_type",
          label: "Seafood Type",
          sortable: true,
        },
        {
          key: "full_fish_weight",
          label: "Full Fish Weight(Kg)",
          sortable: true,
        },
        {
          key: "gender",
          label: "Male/Female",
          sortable: true,
        },
        {
          key: "grading",
          label: "Gradings",
          sortable: true,
        },
        {
          key: "quality",
          label: "Quality",
          sortable: true,
          formatter: (value) => value || "—",
        },
        {
          key: "weight",
          label: "Weight(g)",
          sortable: true,
        },
        {
          key: "number_of_pieces",
          label: "Number Of Pieces",
          sortable: true,
        },
        {
          key: "unit_price",
          label: "Fish Mow Price",
          sortable: true,
        },
        {
          key: "total_cost",
          label: "Total Cost",
          sortable: true,
        },
        {
          key: "action",
          label: "Action",
        },
      ],
    };
  },

  computed: {
    tableItems() {
      return this.fishMowData.map((record) => ({
        ...record,
        total_cost: this.calculateTotalCost(record.unit_price, record.number_of_pieces),
      }));
    },
  },

  methods: {
    calculateTotalCost(price, pieces) {
      const missingValue = [price, pieces].some(
        (value) => value === null || value === undefined || value === ""
      );
      if (missingValue) return null;

      const total = Number(price) * Number(pieces);
      return Number.isFinite(total) ? total : null;
    },

    openEdit(record) {
      this.selectedRecord = record;
      this.isEditOpen = true;
    },

    formatAmount(value) {
      if (value === null || value === undefined || value === "") {
        return "N/A";
      }

      return value;
    },
  },
};
</script>
