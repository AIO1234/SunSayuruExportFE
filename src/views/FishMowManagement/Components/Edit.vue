<template>
  <b-form @submit.prevent="submitForm">
    <validation-observer ref="fishMowValidation" tag="div">
      <fieldset :disabled="isSubmitting">
        <b-row>
          <b-col md="6" class="mb-1">
            <b-form-group label="Supplier*" label-class="form_label_class">
              <validation-provider name="Supplier" rules="required" v-slot="{ errors }">
                <v-select
                  v-model="suplierId"
                  :disabled="isSubmitting"
                  :options="supliers"
                  label="name"
                  :reduce="(suplier) => suplier.id"
                  placeholder="Select Supplier"
                >
                  <template #option="option">
                    <div class="d-flex justify-content-between">
                      <span>{{ option.name }}</span>
                      <span>{{ option.address }}</span>
                    </div>
                  </template>

                  <template #selected-option="option">
                    <span>{{ option.name }} - <b>{{ option.address }}</b></span>
                  </template>
                </v-select>
                <span class="text-danger">{{ errors[0] }}</span>
              </validation-provider>
              <small v-if="record && record.order" class="form-text text-muted">
                The supplier applies to every product in this order.
              </small>
            </b-form-group>
          </b-col>
        </b-row>

        <fieldset v-for="(product, index) in products" :key="product.key" class="border rounded p-1 mb-1">
          <legend class="w-auto px-50 mb-0 h6">
            Product {{ index + 1 }}
          </legend>
          <b-row>
            <b-col md="4" class="mb-1">
              <b-form-group label="Status" label-class="form_label_class">
                <b-form-input :value="product.status" readonly />
              </b-form-group>
            </b-col>
            <b-col md="4" class="mb-1">
              <b-form-group label="Billing Type*" :label-for="`billing-type-${product.key}`" label-class="form_label_class">
                <b-form-select :id="`billing-type-${product.key}`" v-model="product.fields.billing_type" :options="billingTypes" required />
              </b-form-group>
            </b-col>
            <b-col md="4" class="mb-1">
              <b-form-group label="Fish Mow Type*" label-class="form_label_class">
                <validation-provider :vid="`seafood-type-${product.key}`" name="Seafood Type" rules="required" v-slot="{ errors }">
                  <b-form-select
                    v-model="product.fields.seafood_type"
                    :options="seafoodTypes"
                    @change="onSeafoodTypeChange(product)"
                  />
                  <span class="text-danger">{{ errors[0] }}</span>
                </validation-provider>
              </b-form-group>
            </b-col>
            
            <b-col md="6" class="mb-1">
              <b-form-group :label="product.fields.billing_type === 'full_fish' ? 'Full Fish Weight (Kg)*' : 'Full Fish Weight (Kg)'" label-class="form_label_class">
                <b-form-input
                  v-model.number="product.fields.full_fish_weight"
                  :required="product.fields.billing_type === 'full_fish'"
                  type="number"
                  min="0"
                  max="99999999"
                  step="0.01"
                  :placeholder="product.fields.billing_type === 'full_fish' ? 'Enter weight' : 'Optional'"
                />
              </b-form-group>
            </b-col>

            <b-col md="6" class="mb-1">
              <b-form-group :label="product.fields.billing_type === 'full_fish' ? 'Full Fish Unit Price*' : 'Full Fish Unit Price'" label-class="form_label_class">
                <b-form-input
                  v-model="product.fields.full_fish_unit_price"
                  :required="product.fields.billing_type === 'full_fish'"
                  type="number"
                  min="0"
                  max="99999999.99"
                  step="0.01"
                  :placeholder="product.fields.billing_type === 'full_fish' ? 'Enter unit price' : 'Optional'"
                />
              </b-form-group>
            </b-col>
            <b-col md="6" class="mb-1">
              <b-form-group label="Gender*" label-class="form_label_class">
                <validation-provider :vid="`gender-${product.key}`" name="Gender" rules="required" v-slot="{ errors }">
                  <b-form-select v-model="product.fields.gender" :options="genders" />
                  <span class="text-danger">{{ errors[0] }}</span>
                </validation-provider>
              </b-form-group>
            </b-col>
            <b-col md="6" class="mb-1">
              <b-form-group label="Grading*" label-class="form_label_class">
                <validation-provider :vid="`grading-${product.key}`" name="Grading" rules="required" v-slot="{ errors }">
                  <b-form-select
                    v-model="product.fields.grading"
                    :options="gradingOptions(product)"
                  />
                  <span class="text-danger">{{ errors[0] }}</span>
                </validation-provider>
              </b-form-group>
            </b-col>
            <b-col md="6" class="mb-1">
              <b-form-group label="Fish Mow Weight(g)*" label-class="form_label_class">
                <validation-provider :vid="`weight-${product.key}`" name="Weight" rules="required|integer" v-slot="{ errors }">
                  <b-form-input v-model.number="product.fields.weight" type="number" min="0" max="99999999" step="1" placeholder="Enter weight" />
                  <span class="text-danger">{{ errors[0] }}</span>
                </validation-provider>
              </b-form-group>
            </b-col>
            <b-col md="6" class="mb-1">
              <b-form-group
                label="Number Of Pieces*"
                :label-for="`fish-mow-pieces-${product.key}`"
                label-class="form_label_class"
              >
                <validation-provider :vid="`pieces-${product.key}`" name="Number Of Pieces" rules="required|integer" v-slot="{ errors }">
                  <b-form-input
                    :id="`fish-mow-pieces-${product.key}`"
                    v-model="product.fields.number_of_pieces"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Enter number of pieces"
                  />
                  <span class="text-danger">{{ errors[0] }}</span>
                </validation-provider>
              </b-form-group>
            </b-col>
            <b-col md="6" class="mb-1">
              <b-form-group :label="product.fields.billing_type === 'full_fish' ? 'Fish Mow Unit Price' : 'Fish Mow Unit Price*'" label-class="form_label_class">
                <validation-provider :vid="`unit-price-${product.key}`" name="Unit Price" :rules="{ required: product.fields.billing_type !== 'full_fish' }" v-slot="{ errors }">
                  <b-form-input v-model="product.fields.unit_price" type="number" min="0" step="0.01" placeholder="Enter unit price" />
                  <span class="text-danger">{{ errors[0] }}</span>
                </validation-provider>
              </b-form-group>
            </b-col>
            <b-col md="6" class="mb-1">
              <b-form-group
                label="Quality"
                :label-for="`fish-mow-quality-${product.key}`"
                label-class="form_label_class"
              >
                <b-form-select :id="`fish-mow-quality-${product.key}`" v-model="product.fields.quality" :options="qualities" />
              </b-form-group>
            </b-col>
          </b-row>
          <b-button
            v-if="products.length > 1 && product.id == null"
            type="button"
            size="sm"
            variant="outline-danger"
            :aria-label="`Remove product ${index + 1}`"
            @click="products.splice(index, 1)"
          >
            Remove Product
          </b-button>
        </fieldset>

        <b-button
          type="button"
          size="sm"
          variant="outline-primary"
          class="mb-1"
          :disabled="!suplierId || isSubmitting"
          @click="addProduct"
        >
          Add Product
        </b-button>

        <p class="mb-1 text-right">
          <strong>Total Order Amount</strong>
          <output class="ml-50">{{ totalOrderAmount }}</output>
        </p>

        <div class="mb-1 text-center">
          <div v-if="submitError" class="alert alert-danger" role="alert">
            {{ submitError }}
          </div>
          <b-button
            type="submit"
            variant="none"
            class="form_submit_button"
            :disabled="isSubmitting"
          >
            <span class="button_text_styles">{{ isSubmitting ? "Saving..." : submitLabel }}</span>
          </b-button>
        </div>
      </fieldset>
    </validation-observer>
  </b-form>
