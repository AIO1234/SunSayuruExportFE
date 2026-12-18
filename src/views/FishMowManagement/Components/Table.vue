<template>
  <b-card class="mt-5">
    <b-table
      responsive="sm"
      sticky-header
      :items="tableItems"
      :fields="fields"
      primary-key="key"
      empty-text="No Fish Mow orders found"
      show-empty
    >
      <template #cell(total_order_amount)="{ value }">
        {{ formatAmount(value) }}
      </template>

      <template #cell(action)="{ item }">
        <button type="button" class="btn btn-sm btn-outline-primary" @click="openOrder(item)">
          View
        </button>
        <button type="button" class="btn btn-sm btn-outline-primary ml-2" @click="openEdit(item)">
          Edit
        </button>
      </template>
    </b-table>

    <b-modal
      id="fish-mow-order-modal"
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
        :items="orderProducts"
        :fields="productFields"
        empty-text="No Fish Mow records found"
        show-empty
      >
        <template #cell(unit_price)="{ value }">
          {{ formatAmount(value) }}
        </template>

        <template #cell(total_cost)="{ value }">
          {{ formatAmount(value) }}
        </template>

      </b-table>
    </b-modal>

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
    >
      <div v-if="isOrderLoading" role="status">Loading Fish Mow records…</div>
      <div v-else-if="orderLoadError" class="alert alert-danger" role="alert">
        {{ orderLoadError }}
      </div>
      <div v-else-if="orderProducts.length === 0" role="status">No Fish Mow records found</div>
      <FishMowEdit
        v-else
        :key="orderRequestId"
        :records="orderProducts"
        @saved="$emit('updated', $event)"
        @close="isEditOpen = false"
        @saving="isSaving = $event"
      />
    </b-modal>
  </b-card>
</template>

<script>
import { BCard, BModal, BTable } from "bootstrap-vue";
import fishMowApi from "@/Api/Modules/fishmow";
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
      selectedOrder: null,
      isOrderOpen: false,
      isOrderLoading: false,
      orderLoadError: "",
      orderRequestId: 0,
      orderProducts: [],
      isEditOpen: false,
      isSaving: false,
      fields: [
        {
          key: "fish_mows_order_id",
          label: "Order ID",
        },
        {
          key: "supplier",
          label: "Supplier",
          sortable: true,
        },
        {
          key: "total_order_amount",
          label: "Total Cost",
          sortable: true,
        },
        {
          key: "action",
          label: "Action",
        },
      ],
      productFields: [
        {
          key: "seafood_type",
          label: "Seafood Type",
          sortable: true,
        },
        {
          key: "status",
          label: "Status",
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
      ],
    };
  },

  computed: {
    tableItems() {
      const records = this.fishMowData.slice().sort((first, second) =>
        (second.fish_mows_order_id ?? 0) - (first.fish_mows_order_id ?? 0)
        || second.id - first.id
      );
      const orders = new Map();

      for (const record of records) {
        const orderId = record.fish_mows_order_id ?? record.order?.id;
        const key = orderId == null ? `record-${record.id}` : `order-${orderId}`;

        if (!orders.has(key)) {
          orders.set(key, {
            key,
            fish_mows_order_id: orderId ?? null,
            supplier: record.supplier?.name ?? record.order?.supplier_id ?? record.suplier_id,
            total_order_amount: this.parseAmount(record.order?.total_order_amount),
            record,
          });
        }
      }

      return Array.from(orders.values());
    },

    orderTitle() {
      const orderId = this.selectedOrder?.fish_mows_order_id;
      return orderId == null ? "Fish Mow Order" : `Fish Mow Order #${orderId}`;
    },
  },

  methods: {
    openOrder(order) {
      this.selectedOrder = order;
      this.isOrderOpen = true;
      this.loadOrderProducts();
    },

    async loadOrderProducts() {
      const { fish_mows_order_id: orderId, record } = this.selectedOrder;
      const requestId = ++this.orderRequestId;
      this.orderProducts = [];
      this.orderLoadError = "";
      this.isOrderLoading = true;

      try {
        const records = orderId == null
          ? [record]
          : (await fishMowApi.orderProducts(orderId)).data.data;

        if (requestId === this.orderRequestId) {
          this.orderProducts = records.map((product) => ({
            ...product,
            total_cost: this.calculateTotalCost(product.unit_price, product.number_of_pieces),
          }));
        }
      } catch (error) {
        if (requestId === this.orderRequestId) {
          this.orderLoadError = "Could not load products for this order.";
        }
      } finally {
        if (requestId === this.orderRequestId) this.isOrderLoading = false;
      }
    },

    calculateTotalCost(price, pieces) {
      const missingValue = [price, pieces].some(
        (value) => value === null || value === undefined || value === ""
      );
      if (missingValue) return null;

      const total = Number(price) * Number(pieces);
      return Number.isFinite(total) ? total : null;
    },

    openEdit(order) {
      this.selectedOrder = order;
      this.isEditOpen = true;
      this.loadOrderProducts();
    },

    parseAmount(value) {
      if (value === null || value === undefined || value === "") {
        return null;
      }

      const amount = Number(value);
      return Number.isFinite(amount) ? amount : null;
    },

    formatAmount(value) {
      const amount = this.parseAmount(value);
      return amount === null ? "N/A" : amount.toFixed(2);
    },
  },
};
</script>