</template>

<script>
/* global BigInt */
import { BButton, BCol, BForm, BFormGroup, BFormInput, BFormSelect, BRow } from "bootstrap-vue";
import vSelect from "vue-select";
import { ValidationObserver, ValidationProvider } from "vee-validate";
import "@validations";
import { billingTypes, productAmountInCents } from "./billing";
import suplierApi from "@/Api/Modules/supliers";
import fishMowApi from "@/Api/Modules/fishmow";

const DEFAULT_NUMBER_OF_PIECES = 1;
const CROACKER_GRADINGS = ["5g down", "5g-25g", "25g-50g", "50g-75g", "75g-100g", "100g up"];
const DARINA_GRADINGS = [
  "Below 50 g",
  "50 – 65 g",
  "65 – 75 g",
  "75 – 85 g",
  "85 – 100 g",
  "100 – 110 g",
  "110 – 125 g",
  "125 – 135 g",
  "135 – 150 g",
  "150 – 175 g",
  "175 – 200 g",
  "200 – 225 g",
  "225 – 250 g",
  "250 – 275 g",
  "275 – 300 g",
  "300 – 325 g",
  "325 – 350 g",
  "350 – 375 g",
  "375 – 400 g",
  "400 – 425 g",
  "425 – 450 g",
  "450 – 475 g",
  "475 – 500 g",
  "500 – 525 g",
  "525 – 550 g",
  "550 – 575 g",
  "575 – 600 g",
  "600 – 625 g",
  "625 – 650 g",
  "650 – 675 g",
  "675 – 700 g",
  "700 g & ABOVE",
];

function createProduct(key, record) {
  const fields = {
    billing_type: "fish_mow",
    seafood_type: null,
    full_fish_weight: null,
    full_fish_unit_price: null,
    gender: null,
    grading: null,
    weight: null,
    number_of_pieces: DEFAULT_NUMBER_OF_PIECES,
    unit_price: null,
    quality: null,
  };

  if (record) {
    Object.keys(fields).forEach((field) => {
      if (record[field] !== undefined) fields[field] = record[field];
    });
  }

  if (fields.quality === "") fields.quality = null;

  return { key, id: record?.id, status: record?.status ?? "Not Dry", fields };
}

export default {
  name: "FishMowForm",
  components: { BButton, BCol, BForm, BFormGroup, BFormInput, BFormSelect, BRow, ValidationObserver, ValidationProvider, vSelect },
  props: {
    records: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    const [record] = this.records;
    const products = record
      ? this.records.map((item, index) => createProduct(index, item))
      : [createProduct(0)];

    return {
      suplierId: record?.suplier_id ?? null,
      supliers: record?.supplier ? [record.supplier] : [],
      products,
      nextProductKey: products.length,
      isSubmitting: false,
      submitError: "",
      billingTypes,
      seafoodTypes: [
        { value: null, text: "Select Seafood Type" },
        { value: "Datina Fish Maw", text: "Datina Fish Maw" },
        "Croacker Fish Maw",
      ],
      genders: [{ value: null, text: "Select Gender" }, "Male", "Female"],
      gradings: CROACKER_GRADINGS,
      qualities: [
        { value: null, text: "None" },
        "Damaged",
        "B",
      ],
    };
  },
  computed: {
    record() {
      return this.records[0];
    },

    submitLabel() {
      return this.record ? "Save Changes" : "Create";
    },

    totalOrderAmount() {
      const total = this.products.reduce(
        (sum, { fields }) => sum + (productAmountInCents(fields) ?? BigInt(0)),
        BigInt(0),
      )
      const amount = total.toString().padStart(3, '0')

      return `${amount.slice(0, -2)}.${amount.slice(-2)}`
    },
  },
  async created() {
    await this.getSupliers();
  },
  methods: {
    gradingOptions(product) {
      const gradings = product.fields.seafood_type === "Datina Fish Maw"
        ? DARINA_GRADINGS
        : CROACKER_GRADINGS;
      return [{ value: null, text: "Select Grading" }, ...gradings];
    },

    onSeafoodTypeChange(product) {
      product.fields.grading = null;
    },

    addProduct() {
      this.products.push(createProduct(this.nextProductKey));
      this.nextProductKey += 1;
    },

    resetNumberOfPieces() {
      this.products.forEach(({ fields }) => {
        fields.number_of_pieces = DEFAULT_NUMBER_OF_PIECES;
      });
    },

    async getSupliers() {
      try {
        const response = await suplierApi.allSupliers();
        this.supliers = response.data.data || response.data;
      } catch (error) {
        // Keep the current supplier available if the full list cannot be loaded.
      }
    },
    async submitForm() {
      if (this.isSubmitting) return;

      this.isSubmitting = true;
      this.submitError = "";
      this.$emit("saving", true);

      try {
        if (!(await this.$refs.fishMowValidation.validate())) return;

        const payload = {
          suplier_id: this.suplierId,
          products: this.products.map(({ id, fields }) => ({
            ...fields,
            ...(id == null ? {} : { id }),
            unit_price: fields.unit_price === "" ? null : fields.unit_price,
            full_fish_weight: fields.full_fish_weight === "" ? null : fields.full_fish_weight,
            full_fish_unit_price: fields.full_fish_unit_price === "" ? null : fields.full_fish_unit_price,
          })),
        };
        const { data } = this.record
          ? await fishMowApi.updateFishMow(this.record.id, payload)
          : await fishMowApi.storeFishMow(payload);
        this.$emit("saved", data.data);
        this.$emit("close");
      } catch (error) {
        const response = error.response && error.response.data;
        this.submitError =
          (error.response && error.response.status === 422 && response && response.message) ||
          "Could not save the Fish Mow record. Please try again.";
      } finally {
        this.isSubmitting = false;
        this.$emit("saving", false);
      }
    },
  },
};
</script>

<style lang="scss">
@import "@core/scss/vue/libs/vue-select.scss";
</style>
